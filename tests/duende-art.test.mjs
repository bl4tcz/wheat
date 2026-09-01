import test from 'node:test';
import assert from 'node:assert/strict';
import { DUENDE_FRAMES, duendeAspect } from '../src/art/duende-art.js';

/* El arte del duende (duende-art.js) vive en canvas, así que no se puede
   dibujar sin navegador: lo que sí se puede asegurar aquí es el contrato que
   consume el montaje del sprite —cuántos cuadros tiene cada variante— y que
   la silueta sale con un aspect sano. El resto se ve en la captura del humo. */

test('las tres variantes del duende declaran sus cuadros', () => {
  assert.equal(DUENDE_FRAMES.paso, 4, 'el ciclo de caminar tiene cuatro cuadros');
  assert.equal(DUENDE_FRAMES.descanso, 1, 'el descanso es un solo cuadro');
  assert.equal(DUENDE_FRAMES.carga, 4, 'cargando se camina con el mismo ciclo');
});

test('el aspect del duende es finito y de pie (más alto que ancho)', () => {
  const aspect = duendeAspect();
  assert.ok(Number.isFinite(aspect), 'aspect finito');
  assert.ok(aspect > 0 && aspect < 1, `0 < aspect < 1, es ${aspect}`);
});