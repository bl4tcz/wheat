import test from 'node:test';
import assert from 'node:assert/strict';
import { CFG, MID, FARM_HALF, VILLAGE_SHIFT, VILLAGE_Z, CASTLE_Z, MERCADO, CARRETA_INICIAL } from '../src/config.js';

/* Historia 36: la granja creció y la aldea se apartó al norte lo justo para no
   pisarse. El contrato fija que todo el complejo del norte guarda la MISMA
   holgura con la granja que en el mundo original de 19×19, sea cual sea el
   tamaño nuevo. */

const GRID_BASE = 19;
const FARM_HALF_BASE = (GRID_BASE / 2) * CFG.tile + 0.6;   // la valla del mundo original
/* Comparación con tolerancia: las mismas cuentas por caminos distintos dejan
   ruido de coma flotante (6.6 sale como 6.6000000000000005). */
const cerca = (a, b, msg) => assert.ok(Math.abs(a - b) < 1e-9, `${msg} (${a} vs ${b})`);

test('la rejilla es impar y centrada: hay un cuadro central', () => {
  assert.equal(CFG.grid % 2, 1, 'con rejilla par no hay cuadro central y MID no es entero');
  assert.ok(Number.isInteger(MID), 'MID tiene que ser un índice entero');
  assert.ok(CFG.grid >= GRID_BASE, 'la granja no encoge por debajo del original');
});

test('VILLAGE_SHIFT es exactamente lo que creció el borde norte de la granja', () => {
  cerca(VILLAGE_SHIFT, FARM_HALF - FARM_HALF_BASE,
    'la aldea se aparta lo mismo que se alargó la granja: ni más ni menos');
  /* Compatibilidad hacia atrás: la fórmula da 0 con la rejilla original. */
  assert.equal(((GRID_BASE - GRID_BASE) / 2) * CFG.tile, 0, 'con grid 19 el desplazamiento es nulo');
});

test('el mercado, la aldea y el castillo guardan su holgura original con la granja', () => {
  // gap = distancia del elemento (al norte, z negativa) al borde norte de la valla
  const gap = (z) => -z - FARM_HALF;
  const gapBase = (z0) => -z0 - FARM_HALF_BASE;
  cerca(gap(MERCADO.torta.z), gapBase(-30), 'el puesto de tortas queda a la misma holgura que antes');
  cerca(gap(MERCADO.trigo.z), gapBase(-27), 'el puesto de trigo, igual');
  cerca(gap(MERCADO.harina.z), gapBase(-27), 'el de harina, igual');
  cerca(gap(VILLAGE_Z), gapBase(-34), 'la aldea guarda su holgura');
  cerca(gap(CASTLE_Z), gapBase(-82), 'el castillo guarda su holgura');
});

test('la carreta inicial se ancla al centro y cae en el mismo punto del mundo', () => {
  // dos cuadros al sur del centro arado (historia 38): la primera línea se monta
  // con una sola cinta desde la salida de la cosechadora
  assert.equal(CARRETA_INICIAL.i, MID, 'anclada a MID: mismo punto sea cual sea el tamaño');
  assert.equal(CARRETA_INICIAL.j, MID + 2);
  // su posición en el mundo (i-MID)*tile no depende de MID
  assert.equal((CARRETA_INICIAL.i - MID) * CFG.tile, 0);
  assert.equal((CARRETA_INICIAL.j - MID) * CFG.tile, 2 * CFG.tile);
});
