import test from 'node:test';
import assert from 'node:assert/strict';
import { createSeguimiento } from '../src/world/cinta-seguimiento.js';
import { createBeltEngine } from '../src/game/cintas.js';

/* Historia 35: los objetos se deslizan a velocidad constante por la cinta, sin
   saltos ni parpadeos. La fluidez es matemática pura (cinta-seguimiento.js) y
   la visibilidad en las bocas sale de que el motor las expone (conItems). */

const TICK = 1.2;

test('un objeto cruza el cuadro a velocidad constante en un tic', () => {
  const seg = createSeguimiento(TICK);
  const item = {};
  seg.avanzar([{ item, kind: 'trigo', x: 0, z: 0 }], 0.1);   // nace centrado en (0,0)
  const mitad = seg.avanzar([{ item, kind: 'trigo', x: 2.2, z: 0 }], TICK / 2);
  assert.ok(Math.abs(mitad[0].x - 1.1) < 1e-9, 'a medio tic va justo a la mitad: velocidad constante');
  const final = seg.avanzar([{ item, kind: 'trigo', x: 2.2, z: 0 }], TICK / 2);
  assert.ok(Math.abs(final[0].x - 2.2) < 1e-9, 'a un tic completo llega al centro del cuadro nuevo');
});

test('un objeto recién nacido aparece centrado, sin viaje fantasma', () => {
  const seg = createSeguimiento(TICK);
  const item = {};
  const d = seg.avanzar([{ item, kind: 'huevo', x: 5, z: -3 }], 0.016);
  assert.deepEqual([d[0].x, d[0].z], [5, -3], 'sin objetivo previo, se dibuja ya en su cuadro');
});

test('un objeto atascado se queda quieto y centrado, sin temblar', () => {
  const seg = createSeguimiento(TICK);
  const item = {};
  seg.avanzar([{ item, kind: 'pan', x: 0, z: 0 }], 0.1);
  let ultimo = null;
  for (let f = 0; f < 20; f++) ultimo = seg.avanzar([{ item, kind: 'pan', x: 0, z: 0 }], 0.05);
  assert.deepEqual([ultimo[0].x, ultimo[0].z], [0, 0], 'sin cambio de cuadro no hay deslizamiento');
});

test('al cambiar de cuadro el tramo arranca desde donde se dibujaba, sin saltar', () => {
  const seg = createSeguimiento(TICK);
  const item = {};
  seg.avanzar([{ item, kind: 'trigo', x: 0, z: 0 }], 0.1);
  const a = seg.avanzar([{ item, kind: 'trigo', x: 2.2, z: 0 }], TICK / 4)[0];   // va por 0,55
  assert.ok(a.x > 0 && a.x < 2.2, 'a mitad de camino aún no llegó');
  /* Nuevo objetivo antes de terminar: no debe teletransportarse al centro. */
  const b = seg.avanzar([{ item, kind: 'trigo', x: 2.2, z: 2.2 }], 0.001)[0];
  assert.ok(Math.abs(b.x - a.x) < 0.01 && Math.abs(b.z - a.z) < 0.01, 'el nuevo tramo parte de la posición actual');
});

test('cada objeto se sigue por su identidad, y los consumidos se olvidan', () => {
  const seg = createSeguimiento(TICK);
  const a = {}; const b = {};
  seg.avanzar([{ item: a, kind: 'trigo', x: 0, z: 0 }, { item: b, kind: 'leche', x: 10, z: 0 }], 0.1);
  const soloB = seg.avanzar([{ item: b, kind: 'leche', x: 10, z: 0 }], 0.1);
  assert.equal(soloB.length, 1, 'el que ya no llega no se dibuja');
  assert.equal(soloB[0].item, b, 'y el que sigue conserva su identidad');
});

test('tic 0 no rompe: el objeto se clava en su objetivo', () => {
  const seg = createSeguimiento(0);
  const item = {};
  const d = seg.avanzar([{ item, kind: 'trigo', x: 3, z: 4 }], 0.016);
  assert.deepEqual([d[0].x, d[0].z], [3, 4]);
});

test('el motor expone los objetos de toda celda, incluidas las bocas', () => {
  const eng = createBeltEngine(19);
  eng.addBelt(5, 5, 'norte');
  eng.addBoca(5, 4);
  eng.push(5, 5, 'trigo');
  eng.push(5, 4, 'harina');
  const celdas = eng.conItems();
  assert.equal(celdas.length, 2, 'las dos celdas con objeto, cinta y boca');
  const enBoca = celdas.find((c) => c.i === 5 && c.j === 4);
  assert.ok(enBoca && enBoca.kind === 'boca' && enBoca.item.kind === 'harina',
    'el objeto en la boca se ve: ya no parpadea al entrar en la máquina');
});
