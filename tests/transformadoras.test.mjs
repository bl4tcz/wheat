import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { createMachines } from '../src/game/machines.js';
import { ROOT, stripComments } from './helpers/project.mjs';

/* Molino y panadería sobre cintas: comen por un lado, empujan por el otro.
   Las reglas que se defienden: conversión uno a uno, nada se consume si no se
   puede retener, y el atasco para la máquina sin perder nada. */


function fakeFarm(size = 9) {
  const tiles = [];
  for (let i = 0; i < size; i++) for (let j = 0; j < size; j++) tiles.push({ i, j, state: 'untreated', grow: 0 });
  return { tiles, tileAt: (i, j) => tiles.find((t) => t.i === i && t.j === j), setState(t, s) { t.state = s; } };
}

/* Un molino en (5,5) que come del sur (5,6) y empuja al norte (5,4). */
function millConLinea() {
  const machines = createMachines({ farm: fakeFarm() });
  machines.list.push({ type: 'mill', i: 5, j: 5, working: false, out: [0, -1], in: [0, 1], dentro: 0, fuera: 0, estado: 'sinMaterial' });
  machines.cinta.addBelt(5, 6, 'norte');   // entrada
  machines.cinta.addBelt(5, 4, 'norte');   // salida
  return machines;
}

test('el molino convierte uno a uno: trigo que entra, harina que sale', () => {
  const machines = millConLinea();
  machines.cinta.push(5, 6, 'trigo');
  /* El molino muele a 20/min: una harina cada 3s, así que hay que esperar
     unos tics hasta que la primera salga por su puerto. */
  for (let t = 0; t < 5 && !machines.cinta.beltAt(5, 4).item; t++) machines.tick();
  const salida = machines.cinta.beltAt(5, 4);
  assert.equal(salida.item && salida.item.kind, 'harina', 'de un molino sale harina');
  assert.equal(machines.cinta.beltAt(5, 6).item, null, 'el trigo de la entrada se consumió');
  assert.equal(machines.cinta.count(), 1, 'un objeto entró, un objeto existe: nada se duplica');
});

test('lo que el molino no come pasa de largo... no: espera en la cinta', () => {
  const machines = millConLinea();
  machines.cinta.push(5, 6, 'pan');   // un molino no come pan
  for (let t = 0; t < 5; t++) machines.tick();
  assert.equal(machines.cinta.beltAt(5, 6).item.kind, 'pan', 'el pan se queda esperando: atasco legítimo');
  const mill = machines.list[0];
  assert.equal(mill.estado, 'sinMaterial', 'para el molino, ese pan no es material');
});

test('con la salida bloqueada, la máquina se para llena pero no pierde nada', () => {
  const machines = millConLinea();
  const mill = machines.list[0];
  machines.cinta.push(5, 4, 'harina');   // salida bloqueada a mano
  /* La entrada se rellena cada tic: el molino come hasta su capacidad y para. */
  let metidos = 0;
  for (let t = 0; t < 10; t++) {
    if (machines.cinta.push(5, 6, 'trigo')) metidos++;
    machines.tick();
  }
  assert.equal(mill.estado, 'atascada', 'salida bloqueada y trabajo hecho dentro: atascada');
  const dentroTotal = mill.dentro + mill.fuera;
  assert.ok(dentroTotal > 0 && dentroTotal <= 3, 'retiene como mucho su capacidad');
  /* Conservación: lo metido está dentro, en la entrada o aún sin entrar. */
  const enCintas = machines.cinta.count() - 1;   // menos la harina del bloqueo
  assert.equal(metidos, dentroTotal + enCintas, 'ni un trigo se esfumó en la máquina parada');
  /* Al liberar la salida, reanuda sola. */
  machines.cinta.take(5, 4);
  machines.tick();
  assert.equal(machines.cinta.beltAt(5, 4).item.kind, 'harina', 'liberada la salida, vuelve a empujar');
  assert.equal(mill.estado, 'trabaja');
});

test('quitar una máquina con material dentro lo devuelve todo', () => {
  const machines = millConLinea();
  const mill = machines.list[0];
  machines.cinta.push(5, 4, 'harina');   // bloquea la salida para que retenga
  machines.cinta.push(5, 6, 'trigo');
  machines.tick();
  const retenido = mill.dentro + mill.fuera;
  assert.ok(retenido > 0, 'la máquina retiene algo');
  const devuelto = machines.vaciar(mill);
  assert.equal(devuelto.length, retenido, 'vaciar devuelve exactamente lo retenido');
  assert.equal(mill.dentro + mill.fuera, 0);
});

/* El depósito común está muerto: si alguien lo resucita en src/game/, este
   contrato lo caza antes de que el oro vuelva a salir de la nada. */
test('ningún módulo de src/game/ vuelve a usar el depósito global', () => {
  const offenders = [];
  for (const name of readdirSync(join(ROOT, 'src', 'game'))) {
    const code = stripComments(readFileSync(join(ROOT, 'src', 'game', name), 'utf8'));
    if (/\bstock\.(wheat|flour|bread)\b/.test(code)) offenders.push(`src/game/${name}`);
  }
  assert.deepEqual(offenders, [], `módulos que resucitan el depósito:\n  ${offenders.join('\n  ')}`);
});
