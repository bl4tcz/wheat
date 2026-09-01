import test from 'node:test';
import assert from 'node:assert/strict';
import { VM_TEXTURES } from '../src/art/viewmodel-art.js';

/* El arte del viewmodel vive en canvas, así que no se puede dibujar sin
   navegador: lo que sí se puede asegurar aquí es el contrato de VM_TEXTURES —
   que cada superficie del viewmodel declara su lienzo y que las proporciones
   son sanas. El resultado visual se ve en la captura del humo. */

const SURFACES = ['skin', 'sleeve', 'wood', 'metal', 'brass'];

test('cada superficie del viewmodel declara su lienzo', () => {
  const missing = SURFACES.filter((name) => !(name in VM_TEXTURES));
  assert.deepEqual(missing, [], `superficies sin textura:\n  ${missing.join(', ')}`);
  for (const [name, size] of Object.entries(VM_TEXTURES)) {
    assert.ok(Number.isInteger(size.w) && size.w > 0, `${name}.w debe ser entero positivo`);
    assert.ok(Number.isInteger(size.h) && size.h > 0, `${name}.h debe ser entero positivo`);
  }
});

test('las proporciones de los lienzos son sanas (cuadradas o apaisadas)', () => {
  for (const [name, size] of Object.entries(VM_TEXTURES)) {
    const aspect = size.w / size.h;
    assert.ok(aspect >= 0.5 && aspect <= 2, `${name}: aspect ${aspect.toFixed(2)} fuera de 0.5..2`);
  }
});