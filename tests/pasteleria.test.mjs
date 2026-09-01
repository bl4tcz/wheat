import test from 'node:test';
import assert from 'node:assert/strict';
import { CFG } from '../src/config.js';
import { producir } from '../src/game/produccion.js';
import { createBeltEngine } from '../src/game/cintas.js';
import { cargaValue } from '../src/game/rates.js';

/* La pastelería es la primera pieza con más de una entrada. Sus reglas:
   receta exacta (jamás hornea con dos de tres), sus tres insumos entran por
   cualquier boca (historia 28), y la conservación de todo el rework. */


/* Pastelería en (5,5) mirando al norte: tarta sale por (5,4), pan entra por
   el sur (5,6), leche por el oeste (4,5), huevo por el este (6,5). */
function pasteleriaConLineas() {
  const eng = createBeltEngine(19);
  eng.addBelt(5, 6, 'norte');
  eng.addBelt(4, 5, 'este');
  eng.addBelt(6, 5, 'oeste');
  eng.addBelt(5, 4, 'norte');
  const rec = { type: 'pasteleria', i: 5, j: 5, working: false, out: [0, -1],
    entradas: { pan: [0, 1], leche: [-1, 0], huevo: [1, 0] },
    tiene: { pan: 0, leche: 0, huevo: 0 }, fuera: 0, estado: 'sinMaterial' };
  return { eng, rec };
}

const tick = (eng, rec) => { rec.working = false; producir([rec], eng); eng.tick(); };

test('con los tres insumos hornea una tarta; con dos de tres, jamás', () => {
  const { eng, rec } = pasteleriaConLineas();
  eng.push(5, 6, 'pan');
  eng.push(4, 5, 'leche');
  for (let t = 0; t < 6; t++) tick(eng, rec);
  assert.equal(rec.fuera + eng.list().filter((c) => c.item === 'tarta').length, 0, 'sin huevo no hay tarta');
  assert.equal(rec.estado, 'sinMaterial', 'y la ficha lo dice');
  eng.push(6, 5, 'huevo');
  let tarta = null;
  for (let t = 0; t < 8 && !tarta; t++) { tick(eng, rec); tarta = eng.beltAt(5, 4).item; }
  assert.ok(tarta && tarta.kind === 'tarta', 'con los tres, la tarta sale por delante');
  assert.deepEqual(rec.tiene, { pan: 0, leche: 0, huevo: 0 }, 'consumió exactamente uno de cada');
});

test('da igual la boca: las líneas cruzadas hornean exactamente igual', () => {
  const { eng, rec } = pasteleriaConLineas();
  eng.push(5, 6, 'huevo');   // los tres insumos, cada uno por una boca ajena
  eng.push(4, 5, 'pan');
  eng.push(6, 5, 'leche');
  let tarta = null;
  for (let t = 0; t < 10 && !tarta; t++) { tick(eng, rec); tarta = eng.beltAt(5, 4).item; }
  assert.ok(tarta && tarta.kind === 'tarta', 'pan, leche y huevo entran por cualquier boca');
  assert.deepEqual(rec.tiene, { pan: 0, leche: 0, huevo: 0 }, 'consumió exactamente uno de cada');
});

test('lo que no es insumo espera delante: el atasco se ve', () => {
  const { eng, rec } = pasteleriaConLineas();
  eng.push(5, 6, 'trigo');
  for (let t = 0; t < 5; t++) tick(eng, rec);
  assert.equal(eng.beltAt(5, 6).item.kind, 'trigo', 'la pastelería no come trigo: atasco visible');
  assert.deepEqual(rec.tiene, { pan: 0, leche: 0, huevo: 0 });
});

test('cada clase respeta su tope aunque entre por tres bocas a la vez', () => {
  const { eng, rec } = pasteleriaConLineas();
  for (let t = 0; t < 8; t++) {
    for (const [i, j] of [[5, 6], [4, 5], [6, 5]]) { if (!eng.beltAt(i, j).item) eng.push(i, j, 'pan'); }
    rec.working = false;
    producir([rec], eng);
  }
  assert.equal(rec.tiene.pan, CFG.pasteleria.cap, 'el pan para en su tope, venga por donde venga');
});

test('conservación: nada entra de más ni se esfuma, ni con la salida bloqueada', () => {
  const { eng, rec } = pasteleriaConLineas();
  eng.push(5, 4, 'tapon');   // la salida, ocupada
  let metidos = 0;
  for (let t = 0; t < 12; t++) {
    for (const [i, j, kind] of [[5, 6, 'pan'], [4, 5, 'leche'], [6, 5, 'huevo']]) {
      if (eng.push(i, j, kind)) metidos++;
    }
    rec.working = false;
    producir([rec], eng);
  }
  const dentro = rec.tiene.pan + rec.tiene.leche + rec.tiene.huevo + rec.fuera * 3;
  const fuera = eng.count() - 1;   // menos el tapón
  assert.equal(metidos, dentro + fuera, 'cada insumo está dentro, horneado o esperando');
  assert.ok(rec.fuera <= CFG.pasteleria.cap, 'retiene como mucho su capacidad de tartas');
  assert.equal(rec.estado, 'atascada', 'salida bloqueada con trabajo hecho: atascada');
});

test('la tarta vale más que la suma de sus insumos, hoy y tras cualquier rebalanceo', () => {
  assert.ok(CFG.price.tarta > CFG.price.bread + CFG.price.leche + CFG.price.huevo,
    'si la tarta no supera pan+leche+huevo, la pastelería es un timo y nadie la usará');
  const base = cargaValue({ tarta: 2 });
  assert.equal(base, 2 * CFG.price.tarta, 'la carreta cobra la tarta a su precio');
});
