import test from 'node:test';
import assert from 'node:assert/strict';
import { CFG } from '../src/config.js';
import * as rates from '../src/game/rates.js';

/* Las tarifas son constantes puras (ya no hay mejoras que las muevan): se
   pueden probar sin arrancar el juego, y son las que deciden si la partida
   se puede terminar o no. Un signo cambiado aquí no rompe nada visible —
   sólo hace el juego imposible o trivial. */

test('cada tarifa vale exactamente lo que dice CFG', () => {
  assert.equal(rates.growTime, CFG.growTime);
  assert.equal(rates.tickLen, CFG.tick);
  assert.equal(rates.playerSpeed, CFG.speed);
  assert.equal(rates.millRate, CFG.millRate);
  assert.equal(rates.bakeRate, CFG.bakeRate);
  assert.equal(rates.harvestYield, 1);
  assert.equal(rates.sweepRadius, 1);
});

test('arar cuesta oro hasta que llega la herramienta del Rey', () => {
  assert.equal(rates.tillCost(false), CFG.treatCost);
  assert.equal(rates.tillCost(true), 0);
  assert.ok(CFG.treatCost > 0, 'si arar fuera gratis desde el principio, no habría decisión que tomar');
});

test('sin la herramienta del Rey sólo se ara la tierra blanda', () => {
  assert.equal(rates.canTill({ hardness: 0 }, false), true);
  assert.equal(rates.canTill({ hardness: 1 }, false), false);
  assert.equal(rates.canTill({ hardness: 1 }, true), true, 'con la herramienta se llega a la tierra dura');
  assert.equal(rates.canTill({ hardness: 3 }, true), true, 'con la herramienta se abre el campo entero');
});

test('vender paga cada producto por su precio, sin añadidos', () => {
  const stock = { wheat: 2, flour: 1, bread: 1 };
  const base = 2 * CFG.price.wheat + CFG.price.flour + CFG.price.bread;
  assert.equal(rates.sellValue(stock), base);
  assert.equal(rates.sellValue({ wheat: 0, flour: 0, bread: 0 }), 0);
});

test('una carga por clases de objeto se cobra por cada precio', () => {
  const carga = { trigo: 2, harina: 1, pan: 1, huevo: 3, leche: 2, tarta: 1 };
  const esperado = 2 * CFG.price.wheat + CFG.price.flour + CFG.price.bread
    + 3 * CFG.price.huevo + 2 * CFG.price.leche + CFG.price.tarta;
  assert.equal(rates.cargaValue(carga), esperado);
  assert.equal(rates.cargaValue({}), 0);
});

test('una carga sólo avanza la cuota del producto pedido', () => {
  const carga = { trigo: 5, pan: 2 };
  assert.equal(rates.avanceCuota(carga, { pide: 'trigo' }), 5);
  assert.equal(rates.avanceCuota(carga, { pide: 'pan' }), 2);
  assert.equal(rates.avanceCuota(carga, { pide: 'harina' }), 0);
  assert.equal(rates.avanceCuota(carga, null), 0);
});

/* El pan tiene que compensar el rodeo de molino + panadería, o nadie los
   compraría nunca. */
test('la cadena de producción sube de valor en cada paso', () => {
  assert.ok(CFG.price.flour > CFG.price.wheat, 'la harina vale más que el trigo');
  assert.ok(CFG.price.bread > CFG.price.flour, 'el pan vale más que la harina');
});