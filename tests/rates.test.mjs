import test from 'node:test';
import assert from 'node:assert/strict';
import { CFG } from '../src/config.js';
import * as rates from '../src/game/rates.js';

/* Las tarifas son funciones puras: se pueden probar sin arrancar el juego, y
   son las que deciden si la partida se puede terminar o no. Un signo cambiado
   aquí no rompe nada visible — sólo hace el juego imposible o trivial. */

const noUpgrades = { scythe: 0, sweep: 0, abono: 0, boots: 0, cart: 0, millgear: 0, oven: 0, steam: 0, tool: 0 };
const withUpgrade = (key, level = 1) => ({ ...noUpgrades, [key]: level });

test('sin mejoras, cada tarifa vale exactamente lo que dice CFG', () => {
  assert.equal(rates.growTime(noUpgrades), CFG.growTime);
  assert.equal(rates.tickLen(noUpgrades), CFG.tick);
  assert.equal(rates.playerSpeed(noUpgrades), CFG.speed);
  assert.equal(rates.millRate(noUpgrades), CFG.millRate);
  assert.equal(rates.bakeRate(noUpgrades), CFG.bakeRate);
  assert.equal(rates.harvestYield(noUpgrades), 1);
  assert.equal(rates.sweepRadius(noUpgrades), 1);
});

/* Cada mejora tiene que notarse, y en la dirección que promete su texto. */
test('las mejoras empujan cada tarifa en la dirección correcta', () => {
  assert.ok(rates.growTime(withUpgrade('abono')) < CFG.growTime, 'el abono hace crecer más rápido');
  assert.ok(rates.tickLen(withUpgrade('steam')) < CFG.tick, 'más vapor acelera las máquinas');
  assert.ok(rates.playerSpeed(withUpgrade('boots')) > CFG.speed, 'las botas hacen andar más rápido');
  assert.ok(rates.millRate(withUpgrade('millgear')) > CFG.millRate, 'el molino reforzado muele más');
  assert.ok(rates.bakeRate(withUpgrade('oven')) > CFG.bakeRate, 'el horno grande hornea más');
  assert.ok(rates.harvestYield(withUpgrade('scythe')) > 1, 'la cuchilla da más trigo');
  assert.ok(rates.sweepRadius(withUpgrade('sweep')) > 1, 'el brazo largo alcanza más cuadros');
});

test('ninguna tarifa se va a cero, a infinito ni a NaN', () => {
  const maxed = { scythe: 9, sweep: 2, abono: 9, boots: 3, cart: 9, millgear: 9, oven: 9, steam: 9, tool: 2 };
  for (const [name, value] of Object.entries({
    growTime: rates.growTime(maxed), tickLen: rates.tickLen(maxed), playerSpeed: rates.playerSpeed(maxed),
    millRate: rates.millRate(maxed), bakeRate: rates.bakeRate(maxed), sweepRadius: rates.sweepRadius(maxed),
  })) {
    assert.ok(Number.isFinite(value) && value > 0, `${name} da ${value} con todas las mejoras al máximo`);
  }
});

test('arar cuesta oro hasta que llega la herramienta del Rey', () => {
  assert.equal(rates.tillCost(false), CFG.treatCost);
  assert.equal(rates.tillCost(true), 0);
  assert.ok(CFG.treatCost > 0, 'si arar fuera gratis desde el principio, no habría decisión que tomar');
});

test('sin la herramienta del Rey sólo se ara la tierra blanda', () => {
  assert.equal(rates.canTill({ hardness: 0 }, noUpgrades, false), true);
  assert.equal(rates.canTill({ hardness: 1 }, noUpgrades, false), false);
  assert.equal(rates.canTill({ hardness: 1 }, noUpgrades, true), true, 'con la herramienta se llega a la tierra dura');
  assert.equal(rates.canTill({ hardness: 3 }, noUpgrades, true), false, 'la más pedregosa necesita reforzarla');
  assert.equal(rates.canTill({ hardness: 3 }, withUpgrade('tool', 2), true), true);
});

test('vender paga cada producto por su precio y la carreta añade encima', () => {
  const stock = { wheat: 2, flour: 1, bread: 1 };
  const base = 2 * CFG.price.wheat + CFG.price.flour + CFG.price.bread;
  assert.equal(rates.sellValue(stock, noUpgrades), base);
  assert.ok(rates.sellValue(stock, withUpgrade('cart')) > base, 'las carretas grandes dan más oro');
  assert.equal(rates.sellValue({ wheat: 0, flour: 0, bread: 0 }, noUpgrades), 0);
});

/* El pan tiene que compensar el rodeo de molino + panadería, o nadie los
   compraría nunca. */
test('la cadena de producción sube de valor en cada paso', () => {
  assert.ok(CFG.price.flour > CFG.price.wheat, 'la harina vale más que el trigo');
  assert.ok(CFG.price.bread > CFG.price.flour, 'el pan vale más que la harina');
});
