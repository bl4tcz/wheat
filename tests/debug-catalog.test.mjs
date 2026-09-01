import test from 'node:test';
import assert from 'node:assert/strict';
import { SPRITE_GROUPS } from '../src/debug/sprite-catalog.js';
import { TREE_VARIANTS } from '../src/art/tree-art.js';

/* El catálogo alimenta la galería de /dev/sprites: si un sprite pierde su
   nombre o su generador, la pantalla de debug se queda con un hueco que nadie
   nota hasta abrirla. */

const names = () => SPRITE_GROUPS.flatMap((group) => group.sprites.map((s) => s.nombre));

test('cada grupo y sprite del catálogo tiene nombre y generador', () => {
  for (const group of SPRITE_GROUPS) {
    assert.ok(group.nombre.length > 0, 'grupo sin nombre');
    for (const sprite of group.sprites) {
      assert.ok(sprite.nombre.length > 0, 'sprite sin nombre');
      assert.equal(typeof sprite.canvas, 'function', `${sprite.nombre} sin generador`);
      const frames = sprite.frames || 1;
      assert.ok(Number.isInteger(frames) && frames > 0, `${sprite.nombre} sin cuadros`);
    }
  }
});

test('el catálogo trae todas las criaturas y plantas del juego', () => {
  const all = names();
  for (const expected of ['Vaca', 'Oveja', 'Cerdo', 'Gallina', 'Ratón', 'Gato', 'Pollito']) {
    assert.ok(all.includes(expected), `falta ${expected}`);
  }
  for (const expected of ['Duende andando', 'Duende quieto', 'Duende cargando']) {
    assert.ok(all.includes(expected), `falta ${expected}`);
  }
  for (const expected of ['Hierba 1', 'Hierba 2', 'Hierba 3', 'Trigo verde', 'Trigo maduro']) {
    assert.ok(all.includes(expected), `falta ${expected}`);
  }
  for (const expected of ['Flor blanca', 'Flor amarilla', 'Flor roja', 'Flor morada']) {
    assert.ok(all.includes(expected), `falta ${expected}`);
  }
});

test('el grupo de árboles trae las mismas variantes que pinta el mundo', () => {
  const arboles = SPRITE_GROUPS.find((group) => group.nombre === 'Árboles');
  assert.equal(arboles.sprites.length, TREE_VARIANTS, 'los pinos y el mundo van desincronizados');
});

test('los nombres del catálogo no se repiten', () => {
  const all = names();
  const duplicated = all.filter((nombre, i) => all.indexOf(nombre) !== i);
  assert.deepEqual(duplicated, [], `nombres repetidos: ${duplicated.join(', ')}`);
});