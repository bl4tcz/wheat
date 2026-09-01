import test from 'node:test';
import assert from 'node:assert/strict';
import { CFG, MERCADO, VENTA_MAPA, MACHINE_RADIUS, DUENDE_RADIUS } from '../src/config.js';
import { createVenta } from '../src/game/venta.js';
import { cargaValue } from '../src/game/rates.js';
import { createObstacles } from '../src/world/obstacles.js';
import { worldXZ } from '../src/world/farm.js';

/* La venta automatizada: los duendes sacan lo que encola una carreta móvil y
   lo llevan a la carreta de la aldea de su producto, donde se cobra. Módulo
   puro: sin escena, sin navegador. Regla madre: cada objeto se cobra
   exactamente una vez, y nada desaparece sin cobrarse. */

const cart = (i, j, cola) => ({ type: 'carreta', i, j, colaVenta: cola });

/* Cuántos segundos de simulación hacen falta para que los duendes, a tope de
   velocidad, viajen del mercado a la carreta y vuelvan un par de veces. */
function avanzaMucho(venta, recs, frames = 400) {
  const total = {};
  for (let t = 0; t < frames; t++) {
    const entregado = venta.avanza(recs, 0.05);
    for (const k of Object.keys(entregado)) total[k] = (total[k] || 0) + entregado[k];
  }
  return total;
}

/* Sigue un viaje de cada producto en pleno vuelo: es la única manera de ver a
   qué carreta de la aldea lleva el duende cada carga. */
function viajesDe(venta, recs) {
  const viajes = [];
  const vistos = new Set();
  for (let t = 0; t < 900; t++) {
    venta.avanza(recs, 0.05);
    for (const d of venta.estado()) {
      if (d.state === 'cargado' && d.kind && !vistos.has(d.kind)) {
        vistos.add(d.kind);
        viajes.push({ kind: d.kind, destino: { x: d.target.x, z: d.target.z } });
      }
    }
  }
  return viajes;
}

test('cada producto viaja a la carreta de la aldea que le toca', () => {
  const venta = createVenta({ mercado: MERCADO, mapa: VENTA_MAPA, count: 1, velocidad: 50 });
  const cola = ['tarta', 'leche', 'huevo', 'pan', 'harina', 'trigo'];
  const viajes = viajesDe(venta, [cart(8, 8, cola)]);
  assert.equal(viajes.length, cola.length, 'un viaje por producto');
  for (const v of viajes) {
    const esperado = MERCADO[VENTA_MAPA[v.kind]];
    assert.equal(v.destino.x, esperado.x, `${v.kind} va a la carreta ${esperado.n}`);
    assert.equal(v.destino.z, esperado.z, `${v.kind} va a la carreta ${esperado.n}`);
  }
});

test('cada duende lleva como mucho CFG.ventaBanda unidades por viaje', () => {
  const venta = createVenta({ mercado: MERCADO, mapa: VENTA_MAPA, count: 1, velocidad: 50 });
  const recs = [cart(8, 8, Array(CFG.ventaBanda + 3).fill('trigo'))];
  let maxPorEntrega = 0;
  for (let t = 0; t < 600; t++) {
    const entregado = venta.avanza(recs, 0.05);
    const n = entregado.trigo || 0;
    if (n > maxPorEntrega) maxPorEntrega = n;
  }
  assert.ok(maxPorEntrega <= CFG.ventaBanda, `cada entrega lleva ≤ ${CFG.ventaBanda}; llegó a ${maxPorEntrega}`);
  assert.equal(recs[0].colaVenta.length, 0, 'toda la cola acaba entregada');
});

test('todo lo que encola la carreta se cobra exactamente una vez', () => {
  const cola = ['trigo', 'harina', 'pan', 'trigo', 'tarta', 'leche', 'huevo', 'trigo'];
  const venta = createVenta({ mercado: MERCADO, mapa: VENTA_MAPA, count: 3, velocidad: 50 });
  const recs = [cart(7, 7, [...cola])];
  const total = avanzaMucho(venta, recs, 600);
  assert.equal(Object.values(total).reduce((a, b) => a + b, 0), cola.length, 'nada se pierde ni se cobra dos veces');
  assert.equal(recs[0].colaVenta.length, 0, 'la cola queda vacía');
  const precio = (k) => ({ trigo: CFG.price.wheat, harina: CFG.price.flour, pan: CFG.price.bread,
    huevo: CFG.price.huevo, leche: CFG.price.leche, tarta: CFG.price.tarta }[k]);
  assert.equal(cargaValue(total), cola.reduce((a, k) => a + precio(k), 0), 'se cobra el precio de cada producto');
});

test('sin cola que mover, los duendes descansan en la aldea', () => {
  const venta = createVenta({ mercado: MERCADO, mapa: VENTA_MAPA, count: 2, velocidad: 50 });
  const entregado = avanzaMucho(venta, [cart(8, 8, [])], 200);
  assert.deepEqual(entregado, {}, 'nada que entregar, nada se cobra');
  for (const d of venta.estado()) assert.equal(d.state, 'idle', 'se quedan en la aldea, no en la granja');
});

test('el reparto es determinista: mismas colas, mismos viajes', () => {
  const cola = ['trigo', 'harina', 'trigo', 'pan', 'leche'];
  const a = createVenta({ mercado: MERCADO, mapa: VENTA_MAPA, count: 2, velocidad: 50 });
  const b = createVenta({ mercado: MERCADO, mapa: VENTA_MAPA, count: 2, velocidad: 50 });
  const recsA = [cart(8, 8, [...cola])];
  const recsB = [cart(8, 8, [...cola])];
  let idénticos = true;
  for (let t = 0; t < 300; t++) {
    a.avanza(recsA, 0.05);
    b.avanza(recsB, 0.05);
    const ea = a.estado(), eb = b.estado();
    for (let k = 0; k < ea.length && idénticos; k++) {
      if (ea[k].x !== eb[k].x || ea[k].z !== eb[k].z || ea[k].state !== eb[k].state) idénticos = false;
    }
  }
  assert.ok(idénticos, 'los duendes de las dos partidas se mueven idénticos');
  assert.deepEqual(recsA[0].colaVenta, recsB[0].colaVenta, 'la misma cola se vacía igual en las dos');
});

test('los duendes cargan pese a la colisión de las carretas', () => {
  /* Las carretas son sólidos (radio 1.1 la móvil, 0.9 las de la aldea) y el
     mundo empuja a los duendes fuera de ellos: la tolerancia de llegada tiene
     que ser mayor que esa distancia o nadie carga jamás. Este es el caso que
     lo caza: sin él, el ARRIVE mal ajustado no da error, sólo un muelle que
     nunca se vacía. */
  const obstacles = createObstacles();
  const [cx, cz] = worldXZ(8, 8);
  obstacles.add(cx, cz, MACHINE_RADIUS.carreta, 'carreta');
  for (const k of Object.keys(MERCADO)) obstacles.add(MERCADO[k].x, MERCADO[k].z, 0.9, 'mercado');
  const venta = createVenta({ mercado: MERCADO, mapa: VENTA_MAPA, count: 2, velocidad: 50 });
  const recs = [cart(8, 8, Array(8).fill('trigo'))];
  const total = {};
  for (let t = 0; t < 600; t++) {
    const entregado = venta.avanza(recs, 0.05);
    for (const k of Object.keys(entregado)) total[k] = (total[k] || 0) + entregado[k];
    for (const d of venta.estado()) {
      if (d.state === 'idle') continue;
      const vivo = { x: d.x, z: d.z };
      obstacles.push(vivo, DUENDE_RADIUS);
      d.x = vivo.x; d.z = vivo.z;
    }
  }
  assert.equal(total.trigo, 8, 'con los sólidos de las carretas en medio, la carga se entrega igual');
});

test('la simulación expone lo que lee el sprite: nada de NaN', () => {
  /* El render (world/duendes.js) captura d.phase para el balanceo y el paso.
     Si la simulación la renombra o la quita, sin dar error el sprite se va a
     NaN y desaparece para siempre: ese fue el fallo real. Este contrato lo
     caza antes de que nadie vuelva a ver una granja sin duendes. */
  const venta = createVenta({ mercado: MERCADO, mapa: VENTA_MAPA, count: 3, velocidad: 50 });
  for (const d of venta.estado()) {
    assert.equal(typeof d.phase, 'number', 'la fase que usa el balanceo');
    assert.equal(typeof d.dir, 'number', 'la dirección del volteo');
    assert.ok(Number.isFinite(d.x) && Number.isFinite(d.z), 'posiciones finitas al descansar');
  }
  const recs = [cart(8, 8, ['trigo'])];
  for (let t = 0; t < 400; t++) {
    venta.avanza(recs, 0.05);
    for (const d of venta.estado()) {
      assert.ok(Number.isFinite(d.x) && Number.isFinite(d.z), 'nunca NaN mientras viaja');
    }
  }
});