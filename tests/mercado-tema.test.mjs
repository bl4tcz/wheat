import test from 'node:test';
import assert from 'node:assert/strict';
import { PUESTO_TEMA } from '../src/world/mercado-tema.js';
import { TOLDO_COLORWAY } from '../src/art/mercado-art.js';
import { MERCADO } from '../src/config.js';

/* El mercado se distingue por el vestido: mismo esqueleto, color y mercancía
   distintos. Si dos puestos comparten toldo, acento o producto, el jugador ya
   no sabe qué vende cada uno con un vistazo — y eso no da ningún error, sólo
   una plaza confusa que nadie se explica. */

test('el tema cubre los tres puestos y cada uno con su producto', () => {
  const tipos = Object.keys(MERCADO);
  assert.deepEqual(Object.keys(PUESTO_TEMA).sort(), [...tipos].sort(), 'un tema por puesto');
  for (const tipo of tipos) {
    assert.equal(typeof PUESTO_TEMA[tipo].producto, 'string', `${tipo} sin producto a la vista`);
    assert.equal(typeof PUESTO_TEMA[tipo].acento, 'number', `${tipo} sin color de acento`);
  }
});

test('cada puesto se distingue por color: toldos y acentos distintos por parejas', () => {
  const tipos = Object.keys(PUESTO_TEMA);
  for (let a = 0; a < tipos.length; a++) {
    for (let b = a + 1; b < tipos.length; b++) {
      const x = tipos[a];
      const y = tipos[b];
      assert.notDeepEqual(TOLDO_COLORWAY[x], TOLDO_COLORWAY[y], `toldos de ${x} y ${y} iguales`);
      assert.notEqual(PUESTO_TEMA[x].acento, PUESTO_TEMA[y].acento, `acentos de ${x} y ${y} iguales`);
    }
  }
});