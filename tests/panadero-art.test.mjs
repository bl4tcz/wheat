import test from 'node:test';
import assert from 'node:assert/strict';
import { PANADERO_FRAMES, panaderoAspect } from '../src/art/panadero-art.js';

/* El arte del panadero (panadero-art.js) vive en canvas, así que no se puede
   dibujar sin navegador: lo que sí se puede asegurar aquí es el contrato que
   consume el montaje del sprite —cuántos cuadros tiene cada variante— y que
   la silueta sale con un aspect sano. El resto se ve en la captura del humo. */

test('las tres variantes del panadero declaran sus cuadros', () => {
  assert.equal(PANADERO_FRAMES.hornea, 3, 'el ciclo del horno tiene tres cuadros');
  assert.equal(PANADERO_FRAMES.paso, 3, 'el ciclo de andar tiene tres cuadros');
  assert.equal(PANADERO_FRAMES.descanso, 1, 'el descanso es un solo cuadro');
});

test('el aspect del panadero es finito y de pie (más alto que ancho)', () => {
  const aspect = panaderoAspect();
  assert.ok(Number.isFinite(aspect), 'aspect finito');
  assert.ok(aspect > 0 && aspect < 1, `0 < aspect < 1, es ${aspect}`);
});