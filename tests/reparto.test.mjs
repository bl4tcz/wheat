import test from 'node:test';
import assert from 'node:assert/strict';
import { createBeltEngine } from '../src/game/cintas.js';

/* El repartidor y la unión de líneas: el ancho de banda de la granja. Sus
   reglas son de reloj, no de suerte: misma secuencia de llegadas, mismo
   reparto exacto. El embudo se retiró en la historia 17 — juntar dos líneas
   es empujar de costado a una cinta normal, y aquí se contrata. */

/* Un repartidor en (5,5) mirando al norte: come del sur, saca por este, oeste
   y por delante (norte). */
function repartidorConLineas() {
  const eng = createBeltEngine(19);
  eng.addBelt(5, 6, 'norte');
  eng.addBelt(5, 5, 'norte', 'repartidor');
  eng.addBelt(4, 5, 'oeste');
  eng.addBelt(6, 5, 'este');
  eng.addBelt(5, 4, 'norte');
  return eng;
}

test('el repartidor alterna sus tres salidas, una y una', () => {
  const eng = repartidorConLineas();
  const salidas = [];
  for (let t = 0; t < 12; t++) {
    eng.push(5, 6, 'trigo');
    eng.tick();
    for (const [i, j, lado] of [[4, 5, 'oeste'], [6, 5, 'este'], [5, 4, 'norte']]) {
      if (eng.take(i, j)) salidas.push(lado);
    }
  }
  assert.ok(salidas.length >= 9, 'el reparto fluye');
  for (let k = 1; k < salidas.length; k++) {
    assert.notEqual(salidas[k], salidas[k - 1], `reparte una y una, sin favoritos (${salidas.join(', ')})`);
  }
});

test('con dos salidas bloqueadas, todo sale por la libre; con las tres, retiene', () => {
  const eng = repartidorConLineas();
  eng.push(4, 5, 'trigo');   // el lado oeste, taponado a mano
  eng.push(6, 5, 'trigo');   // el lado este, también taponado
  let porDelante = 0;
  for (let t = 0; t < 6; t++) {
    eng.push(5, 6, 'trigo');
    eng.tick();
    if (eng.take(5, 4)) porDelante++;
  }
  assert.ok(porDelante >= 5, 'la alternancia no para la línea: todo va por la salida libre');
  eng.push(5, 4, 'trigo');   // ahora también el frente
  eng.tick(); eng.tick();
  const retenido = eng.beltAt(5, 5).item;
  assert.ok(retenido, 'con las tres salidas tapadas, retiene y el atasco se ve');
  eng.take(5, 4);
  eng.tick();
  assert.equal(eng.beltAt(5, 5).item, null, 'liberada una salida, retoma el reparto');
});

/* Dos líneas que se juntan en una cinta normal (5,5) que mira al norte:
   una empuja de frente desde el sur y otra de costado desde el oeste. */
function lineasJuntas() {
  const eng = createBeltEngine(19);
  eng.addBelt(5, 6, 'norte');
  eng.addBelt(4, 5, 'este');
  eng.addBelt(5, 5, 'norte');
  eng.addBelt(5, 4, 'norte');
  return eng;
}

test('dos líneas se juntan sobre una cinta normal, con conservación exacta', () => {
  const eng = lineasJuntas();
  let metidos = 0;
  let salidos = 0;
  for (let t = 0; t < 20; t++) {
    if (eng.push(5, 6, 'frente')) metidos++;
    if (eng.push(4, 5, 'costado')) metidos++;
    eng.tick();
    if (eng.take(5, 4)) salidos++;
    assert.equal(eng.count(), metidos - salidos, `tic ${t}: nada se duplica ni desaparece al juntar`);
  }
  assert.ok(salidos >= 10, 'la unión fluye: sale al menos una unidad por tic');
});

test('al juntar, entra exactamente uno por tic en el cuadro compartido', () => {
  const eng = lineasJuntas();
  eng.push(5, 6, 'frente');
  eng.push(4, 5, 'costado');
  eng.tick();
  const esperando = [eng.beltAt(5, 6).item, eng.beltAt(4, 5).item].filter(Boolean).length;
  assert.equal(esperando, 1, 'uno entró y el otro espera su turno: el cruce nunca traga dos');
});

test('determinismo: el reparto compuesto sale idéntico en dos partidas', () => {
  const partida = () => {
    const eng = repartidorConLineas();
    eng.addBelt(4, 4, 'norte'); eng.addBelt(6, 4, 'norte'); eng.addBelt(5, 3, 'norte');
    for (let t = 0; t < 25; t++) {
      if (t % 2 === 0) eng.push(5, 6, `t${t}`);
      if (t % 7 === 0) eng.take(4, 4);
      if (t % 5 === 0) eng.take(6, 4);
      if (t % 3 === 0) eng.take(5, 3);
      eng.tick();
    }
    return JSON.stringify(eng.list());
  };
  assert.equal(partida(), partida());
});
