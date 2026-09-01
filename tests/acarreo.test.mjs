import test from 'node:test';
import assert from 'node:assert/strict';
import { CFG } from '../src/config.js';
import { createAcarreo } from '../src/game/acarreo.js';
import { createPilas } from '../src/game/pilas.js';
import { createMachines } from '../src/game/machines.js';
import { createTrabajo } from '../src/game/trabajo.js';

/* El acarreo y las pilas sustituyen al depósito invisible en todo lo manual.
   La regla que estos contratos defienden es una sola: el trigo ni se duplica
   ni desaparece, esté en el campo, en una pila o encima del viejo. */

test('las manos respetan su límite y avisan de cuánto entró', () => {
  const manos = createAcarreo(10);
  assert.equal(manos.add('trigo', 7), 7);
  assert.equal(manos.add('trigo', 7), 3, 'solo caben 3 más: se devuelve lo aceptado');
  assert.equal(manos.total(), 10);
  assert.equal(manos.space(), 0);
  assert.equal(manos.add('trigo', 1), 0, 'con las manos llenas no entra nada');
});

test('vaciar las manos devuelve exactamente lo que llevaban', () => {
  const manos = createAcarreo(10);
  manos.add('trigo', 4);
  const carga = manos.takeAll();
  assert.deepEqual(carga, { trigo: 4 });
  assert.equal(manos.total(), 0);
  assert.deepEqual(manos.takeAll(), {}, 'las manos vacías devuelven vacío, no restos');
});

test('sacar de una en una respeta el orden y nunca inventa', () => {
  const manos = createAcarreo(10);
  manos.add('trigo', 2);
  assert.equal(manos.takeOne(), 'trigo');
  assert.equal(manos.takeOne(), 'trigo');
  assert.equal(manos.takeOne(), null, 'sin nada encima no hay nada que echar');
});

test('la pila tiene tope y devuelve lo aceptado y lo retirado', () => {
  const pilas = createPilas(20);
  const pila = pilas.ensure(5, 5);
  assert.equal(pilas.add(pila, 15), 15);
  assert.equal(pilas.add(pila, 15), 5, 'la pila se llenó: entran 5, no 15');
  assert.equal(pilas.space(pila), 0);
  assert.equal(pilas.take(pila, 8), 8);
  assert.equal(pila.n, 12);
  assert.equal(pilas.take(pila, 99), 12, 'retirar de más devuelve lo que había');
  assert.equal(pila.n, 0);
});

test('conservación pila → manos: nada se duplica ni desaparece', () => {
  const pilas = createPilas(20);
  const manos = createAcarreo(10);
  const pila = pilas.ensure(3, 3);
  pilas.add(pila, 18);
  let enManos = 0;
  while (pila.n > 0 && manos.space() > 0) {
    const got = pilas.take(pila, manos.space());
    enManos += manos.add('trigo', got);
  }
  assert.equal(enManos, 10, 'cupieron exactamente las manos');
  assert.equal(pila.n, 8, 'el resto sigue en la pila');
  assert.equal(manos.total() + pila.n, 18, 'no falta ni sobra un trigo');
});

test('el cuadro de la pila se elige siempre en el mismo orden', () => {
  const pilas = createPilas();
  const todoLibre = () => true;
  assert.deepEqual(pilas.spotFor(5, 5, todoLibre), { i: 5, j: 6 }, 'el primero del orden fijo es el sur');
  const surOcupado = (i, j) => !(i === 5 && j === 6);
  assert.deepEqual(pilas.spotFor(5, 5, surOcupado), { i: 6, j: 5 }, 'ocupado el sur, toca el este');
  assert.equal(pilas.spotFor(5, 5, () => false), null, 'sin hueco no hay pila');
});

test('con lado preferido, la pila nace en la boca de salida si está libre', () => {
  const pilas = createPilas();
  const todoLibre = () => true;
  assert.deepEqual(pilas.spotFor(5, 5, todoLibre, [0, -1]), { i: 5, j: 4 },
    'la salida manda: el trigo cae por donde la vista previa marca en verde');
  const salidaOcupada = (i, j) => !(i === 5 && j === 4);
  assert.deepEqual(pilas.spotFor(5, 5, salidaOcupada, [0, -1]), { i: 5, j: 6 },
    'con la salida ocupada vuelve el orden fijo de siempre');
});

/* Granja de mentira: suficiente para que machines.tick() trabaje de verdad. */
function fakeFarm(size = 9) {
  const tiles = [];
  for (let i = 0; i < size; i++) for (let j = 0; j < size; j++) tiles.push({ i, j, state: 'ripe', grow: 0 });
  return {
    tiles,
    tileAt: (i, j) => tiles.find((t) => t.i === i && t.j === j),
    setState(t, s) { t.state = s; },
  };
}


/* La máquina se mete a mano en la lista: colocar de verdad exige escena 3D y
   aquí sólo se juzgan las reglas del tic. */
function harvesterAt(machines, i, j) {
  const rec = { type: 'harvester', i, j, working: false, deposito: 0 };
  machines.list.push(rec);
  return rec;
}

/* Rebrote instantáneo: aquí no se prueba el crecimiento, sólo el tope. */
const regrow = (farm) => { for (const t of farm.tiles) if (t.state === 'growing') t.state = 'ripe'; };

test('la cosechadora llena su guardado y se para; al liberar la salida arranca sola', () => {
  const farm = fakeFarm();
  const machines = createMachines({ farm });
  const rec = harvesterAt(machines, 4, 4);
  for (let t = 0; t < 40; t++) { machines.tick(); regrow(farm); }
  assert.equal(rec.deposito, CFG.cosechadora, 'el guardado queda exactamente lleno, jamás por encima');
  machines.tick();
  assert.equal(rec.working, false, 'con el guardado lleno y sin cinta la máquina se para (humo apagado)');
  /* Se le pone una cinta en la salida: el trigo guardado sale por ella. */
  rec.out = [0, -1];
  machines.cinta.addBelt(4, 3, 'norte');
  machines.tick();
  assert.equal(rec.working, true, 'con la cinta de salida libre vuelve a trabajar sola');
  assert.equal(machines.cinta.count(), 1, 'el trigo sale por la cinta, no queda tirado');
  assert.ok(rec.deposito <= CFG.cosechadora, 'ni siquiera al arrancar se pasa del tope');
});

/* --- arrancar con clic derecho: limpiar el campo sin perder nada --- */

function trabajoEnGranja() {
  const farm = fakeFarm();
  const machines = createMachines({ farm });
  const manos = createAcarreo(10);
  const trabajo = createTrabajo({ farm, machines, manos, burst: { spawn() {} } });
  return { farm, machines, manos, trabajo };
}

test('arrancar una mata verde deja el cuadro arado y no regala nada', () => {
  const { farm, manos, trabajo } = trabajoEnGranja();
  const t = farm.tileAt(4, 4);
  t.state = 'growing';
  assert.equal(trabajo.arrancar(t), true);
  assert.equal(t.state, 'tilled', 'el cuadro queda listo para construir o resembrar');
  assert.equal(manos.total(), 0, 'lo verde aún no es trigo');
});

test('arrancar una mata madura es recogerla: a las manos o a la pila', () => {
  const { farm, machines, manos, trabajo } = trabajoEnGranja();
  const t = farm.tileAt(4, 4);
  assert.equal(trabajo.arrancar(t), true, 'la granja falsa nace madura');
  assert.equal(t.state, 'tilled');
  assert.equal(manos.get('trigo'), 1, 'el trigo maduro no se tira: va a las manos');
  manos.add('trigo', 9);   // manos llenas
  const t2 = farm.tileAt(5, 5);
  assert.equal(trabajo.arrancar(t2), true);
  assert.equal(machines.pilas.at(5, 5).n, 1, 'sin sitio en las manos, cae en pila sobre el cuadro');
});

test('sin sitio en manos ni en pila, la mata madura no se arranca', () => {
  const { farm, machines, manos, trabajo } = trabajoEnGranja();
  manos.add('trigo', 10);
  machines.pilas.add(machines.pilas.ensure(6, 6), CFG.pila);
  const t = farm.tileAt(6, 6);
  assert.equal(trabajo.arrancar(t), false, 'antes perder el gesto que perder el trigo');
  assert.equal(t.state, 'ripe', 'la mata sigue en pie');
});

test('des-arar con clic derecho: la tierra arada vuelve a tierra sin arar', () => {
  const { farm, manos, trabajo } = trabajoEnGranja();
  const t = farm.tileAt(3, 3);
  t.state = 'tilled';
  assert.equal(trabajo.arrancar(t), true);
  assert.equal(t.state, 'untreated', 'el cuadro vuelve a tierra sin arar');
  assert.equal(manos.total(), 0, 'des-arar no regala ni cobra nada');
});

test('con una pila encima no se des-ara: el trigo no se pierde en silencio', () => {
  const { farm, machines, trabajo } = trabajoEnGranja();
  const t = farm.tileAt(3, 3);
  t.state = 'tilled';
  machines.pilas.add(machines.pilas.ensure(3, 3), 1);
  assert.equal(trabajo.arrancar(t), false, 'el gesto no toca la tierra bajo la pila');
  assert.equal(t.state, 'tilled', 'la tierra sigue arada');
});

test('arrancar sólo actúa sobre trigo sembrado o tierra arada', () => {
  const { farm, trabajo } = trabajoEnGranja();
  const t = farm.tileAt(2, 2);
  t.state = 'untreated';
  assert.equal(trabajo.arrancar(t), false);
  assert.equal(t.state, 'untreated', 'un cuadro sin mata ni arado no cambia');
});

test('el campo no pierde trigo cuando todo está lleno: se queda maduro', () => {
  const farm = fakeFarm();
  const machines = createMachines({ farm });
  harvesterAt(machines, 4, 4);
  for (let t = 0; t < 40; t++) { machines.tick(); regrow(farm); }
  const maduras = farm.tiles.filter((t) => t.state === 'ripe').length;
  assert.ok(maduras > 0, 'el guardado se llenó antes que el campo: lo maduro espera');
  machines.tick();
  assert.equal(farm.tiles.filter((t) => t.state === 'ripe').length, maduras,
    'parada de verdad: no recoge ni pierde nada mientras no haya hueco');
});
