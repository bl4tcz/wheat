import test from 'node:test';
import assert from 'node:assert/strict';
import { createBeltEngine } from '../src/game/cintas.js';
import { avisoBoca } from '../src/game/aviso-boca.js';

/* Historias 27 y 28: desde que los tres insumos entran por cualquier boca,
   el único atasco mudo que queda es lo que la máquina no come nunca — y la
   ficha lo delata con nombres. Un insumo esperando jamás dispara aviso:
   entra solo, o su clase está llena. */

/* La pastelería de los contratos, como la monta place(): salida al norte,
   entradas por el sur (5,6), el oeste (4,5) y el este (6,5). */
function pasteleria() {
  const eng = createBeltEngine();
  const rec = { type: 'pasteleria', i: 5, j: 5, out: [0, -1],
    entradas: { pan: [0, 1], leche: [-1, 0], huevo: [1, 0] },
    tiene: { pan: 0, leche: 0, huevo: 0 }, fuera: 0 };
  return { eng, rec };
}

test('un insumo esperando en cualquier boca no dispara aviso', () => {
  const { eng, rec } = pasteleria();
  eng.addBelt(4, 5, 'este');
  eng.push(4, 5, 'huevo');   // huevo por la boca del oeste: entra igual (historia 28)
  assert.equal(avisoBoca(rec, eng.beltAt), null);
});

test('lo que la pastelería no come nunca se delata con nombres', () => {
  const { eng, rec } = pasteleria();
  eng.addBelt(5, 6, 'norte');
  eng.push(5, 6, 'trigo');
  const aviso = avisoBoca(rec, eng.beltAt);
  assert.ok(aviso, 'el trigo ante una boca es una línea a la máquina equivocada');
  assert.match(aviso, /trigo/, 'dice qué espera');
  assert.match(aviso, /pan, leche y huevo/, 'dice qué come de verdad');
});

test('insumo con su clase llena: espera con razón, sin aviso', () => {
  const { eng, rec } = pasteleria();
  rec.tiene = { pan: 3, leche: 3, huevo: 3 };
  eng.addBelt(4, 5, 'este');
  eng.push(4, 5, 'leche');
  assert.equal(avisoBoca(rec, eng.beltAt), null);
});

test('una cinta que pasa de largo junto a la boca no dispara el aviso', () => {
  const { eng, rec } = pasteleria();
  eng.addBelt(4, 5, 'norte');      // cruza el cuadro de la boca sin apuntar aquí
  eng.push(4, 5, 'trigo');
  assert.equal(avisoBoca(rec, eng.beltAt), null);
});

test('una celda boca del motor retiene sin dirección y el aviso también vale', () => {
  const { eng, rec } = pasteleria();
  eng.addBoca(6, 5);               // celda boca del motor (historia 24)
  eng.push(6, 5, 'harina');
  const aviso = avisoBoca(rec, eng.beltAt);
  assert.match(aviso, /harina/);
  assert.match(aviso, /pan, leche y huevo/);
});

test('el corral delata lo que no es trigo ante el comedero', () => {
  const eng = createBeltEngine();
  const rec = { type: 'gallinero', i: 5, j: 5, out: [0, -1],
    entradas: { atras: [0, 1], izquierda: [-1, 0], derecha: [1, 0] }, comedero: 0 };
  eng.addBelt(5, 6, 'norte');
  eng.push(5, 6, 'harina');
  const aviso = avisoBoca(rec, eng.beltAt);
  assert.match(aviso, /harina/);
  assert.match(aviso, /s[oó]lo comen trigo/);
  eng.take(5, 6);
  eng.push(5, 6, 'trigo');
  assert.equal(avisoBoca(rec, eng.beltAt), null, 'el trigo es lo suyo: sin aviso');
});

test('boca vacía o máquina sin bocas: sin aviso', () => {
  const { eng, rec } = pasteleria();
  assert.equal(avisoBoca(rec, eng.beltAt), null, 'sin nada esperando no hay atasco que delatar');
  const molino = { type: 'mill', i: 2, j: 2, in: [0, 1], out: [0, -1] };
  assert.equal(avisoBoca(molino, eng.beltAt), null, 'el molino no declara entradas: no aplica');
});
