import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CFG } from '../src/config.js';
import { criar, estadoVivo, VIVOS, PRODUCTO } from '../src/game/vivos.js';
import { producir } from '../src/game/produccion.js';
import { createBeltEngine } from '../src/game/cintas.js';
import { cargaValue } from '../src/game/rates.js';

/* Gallinero y establo: trigo entra, producto sale, a ritmo de reloj. La regla
   de oro es doble: conservación (nada gratis, nada perdido) y calma (ninguna
   mejora los acelera — la escala se construye, no se compra). */

const gallinero = () => ({ type: 'gallinero', comedero: 0, nido: 0, ciclo: 0 });

test('un trigo, un huevo: la conversión es exacta y tarda su tiempo', () => {
  const rec = gallinero();
  rec.comedero = 3;
  let nacidos = 0;
  const tiempo = CFG.vivo.gallinero.tiempo;
  for (let s = 0; s < tiempo * 3 + 2; s++) if (criar(rec, 1)) nacidos++;
  assert.equal(nacidos, 3, 'tres trigos dieron exactamente tres huevos');
  assert.equal(rec.comedero, 0, 'el comedero quedó vacío: nada gratis');
  assert.equal(rec.nido, 3, 'los tres huevos esperan en el nido');
  assert.equal(criar(rec, tiempo * 2), false, 'sin trigo no nace nada, pase el tiempo que pase');
});

test('sin trigo no producen, y el estado lo dice mirando', () => {
  const rec = gallinero();
  assert.equal(estadoVivo(rec), 'sinMaterial');
  rec.comedero = 1;
  assert.equal(estadoVivo(rec), 'trabaja');
});

test('con el nido lleno dejan de poner aunque tengan trigo', () => {
  const rec = gallinero();
  rec.comedero = 5;
  rec.nido = CFG.nido;
  assert.equal(criar(rec, CFG.vivo.gallinero.tiempo * 2), false, 'bloqueo visible: nido lleno');
  assert.equal(rec.comedero, 5, 'no come lo que no puede convertir');
  assert.equal(estadoVivo(rec), 'atascada');
  rec.nido--;   // el jugador recoge un huevo
  let nacido = false;
  for (let s = 0; s < CFG.vivo.gallinero.tiempo + 1; s++) if (criar(rec, 1)) nacido = true;
  assert.ok(nacido, 'con hueco en el nido, retoma sola');
});

test('el establo cría al mismo paso que el gallinero: 2 por minuto', () => {
  const rec = { type: 'establo', comedero: 1, nido: 0, ciclo: 0 };
  assert.equal(CFG.vivo.establo.tiempo, CFG.vivo.gallinero.tiempo,
    'los dos corrales van a 2 por minuto; ninguno acelera al otro');
  for (let s = 0; s < CFG.vivo.establo.tiempo - 1; s++) assert.equal(criar(rec, 1), false);
  assert.equal(criar(rec, 1), true, 'al cumplir su tiempo, da la leche');
});

test('ninguna mejora de vapor toca a los vivos', () => {
  const src = readFileSync(new URL('../src/game/vivos.js', import.meta.url), 'utf8');
  for (const prohibido of ['steam', 'tickLen', 'millRate', 'bakeRate', 'up.']) {
    assert.ok(!src.includes(prohibido), `vivos.js no puede usar ${prohibido}: los animales van a ritmo de reloj, sin mejoras`);
  }
});

test('huevo y leche valen más que el trigo y menos que el pan', () => {
  assert.ok(CFG.price.huevo > CFG.price.wheat, 'criar tiene que rentar más que vender trigo crudo');
  assert.ok(CFG.price.leche > CFG.price.wheat);
  assert.ok(CFG.price.huevo < CFG.price.bread, 'sin invalidar el pan');
  assert.ok(CFG.price.leche < CFG.price.bread);
  assert.equal(cargaValue({ huevo: 2, leche: 1 }), 2 * CFG.price.huevo + CFG.price.leche,
    'la carreta cobra huevos y leche a su precio');
});

/* --- historia 09: los corrales conectados por cinta --- */

/* Un gallinero en (5,5) mirando al norte: trigo por sus tres lados libres
   (sur, oeste y este — historia 15), huevos por el norte (5,4). */
function gallineroConCintas() {
  const eng = createBeltEngine(19);
  eng.addBelt(5, 6, 'norte');
  eng.addBelt(5, 4, 'norte');
  const rec = { type: 'gallinero', i: 5, j: 5, working: false, out: [0, -1],
    entradas: { atras: [0, 1], izquierda: [-1, 0], derecha: [1, 0] }, comedero: 0, nido: 0, ciclo: 0 };
  return { eng, rec };
}

test('la cinta de entrada rellena el comedero, y lleno se atasca', () => {
  const { eng, rec } = gallineroConCintas();
  let metidos = 0;
  for (let t = 0; t < CFG.comedero + 5; t++) {
    if (eng.push(5, 6, 'trigo')) metidos++;
    producir([rec], eng);
  }
  assert.equal(rec.comedero, CFG.comedero, 'el comedero se llenó justo hasta su tope');
  assert.equal(eng.beltAt(5, 6).item.kind, 'trigo', 'lleno el comedero, la cinta espera: atasco visible');
  assert.equal(metidos, rec.comedero + eng.count(), 'ni un trigo se perdió por el camino');
});

test('el trigo entra por los tres lados: atrás y los dos costados', () => {
  const { eng, rec } = gallineroConCintas();
  eng.addBelt(4, 5, 'este');    // costado oeste
  eng.addBelt(6, 5, 'oeste');   // costado este
  eng.push(5, 6, 'trigo');
  eng.push(4, 5, 'trigo');
  eng.push(6, 5, 'trigo');
  producir([rec], eng);
  assert.equal(rec.comedero, 3, 'las tres bocas comen en el mismo tic, una unidad cada una');
  assert.equal(eng.count(), 0, 'ni un trigo quedó en las cintas');
});

test('lo que no es trigo se queda esperando ante el comedero', () => {
  const { eng, rec } = gallineroConCintas();
  eng.push(5, 6, 'pan');
  for (let t = 0; t < 4; t++) producir([rec], eng);
  assert.equal(eng.beltAt(5, 6).item.kind, 'pan', 'las gallinas no comen pan');
  assert.equal(rec.comedero, 0);
});

test('la salida empuja los huevos y el puerto jamás inventa productos', () => {
  const { eng, rec } = gallineroConCintas();
  rec.nido = 3;
  let salidos = 0;
  for (let t = 0; t < 8; t++) {
    producir([rec], eng);
    if (eng.take(5, 4)) salidos++;
  }
  assert.equal(salidos, 3, 'salieron exactamente los tres del nido');
  assert.equal(rec.nido, 0);
  producir([rec], eng);
  assert.equal(eng.count(), 0, 'el puerto sólo mueve: producir vive en criar()');
});

test('el ritmo conectado es el mismo que a mano: la cinta no acelera gallinas', () => {
  const producidos = (conCintas) => {
    const { eng, rec } = gallineroConCintas();
    let nacidos = 0;
    for (let s = 0; s < CFG.vivo.gallinero.tiempo * 4; s++) {
      if (conCintas) { eng.push(5, 6, 'trigo'); producir([rec], eng); eng.take(5, 4); }
      else { if (rec.comedero < CFG.comedero) rec.comedero++; if (rec.nido > 0) rec.nido--; }
      if (criar(rec, 1)) nacidos++;
    }
    return nacidos;
  };
  assert.equal(producidos(true), producidos(false), 'mismos segundos, mismos huevos, con o sin cinta');
});

test('cada vivo tiene su producto y su ritmo declarados', () => {
  for (const type of VIVOS) {
    assert.ok(PRODUCTO[type], `PRODUCTO.${type} falta`);
    assert.ok(CFG.vivo[type] && CFG.vivo[type].tiempo > 0, `CFG.vivo.${type} falta`);
    assert.ok(CFG.mach[type] > 0, `CFG.mach.${type} falta: comprarlo daría NaN`);
  }
});
