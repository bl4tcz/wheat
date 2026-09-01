import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createBeltEngine } from '../src/game/cintas.js';
import { CFG } from '../src/config.js';
import { machDef, MACHINE_INFO } from '../src/game/definitions.js';

/* El motor de cintas es la base de todo el rework de producción: si aquí un
   objeto se duplica o se pierde, ninguna historia posterior es de fiar. Estos
   contratos definen el comportamiento ANTES que el dibujo: lo que se ve en
   pantalla es una consecuencia de esto, nunca al revés. */

test('un objeto avanza un cuadro por tic en las 4 orientaciones', () => {
  const casos = [
    ['este', 5, 5, 6, 5],
    ['oeste', 5, 5, 4, 5],
    ['sur', 5, 5, 5, 6],
    ['norte', 5, 5, 5, 4],
  ];
  for (const [dir, i, j, di, dj] of casos) {
    const eng = createBeltEngine(19);
    eng.addBelt(i, j, dir);
    eng.addBelt(di, dj, dir);
    assert.equal(eng.push(i, j, 'trigo'), true);
    eng.tick();
    assert.equal(eng.beltAt(i, j).item, null, `hacia el ${dir}, el origen queda libre`);
    assert.equal(eng.beltAt(di, dj).item.kind, 'trigo', `hacia el ${dir}, el objeto llegó al destino`);
  }
});

test('el objeto gira al encadenar cintas de distinta orientación', () => {
  const eng = createBeltEngine(19);
  eng.addBelt(2, 5, 'este');
  eng.addBelt(3, 5, 'este');
  eng.addBelt(4, 5, 'sur');   // codo: al llegar aquí, el objeto baja
  eng.addBelt(4, 6, 'sur');
  eng.push(2, 5, 'trigo');
  eng.tick(); eng.tick(); eng.tick();
  assert.equal(eng.beltAt(4, 6).item.kind, 'trigo', 'tras el codo, el objeto viaja hacia el sur');
});

test('empujar sobre un cuadro ocupado o sin cinta se rechaza', () => {
  const eng = createBeltEngine(19);
  eng.addBelt(5, 5, 'este');
  assert.equal(eng.push(5, 5, 'trigo'), true);
  assert.equal(eng.push(5, 5, 'trigo'), false, 'cada cuadro lleva como mucho un objeto');
  assert.equal(eng.push(9, 9, 'trigo'), false, 'sin cinta no hay dónde empujar');
  assert.equal(eng.count(), 1);
});

test('bordes: una cinta sin destino válido retiene su objeto', () => {
  const eng = createBeltEngine(19);
  eng.addBelt(18, 5, 'este');   // apunta fuera de la rejilla
  eng.addBelt(5, 5, 'este');    // apunta a un cuadro sin cinta
  eng.push(18, 5, 'trigo');
  eng.push(5, 5, 'harina');
  for (let t = 0; t < 5; t++) eng.tick();
  assert.equal(eng.beltAt(18, 5).item.kind, 'trigo', 'no se cae del mundo');
  assert.equal(eng.beltAt(5, 5).item.kind, 'harina', 'no se tira al suelo');
  assert.equal(eng.count(), 2);
});

test('bloqueo: la cola se para detrás del frente y avanza en orden al liberarlo', () => {
  const eng = createBeltEngine(19);
  for (let i = 0; i < 5; i++) eng.addBelt(i, 3, 'este');
  for (let i = 0; i < 5; i++) eng.push(i, 3, `n${i}`);
  eng.tick();
  for (let i = 0; i < 5; i++) {
    assert.equal(eng.beltAt(i, 3).item.kind, `n${i}`, 'con la fila llena y el frente sin salida, nadie se mueve');
  }
  assert.equal(eng.take(4, 3).kind, 'n4', 'se retira el objeto del frente');
  eng.tick();
  assert.equal(eng.beltAt(0, 3).item, null, 'la fila entera corre un cuadro');
  for (let i = 0; i < 4; i++) {
    assert.equal(eng.beltAt(i + 1, 3).item.kind, `n${i}`, 'cada objeto avanza exactamente uno, sin adelantar');
  }
});

test('contención: dos cintas al mismo destino, sólo entra un objeto por tic', () => {
  const eng = createBeltEngine(19);
  eng.addBelt(4, 5, 'este');   // ambas apuntan a (5,5)
  eng.addBelt(5, 4, 'sur');
  eng.addBelt(5, 5, 'este');
  eng.addBelt(6, 5, 'este');
  eng.push(4, 5, 'a');
  eng.push(5, 4, 'b');
  eng.tick();
  const enDestino = [eng.beltAt(4, 5).item, eng.beltAt(5, 4).item].filter((x) => x === null).length;
  assert.equal(enDestino, 1, 'exactamente uno de los dos entró; el otro espera');
  assert.equal(eng.count(), 2);
});

test('anillo cerrado completamente lleno: nada avanza y nada se corrompe', () => {
  const eng = createBeltEngine(19);
  const anillo = [[3, 3, 'este'], [4, 3, 'sur'], [4, 4, 'oeste'], [3, 4, 'norte']];
  for (const [i, j, dir] of anillo) eng.addBelt(i, j, dir);
  for (const [i, j] of anillo) eng.push(i, j, `${i},${j}`);
  for (let t = 0; t < 10; t++) eng.tick();
  for (const [i, j] of anillo) {
    assert.equal(eng.beltAt(i, j).item.kind, `${i},${j}`, 'sin hueco no hay movimiento posible');
  }
  assert.equal(eng.count(), 4);
});

test('conservación: lo que hay es lo empujado menos lo retirado, siempre', () => {
  const eng = createBeltEngine(19);
  for (let i = 0; i < 10; i++) eng.addBelt(i, 7, 'este');
  let dentro = 0;
  for (let t = 0; t < 40; t++) {
    if (eng.push(0, 7, 'trigo')) dentro++;
    if (t % 3 === 0 && eng.take(9, 7)) dentro--;
    eng.tick();
    assert.equal(eng.count(), dentro, `en el tic ${t} no se duplicó ni desapareció nada`);
  }
});

test('quitar una cinta devuelve el objeto que tenía encima', () => {
  const eng = createBeltEngine(19);
  eng.addBelt(5, 5, 'este');
  eng.push(5, 5, 'trigo');
  assert.equal(eng.removeBelt(5, 5).kind, 'trigo', 'el objeto vuelve a quien quita la cinta');
  assert.equal(eng.beltAt(5, 5), null);
  assert.equal(eng.count(), 0);
  const vacia = createBeltEngine(19);
  vacia.addBelt(2, 2, 'norte');
  assert.equal(vacia.removeBelt(2, 2), null, 'sin objeto encima, no devuelve nada');
});

test('determinismo: misma secuencia de operaciones, mismo estado final', () => {
  const construir = () => {
    const eng = createBeltEngine(19);
    for (let i = 0; i < 8; i++) eng.addBelt(i, 2, 'este');
    for (let j = 2; j < 8; j++) eng.addBelt(8, j, 'sur');
    for (let t = 0; t < 30; t++) {
      if (t % 2 === 0) eng.push(0, 2, `t${t}`);
      if (t % 5 === 0) eng.take(8, 7);
      eng.tick();
    }
    return JSON.stringify(eng.list());
  };
  assert.equal(construir(), construir(), 'dos partidas idénticas terminan idénticas');
});

test('la cinta está en el taller, con precio en CFG y ficha en español llano', () => {
  const ficha = machDef.find((m) => m.type === 'cinta');
  assert.ok(ficha, 'la cinta tiene que ofrecerse en el taller');
  assert.notEqual(ficha.enTienda, false, 'la cinta no puede nacer retirada de la tienda');
  assert.ok(Number.isFinite(CFG.mach.cinta) && CFG.mach.cinta > 0, 'sin precio en CFG, comprarla da NaN');
  /* El jugador no es técnico: en la interfaz no entran palabras de fábrica ni
     de otro idioma. Se vigilan las fichas de la cinta, no el código. */
  const textos = [ficha.n, ficha.d, ficha.place, ficha.hint, MACHINE_INFO.cinta.n, MACHINE_INFO.cinta.d].join(' ').toLowerCase();
  for (const rara of ['belt', 'conveyor', 'splitter', 'buffer', 'item', 'tile', 'siega', 'trilladora']) {
    assert.ok(!textos.includes(rara), `"${rara}" es palabra rara: no va en una ficha de cara al jugador`);
  }
});

/* --- el trazo en cadena: la cinta se orienta sola al colocarla --- */

test('el trazo sigue a la mira: desde la última cinta hacia el cuadro mirado', async () => {
  const { sugerirRot } = await import('../src/game/colocar.js');
  const { dirFromRot } = await import('../src/game/cintas.js');
  const eng = createBeltEngine(19);
  assert.equal(dirFromRot(sugerirRot(eng, { i: 6, j: 5 }, { i: 5, j: 5 })), 'este', 'mirar a la derecha traza al este');
  assert.equal(dirFromRot(sugerirRot(eng, { i: 5, j: 4 }, { i: 5, j: 5 })), 'norte', 'mirar arriba traza al norte');
  assert.equal(sugerirRot(eng, { i: 9, j: 9 }, { i: 5, j: 5 }), null, 'lejos de la última no hay trazo que seguir');
});

test('sin cadena, la cinta continúa a la vecina que empuja hacia su cuadro', async () => {
  const { sugerirRot } = await import('../src/game/colocar.js');
  const { dirFromRot } = await import('../src/game/cintas.js');
  const eng = createBeltEngine(19);
  eng.addBelt(5, 6, 'norte');   // empuja hacia (5,5)
  assert.equal(dirFromRot(sugerirRot(eng, { i: 5, j: 5 }, null)), 'norte', 'continúa la marcha de la vecina');
  assert.equal(sugerirRot(eng, { i: 9, j: 9 }, null), null, 'sin vecinas ni cadena, manda la rueda');
});

test('el motor es puro: sin three, sin DOM, sin reloj, sin Math.random', () => {
  const src = readFileSync(new URL('../src/game/cintas.js', import.meta.url), 'utf8');
  for (const prohibido of ['three', 'window', 'document', 'Math.random', 'Date.now', 'performance']) {
    assert.ok(!src.includes(prohibido), `el motor no puede usar ${prohibido}: debe correr en Node pelado y ser determinista`);
  }
});
