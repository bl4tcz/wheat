import test from 'node:test';
import assert from 'node:assert/strict';
import { createBeltEngine, conexionesDe } from '../src/game/cintas.js';
import { STYLE } from '../src/style/settings.js';

/* Historia 13: las cintas unidas se funden en un solo camino. La unión se
   decide aquí, en puro (conexionesDe); el dibujo sólo la obedece. Si estas
   reglas mienten, el jugador ve cintas sueltas donde el motor sí traspasa
   objetos — el mismo mal que motivó la historia. */

test('línea recta: cada pieza sabe si la siguen por delante y por detrás', () => {
  const eng = createBeltEngine(19);
  for (let i = 4; i <= 6; i++) eng.addBelt(i, 5, 'este');
  const primera = conexionesDe(eng.beltAt, 4, 5);
  const medio = conexionesDe(eng.beltAt, 5, 5);
  const ultima = conexionesDe(eng.beltAt, 6, 5);
  assert.deepEqual([primera.atras, primera.frente], [false, true], 'la primera sólo se une al frente');
  assert.deepEqual([medio.atras, medio.frente], [true, true], 'la del medio se une por los dos extremos');
  assert.deepEqual([ultima.atras, ultima.frente], [true, false], 'la última sólo se une por detrás');
  for (const c of [primera, medio, ultima]) {
    assert.deepEqual([c.izquierda, c.derecha, c.curva], [false, false, false], 'en línea recta no hay costados ni curva');
  }
});

test('curva: entrar por un costado sin nadie detrás dibuja el codo', () => {
  const eng = createBeltEngine(19);
  eng.addBelt(5, 5, 'este');   // empuja hacia (6,5)…
  eng.addBelt(6, 5, 'sur');    // …que mira al sur: recibe por su costado
  const codo = conexionesDe(eng.beltAt, 6, 5);
  assert.equal(codo.curva, true, 'sin atrás y con un solo costado, la pieza es codo');
  assert.equal(codo.derecha, true, 'mirando al sur, el oeste es su derecha');
  assert.equal(conexionesDe(eng.beltAt, 5, 5).frente, true, 'quien empuja se une por su frente');
});

test('cintas en paralelo no se unen: es el caso de la captura', () => {
  const eng = createBeltEngine(19);
  eng.addBelt(5, 5, 'norte');
  eng.addBelt(6, 5, 'norte');   // costado con costado, misma marcha
  const c = conexionesDe(eng.beltAt, 5, 5);
  assert.deepEqual([c.frente, c.atras, c.izquierda, c.derecha, c.curva],
    [false, false, false, false, false], 'nadie empuja hacia la otra: siguen sueltas');
});

test('dos de frente sí se unen: el motor traspasa objetos entre ellas', () => {
  const eng = createBeltEngine(19);
  eng.addBelt(5, 5, 'este');
  eng.addBelt(6, 5, 'oeste');
  assert.equal(conexionesDe(eng.beltAt, 5, 5).frente, true, 'el dibujo no miente sobre el estado');
});

test('el repartidor une por sus dos lados y por delante a las cintas que alimenta', () => {
  const eng = createBeltEngine(19);
  eng.addBelt(5, 5, 'norte', 'repartidor');   // saca por oeste (4,5), este (6,5) y norte (5,4)
  eng.addBelt(6, 5, 'este');
  eng.addBelt(4, 5, 'oeste');
  eng.addBelt(5, 4, 'norte');
  assert.equal(conexionesDe(eng.beltAt, 6, 5).atras, true, 'la cinta del este recibe del repartidor');
  assert.equal(conexionesDe(eng.beltAt, 4, 5).atras, true, 'la del oeste también');
  assert.equal(conexionesDe(eng.beltAt, 5, 4).atras, true, 'la del norte también');
  assert.equal(conexionesDe(eng.beltAt, 6, 5).curva, false, 'recibe por atrás: sigue recta');
});

test('una cinta suelta no tiene uniones, y un cuadro vacío no tiene conexiones', () => {
  const eng = createBeltEngine(19);
  eng.addBelt(5, 5, 'norte');
  const c = conexionesDe(eng.beltAt, 5, 5);
  assert.deepEqual([c.frente, c.atras, c.izquierda, c.derecha, c.curva],
    [false, false, false, false, false]);
  assert.equal(conexionesDe(eng.beltAt, 9, 9), null);
});

/* --- el contrato del dibujo: la malla obedece a las uniones --- */

test('el dibujo funde las costuras unidas y traza el camino de las flechas', async () => {
  /* La malla real necesita canvas (texturas); aquí se prueba refrescarCinta
     con una malla de mentira que tiene las mismas piezas apagables. */
  const { refrescarCinta } = await import('../src/world/cinta-mesh.js');
  const pieza = () => ({ visible: true });
  const flecha = () => ({ position: { set() {} }, rotation: { y: 0 } });
  const mesh = { userData: { piezas: {
    baseLarga: pieza(), baseFrente: pieza(), baseIzq: pieza(), baseDer: pieza(),
    bandaLarga: pieza(), bandaFrente: pieza(), bandaIzq: pieza(), bandaDer: pieza(),
    rodilloAtras: pieza(), rodilloFrente: pieza(),
    flechas: Array.from({ length: STYLE.cinta.flechas }, flecha),
  } } };
  const p = mesh.userData.piezas;
  refrescarCinta(mesh, null);
  assert.deepEqual([p.rodilloAtras.visible, p.rodilloFrente.visible], [true, true], 'suelta: rodillos en los dos extremos');
  refrescarCinta(mesh, { frente: true, atras: true, izquierda: false, derecha: false, curva: false });
  assert.deepEqual([p.rodilloAtras.visible, p.rodilloFrente.visible], [false, false], 'unida: la costura queda limpia');
  assert.equal(mesh.userData.camino.length, 1, 'recta: un solo tramo');
  refrescarCinta(mesh, { frente: true, atras: false, izquierda: true, derecha: false, curva: true });
  assert.equal(p.bandaLarga.visible, false, 'en codo la banda recta se apaga');
  assert.deepEqual([p.bandaIzq.visible, p.bandaFrente.visible], [true, true], 'el codo entra por el costado y sale al frente');
  /* La mitad trasera del codo desaparece entera: sin tarima suelta ni
     rodillo colgando detrás (historia 14, ajuste de estilo). */
  assert.equal(p.baseLarga.visible, false, 'en codo la tarima recta se apaga');
  assert.equal(p.baseFrente.visible, true, 'la tarima del codo cubre centro y frente');
  assert.equal(p.rodilloAtras.visible, false, 'el codo no deja rodillo colgando detrás');
  assert.equal(mesh.userData.camino.length, 2, 'codo: dos tramos para las flechas');
  const [entrada, salida] = mesh.userData.camino;
  assert.equal(entrada.rot, -Math.PI / 2, 'el tramo de entrada viaja del costado izquierdo al centro');
  assert.equal(salida.rot, 0, 'el tramo de salida viaja del centro al frente');
});
