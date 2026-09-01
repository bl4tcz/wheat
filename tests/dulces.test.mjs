import test from 'node:test';
import assert from 'node:assert/strict';
import { CFG } from '../src/config.js';
import { producir, consumo } from '../src/game/produccion.js';
import { createBeltEngine } from '../src/game/cintas.js';
import { createMachines } from '../src/game/machines.js';
import { cargaValue, harvestRate, jamRate, cheeseRate } from '../src/game/rates.js';

/* El segundo acto (historias 30–34): huerto, confitería, quesera y la mesa del
   Rey. Reusan los motores del molino y la pastelería, así que aquí se contrata
   lo propio: sus recetas, su valor creciente y la conservación del rework. */

const tick = (eng, rec) => { rec.working = false; producir([rec], eng); eng.tick(); };

/* Una transformadora de una entrada y una salida, como en transformadoras.test:
   come por el sur (5,6) y empuja al norte (5,4). */
function transformadora(type) {
  const eng = createBeltEngine(19);
  eng.addBelt(5, 6, 'norte');
  eng.addBelt(5, 4, 'norte');
  const rec = { type, i: 5, j: 5, working: false, out: [0, -1], in: [0, 1], dentro: 0, fuera: 0, estado: 'sinMaterial' };
  return { eng, rec };
}

test('el huerto da fruta al ritmo de la cosechadora, y la fruta se vende', () => {
  const machines = createMachines({ farm: { tiles: [], tileAt: () => null } });
  const r = machines.rate({ type: 'huerto' });
  assert.equal(r.n, harvestRate, 'el huerto siega fruta al mismo tope que la cosechadora siega trigo');
  assert.equal(r.unit, 'fruta por minuto');
  assert.equal(consumo({ type: 'huerto' }), null, 'el huerto no come: no enseña consumo');
  assert.equal(cargaValue({ fruta: 3 }), 3 * CFG.price.fruta, 'la carreta cobra la fruta a su precio');
});

test('la confitería convierte uno a uno: fruta que entra, mermelada que sale', () => {
  const { eng, rec } = transformadora('confiteria');
  eng.push(5, 6, 'fruta');
  for (let t = 0; t < 12 && !eng.beltAt(5, 4).item; t++) tick(eng, rec);
  const salida = eng.beltAt(5, 4);
  assert.equal(salida.item && salida.item.kind, 'mermelada', 'de una confitería sale mermelada');
  assert.equal(eng.beltAt(5, 6).item, null, 'la fruta de la entrada se consumió');
  assert.equal(eng.count(), 1, 'un objeto entró, un objeto existe: nada se duplica');
  assert.equal(consumo(rec).n, jamRate, 'come mermelada por minuto al mismo ritmo que la da');
});

test('la quesera convierte uno a uno y va más lenta que la leche: pide dos establos', () => {
  const { eng, rec } = transformadora('quesera');
  eng.push(5, 6, 'leche');
  for (let t = 0; t < 18 && !eng.beltAt(5, 4).item; t++) tick(eng, rec);
  const salida = eng.beltAt(5, 4);
  assert.equal(salida.item && salida.item.kind, 'queso', 'de una quesera sale queso');
  assert.equal(eng.count(), 1, 'ni un cartón de leche se esfuma');
  const vaca = 60 / CFG.vivo.establo.tiempo;
  assert.equal(cheeseRate, 2 * vaca, 'una quesera a tope pide exactamente dos establos');
});

test('lo que la confitería no come espera en la cinta: atasco visible', () => {
  const { eng, rec } = transformadora('confiteria');
  eng.push(5, 6, 'trigo');   // una confitería no come trigo
  for (let t = 0; t < 6; t++) tick(eng, rec);
  assert.equal(eng.beltAt(5, 6).item.kind, 'trigo', 'el trigo se queda esperando: atasco legítimo');
  assert.equal(rec.estado, 'sinMaterial', 'para la confitería, ese trigo no es material');
});

test('quitar una confitería con material dentro lo devuelve todo', () => {
  const machines = createMachines({ farm: { tiles: [], tileAt: () => null } });
  machines.cinta.addBelt(5, 6, 'norte');
  const rec = { type: 'confiteria', i: 5, j: 5, working: false, out: [0, -1], in: [0, 1], dentro: 2, fuera: 1, estado: 'atascada' };
  machines.list.push(rec);
  const devuelto = machines.vaciar(rec);
  assert.equal(devuelto.length, 3, 'vaciar devuelve exactamente lo retenido');
  assert.deepEqual(devuelto.filter((k) => k === 'fruta').length, 2, 'lo de dentro es la fruta sin refinar');
  assert.deepEqual(devuelto.filter((k) => k === 'mermelada').length, 1, 'y lo hecho, la mermelada');
});

/* La mesa del Rey en (5,5) mirando al norte: festín por (5,4); tarta, queso y
   mermelada entran por cualquiera de las otras tres bocas (historia 33). */
function mesaConLineas() {
  const eng = createBeltEngine(19);
  eng.addBelt(5, 6, 'norte');
  eng.addBelt(4, 5, 'este');
  eng.addBelt(6, 5, 'oeste');
  eng.addBelt(5, 4, 'norte');
  const rec = { type: 'mesa', i: 5, j: 5, working: false, out: [0, -1],
    entradas: { atras: [0, 1], izquierda: [-1, 0], derecha: [1, 0] },
    tiene: { tarta: 0, queso: 0, mermelada: 0 }, fuera: 0, estado: 'sinMaterial' };
  return { eng, rec };
}

test('con tarta, queso y mermelada la mesa sirve un festín; con dos de tres, jamás', () => {
  const { eng, rec } = mesaConLineas();
  eng.push(5, 6, 'tarta');
  eng.push(4, 5, 'queso');
  for (let t = 0; t < 8; t++) tick(eng, rec);
  assert.equal(rec.fuera, 0, 'sin mermelada no hay festín');
  assert.equal(rec.estado, 'sinMaterial', 'y la ficha lo dice');
  eng.push(6, 5, 'mermelada');
  let festin = null;
  for (let t = 0; t < 14 && !festin; t++) { tick(eng, rec); festin = eng.beltAt(5, 4).item; }
  assert.ok(festin && festin.kind === 'festin', 'con los tres, el festín sale por delante');
  assert.deepEqual(rec.tiene, { tarta: 0, queso: 0, mermelada: 0 }, 'consumió exactamente uno de cada');
});

test('da igual la boca: las líneas cruzadas sirven el festín igual', () => {
  const { eng, rec } = mesaConLineas();
  eng.push(5, 6, 'mermelada');   // los tres insumos, cada uno por una boca ajena
  eng.push(4, 5, 'tarta');
  eng.push(6, 5, 'queso');
  let festin = null;
  for (let t = 0; t < 16 && !festin; t++) { tick(eng, rec); festin = eng.beltAt(5, 4).item; }
  assert.ok(festin && festin.kind === 'festin', 'tarta, queso y mermelada entran por cualquier boca');
});

test('la cadena del segundo acto sube de valor en cada paso', () => {
  assert.ok(CFG.price.mermelada > CFG.price.fruta, 'la mermelada vale más que la fruta');
  assert.ok(CFG.price.queso > CFG.price.leche, 'el queso vale más que la leche');
  assert.ok(CFG.price.festin > CFG.price.tarta + CFG.price.queso + CFG.price.mermelada,
    'si el festín no supera tarta+queso+mermelada, la mesa es un timo y nadie la usará');
  assert.equal(cargaValue({ mermelada: 2, queso: 1, festin: 1 }),
    2 * CFG.price.mermelada + CFG.price.queso + CFG.price.festin, 'la carreta cobra cada delicia a su precio');
});
