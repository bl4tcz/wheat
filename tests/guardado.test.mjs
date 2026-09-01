import test from 'node:test';
import assert from 'node:assert/strict';
import { createMachines } from '../src/game/machines.js';
import { createAcarreo } from '../src/game/acarreo.js';
import { PIEZAS_CINTA, dirFromRot } from '../src/game/cintas.js';
import { foto, restaurar, restaurable, VERSION_GUARDADO } from '../src/game/guardado.js';

/* Historia 25: la partida se guarda sola y la recarga no pierde nada. La
   regla madre es la de todo el rework — conservación exacta: la foto guarda
   cada unidad donde está y la restauración la devuelve al mismo sitio. */

function fakeFarm(size = 9) {
  const tiles = [];
  for (let i = 0; i < size; i++) for (let j = 0; j < size; j++) tiles.push({ i, j, state: 'untreated', grow: 0 });
  return { tiles,
    tileAt: (i, j) => tiles.find((t) => t.i === i && t.j === j),
    setState(t, s) { t.state = s; if (s === 'growing') t.grow = 0; },
    setGrow() {} };
}

function mundo() {
  const farm = fakeFarm();
  return { farm, machines: createMachines({ farm }), manos: createAcarreo(10) };
}

/* Colocar de verdad exige escena 3D; el `poner` de los contratos fabrica el
   registro a mano (como el resto de las pruebas) y da de alta la pieza en el
   motor de cintas, que es lo que place() hace de más. */
const poner = (machines) => (type, i, j, rot) => {
  if (PIEZAS_CINTA.has(type)) machines.cinta.addBelt(i, j, dirFromRot(rot), type);
  const rec = { type, i, j, rot, working: false };
  machines.list.push(rec);
  return rec;
};

const PARTIDA = { coins: 123, quotaIdx: 1, quotaProg: 7, quotaActiva: true,
  kingTool: true, giftShown: true, lineaShown: true, tutorialDone: true,
  x: 2.5, z: 14.1, yaw: 0.5, pitch: -0.3 };

/* Una granja con de todo: interior de máquinas, cintas giradas por el
   acomodo, alternancia del repartidor, objetos viajando, pilas y manos. */
function granjaRica() {
  const a = mundo();
  const pon = poner(a.machines);
  pon('harvester', 4, 4, 0).deposito = 7;
  const molino = pon('mill', 2, 4, Math.PI); molino.dentro = 1; molino.fuera = 2; molino.trabajo = 1.5; molino.estado = 'trabaja';
  const granero = pon('granero', 6, 4, 0); granero.cola = ['trigo', 'harina', 'trigo'];
  const corral = pon('gallinero', 1, 1, 0); corral.comedero = 3; corral.nido = 1; corral.ciclo = 12.5; corral.estado = 'trabaja';
  const dulce = pon('pasteleria', 7, 7, 0); dulce.tiene = { pan: 1, leche: 0, huevo: 2 }; dulce.fuera = 1; dulce.horno = 0.25; dulce.estado = 'trabaja';
  const carreta = pon('carreta', 0, 8, 0); carreta.colaVenta = ['pan', 'pan']; carreta.estado = 'espera';
  pon('cinta', 4, 3, 0);
  a.machines.cinta.push(4, 3, 'trigo');
  /* Esta cinta la giró el acomodo: su dir ya no sale de su rot. */
  pon('cinta', 5, 3, 0);
  a.machines.cinta.girar(5, 3, 'este');
  const reparte = pon('repartidor', 3, 3, 0);
  a.machines.cinta.beltAt(reparte.i, reparte.j).turno = 2;
  a.machines.pilas.add(a.machines.pilas.ensure(6, 6), 4);
  a.manos.add('trigo', 2);
  a.manos.add('huevo', 1);
  a.farm.setState(a.farm.tileAt(0, 0), 'tilled');
  a.farm.setState(a.farm.tileAt(1, 2), 'growing');
  a.farm.tileAt(1, 2).grow = 3.2;
  a.farm.setState(a.farm.tileAt(2, 2), 'ripe');
  return a;
}

test('ida y vuelta: foto → restaurar → foto idéntica, pasando por JSON', () => {
  const a = granjaRica();
  const foto1 = foto({ partida: PARTIDA, ...a });
  const json = JSON.parse(JSON.stringify(foto1));
  assert.deepEqual(json, foto1, 'la foto es JSON puro: nada se pierde al serializar');
  const b = mundo();
  const partida = restaurar(json, { ...b, poner: poner(b.machines) });
  assert.deepEqual(partida, PARTIDA, 'la parte de partida vuelve tal cual');
  const foto2 = foto({ partida, ...b });
  assert.deepEqual(foto2, foto1, 'el mundo restaurado da la misma foto: nada cambió de sitio');
});

test('la dirección y la alternancia guardadas mandan sobre la colocación', () => {
  const a = granjaRica();
  const datos = foto({ partida: PARTIDA, ...a });
  const b = mundo();
  restaurar(datos, { ...b, poner: poner(b.machines) });
  assert.equal(b.machines.cinta.beltAt(5, 3).dir, 'este', 'la cinta girada por el acomodo vuelve girada');
  assert.equal(b.machines.cinta.beltAt(3, 3).turno, 2, 'el repartidor no olvida por qué salida iba');
  assert.equal(b.machines.cinta.beltAt(4, 3).item.kind, 'trigo', 'el objeto sigue sobre su cinta');
});

test('conservación: ni una unidad más ni una menos tras restaurar', () => {
  const a = granjaRica();
  const cuenta = (w) => w.machines.cinta.count() + w.manos.total()
    + w.machines.pilas.list().reduce((s, p) => s + p.n, 0)
    + w.machines.list.reduce((s, m) => s + (m.deposito || 0) + (m.dentro || 0) + (m.fuera || 0)
      + (m.comedero || 0) + (m.nido || 0)
      + (m.cola ? m.cola.length : 0) + (m.colaVenta ? m.colaVenta.length : 0)
      + (m.tiene ? Object.values(m.tiene).reduce((x, y) => x + y, 0) : 0), 0);
  const total = cuenta(a);
  const b = mundo();
  restaurar(foto({ partida: PARTIDA, ...a }), { ...b, poner: poner(b.machines) });
  assert.equal(cuenta(b), total);
});

test('la carga de un duende en vuelo se pliega al muelle, sin mutar el estado vivo', () => {
  const a = granjaRica();
  const carreta = a.machines.list.find((m) => m.type === 'carreta');
  const venta = { estado: () => [
    { kind: 'pan', n: 3, rec: carreta },
    { kind: 'trigo', n: 2, rec: null },   // sin muelle conocido: al primero que haya
    { kind: null, n: 0, rec: null },      // duende sin carga: no aporta nada
  ] };
  const datos = foto({ partida: PARTIDA, ...a, venta });
  const muelle = datos.maquinas.find((m) => m.type === 'carreta').colaVenta;
  assert.deepEqual(muelle, ['pan', 'pan', 'pan', 'pan', 'pan', 'trigo', 'trigo'],
    'lo del muelle más lo que volaba, en orden');
  assert.deepEqual(carreta.colaVenta, ['pan', 'pan'], 'la foto no toca la partida en marcha');
});

test('el campo vuelve con su punto de crecimiento', () => {
  const a = granjaRica();
  const b = mundo();
  restaurar(foto({ partida: PARTIDA, ...a }), { ...b, poner: poner(b.machines) });
  assert.equal(b.farm.tileAt(0, 0).state, 'tilled');
  assert.equal(b.farm.tileAt(2, 2).state, 'ripe');
  const mata = b.farm.tileAt(1, 2);
  assert.equal(mata.state, 'growing');
  assert.equal(mata.grow, 3.2, 'la mata no vuelve a empezar de cero');
});

test('lo que esperaba en una boca no se pierde aunque la boca no renazca', () => {
  const a = granjaRica();
  a.machines.cinta.addBoca(8, 8);
  a.machines.cinta.push(8, 8, 'harina');
  const datos = foto({ partida: PARTIDA, ...a });
  assert.deepEqual(datos.bocas, [{ i: 8, j: 8, item: 'harina' }]);
  const b = mundo();   // el poner de los contratos no recrea bocas: caso peor
  restaurar(datos, { ...b, poner: poner(b.machines) });
  assert.equal(b.manos.get('harina'), 1, 'el objeto huérfano acaba en las manos');
});

test('un guardado de otra versión o roto se descarta entero', () => {
  assert.equal(restaurable(null), false);
  assert.equal(restaurable({}), false);
  assert.equal(restaurable({ v: VERSION_GUARDADO + 1, partida: {}, maquinas: [], campo: [] }), false);
  const b = mundo();
  const antes = b.machines.list.length;
  assert.equal(restaurar({ v: 99 }, { ...b, poner: poner(b.machines) }), null);
  assert.equal(b.machines.list.length, antes, 'un guardado inválido no toca el mundo');
});
