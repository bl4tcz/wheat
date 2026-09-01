import test from 'node:test';
import assert from 'node:assert/strict';
import { STYLE } from '../src/style/settings.js';
import { createViewAnimator } from '../src/view/animator.js';

/* El animador del viewmodel es determinista (sólo dt y reloj), así que se
   puede afirmar en node con un maniquí: un brazo falso con su posición y su
   rotación. Lo que se asegura aquí es el contrato de la animación — cada
   herramienta golpea distinto, el golpe termina en reposo y al estar quieto
   sólo queda la respiración, sin balanceo de paso. */

const STUB = () => ({
  root: { position: { x: 0.32, y: -0.54, z: -0.86 }, rotation: { x: 0, y: 0, z: 0 } },
  arm: { rotation: { x: 0, y: 0, z: 0 } },
  cur: 'scythe',
});

const close = (a, b, eps) => Math.abs(a - b) < eps;

/* Deja correr la animación en reposo hasta que el brazo se asienta. */
const settle = (anim, steps = 200) => {
  for (let i = 0; i < steps; i++) anim.update(0.016, 0, 0);
};

/* Lleva un golpe hasta su punto medio (t = 0.5), donde el arco es máximo. */
function peakArm(tool) {
  const vm = STUB();
  vm.cur = tool;
  const anim = createViewAnimator(vm);
  anim.swing();
  const half = STYLE.view.swingTime / 2;
  let elapsed = 0;
  while (elapsed < half - 0.0001) { anim.update(0.001, 0, 0); elapsed += 0.001; }
  anim.update(half - elapsed, 0, 0);
  return { x: vm.arm.rotation.x, z: vm.arm.rotation.z };
}

test('el golpe termina con el brazo de vuelta en el reposo de la herramienta', () => {
  const vm = STUB();
  const anim = createViewAnimator(vm);
  anim.swing();
  settle(anim);
  const rest = STYLE.view.rest.scythe;
  assert.ok(close(vm.arm.rotation.x, rest.x, 0.01), `rot.x ${vm.arm.rotation.x} ≠ reposo ${rest.x}`);
  assert.ok(close(vm.arm.rotation.z, rest.z, 0.01), `rot.z ${vm.arm.rotation.z} ≠ reposo ${rest.z}`);
});

test('cada herramienta golpea distinto y en su eje', () => {
  const hoe = peakArm('hoe');
  const scythe = peakArm('scythe');
  const pouch = peakArm('pouch');
  assert.ok(hoe.x > scythe.x, 'la azada corta más hondo que la hoz');
  assert.ok(scythe.z > hoe.z, 'la hoz barre más de lado que la azada');
  assert.ok(scythe.z > 1, 'el barrido de la hoz es amplio, no un gesto corto');
  assert.ok(close(hoe.z, 0, 0.01), 'la azada no barre de lado');
  assert.ok(pouch.x > 0 && pouch.x < hoe.x, 'la bolsa hace un gesto corto, no un hachazo');
  assert.ok(pouch.z > 0, 'la bolsa arroja con una leve vuelta');
});

test('cambiar de herramienta a mitad de golpe no salta: termina y va al reposo nuevo', () => {
  const vm = STUB();
  const anim = createViewAnimator(vm);
  vm.cur = 'hoe';
  anim.swing();
  const half = STYLE.view.swingTime / 2;
  let elapsed = 0;
  while (elapsed < half - 0.0001) { anim.update(0.001, 0, 0); elapsed += 0.001; }
  anim.update(half - elapsed, 0, 0);
  const midX = vm.arm.rotation.x;
  vm.cur = 'scythe';               // cambiar en pleno golpe
  anim.update(0.001, 0, 0);        // un paso más: sigue el arco capturado, sin saltar
  assert.ok(close(vm.arm.rotation.x, midX, 0.01), 'el golpe de la azada sigue su arco');
  assert.ok(close(vm.arm.rotation.z, 0, 0.01), 'y no barre de lado como la hoz');
  settle(anim);
  const rest = STYLE.view.rest.scythe;
  assert.ok(close(vm.arm.rotation.x, rest.x, 0.01), 'termina en el reposo de la herramienta nueva');
});

test('quieto no hay balanceo de paso: sólo respiración, y no mueve la cámara más que eso', () => {
  const vm = STUB();
  const anim = createViewAnimator(vm);
  const a = anim.update(0.016, 1.7, 0);
  const b = anim.update(0.016, 1.7, 0);
  assert.ok(a === b, 'determinista con los mismos dt y reloj');
  const bound = STYLE.view.breathAmount * 0.5;
  assert.ok(Math.abs(a) <= bound + 1e-9, `la cámara quieta no pasa de la respiración: ${a}`);
  assert.ok(Math.abs(b) <= bound + 1e-9, 'igual con la segunda llamada');
});

test('el paso vuelve a incluir el balanceo de cámara', () => {
  const vm = STUB();
  const anim = createViewAnimator(vm);
  const offset = anim.update(0.016, 3.0, 1);
  assert.ok(Math.abs(offset) > 0, 'con paso la cámara se balancea');
  assert.ok(Math.abs(offset) <= STYLE.view.cameraBob + 1e-9, 'sin pasarse del balanceo de paso');
});