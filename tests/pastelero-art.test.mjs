import test from 'node:test';
import assert from 'node:assert/strict';
import { PASTELERO_FRAMES, pasteleroAspect } from '../src/art/pastelero-art.js';

/* El arte del pastelero (pastelero-art.js) vive en canvas, así que no se puede
   dibujar sin navegador: lo que sí se puede asegurar aquí es el contrato que
   consume el montaje del sprite —cuántos cuadros tiene cada variante— y que
   la silueta sale con un aspect sano. El resto se ve en la captura del humo. */

test('las tres variantes del pastelero declaran sus cuadros', () => {
  assert.equal(PASTELERO_FRAMES.decorar, 3, 'el ciclo de decorar tiene tres cuadros');
  assert.equal(PASTELERO_FRAMES.paso, 3, 'el ciclo de andar tiene tres cuadros');
  assert.equal(PASTELERO_FRAMES.descanso, 1, 'el descanso es un solo cuadro');
});

test('el aspect del pastelero es finito y de pie (más alto que ancho)', () => {
  const aspect = pasteleroAspect();
  assert.ok(Number.isFinite(aspect), 'aspect finito');
  assert.ok(aspect > 0 && aspect < 1, `0 < aspect < 1, es ${aspect}`);
});