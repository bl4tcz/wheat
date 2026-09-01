import test from 'node:test';
import assert from 'node:assert/strict';
import { CFG } from '../src/config.js';
import { KING_LETTERS, QUOTA_KINDS, ROMAN } from '../src/game/definitions.js';
import { avanceCuota, cargaValue, harvestRate, millRate, bakeRate, pasteleriaRate, jamRate, cheeseRate, feastRate } from '../src/game/rates.js';

/* Las cuotas son la guía que hace crecer la granja. Sus reglas: cada una
   declara su producto, cumplir nunca es peor negocio que vender, y ninguna
   lleva plazo: la entrega queda activa hasta que se cumple. */

test('cada cuota declara qué pide, y es un producto que se puede enseñar', () => {
  for (const quota of CFG.quotas) {
    assert.ok(quota.pide, 'una cuota sin producto vuelve al depósito mágico');
    assert.ok(QUOTA_KINDS[quota.pide], `QUOTA_KINDS.${quota.pide} falta: la carta y la barra no sabrían enseñarlo`);
    assert.ok(quota.need > 0 && quota.pay > 0);
  }
  assert.ok(ROMAN.length >= CFG.quotas.length, 'la barra se quedaría sin número romano para alguna entrega');
});

test('el Rey aprende a pedir: empieza por trigo crudo y acaba en el festín', () => {
  assert.equal(CFG.quotas[0].pide, 'trigo', 'la primera cuota tiene que poder cumplirse recogiendo a mano');
  assert.equal(CFG.quotas[CFG.quotas.length - 1].pide, 'festin', 'la última exige el reino entero: el festín junta tarta, queso y mermelada');
  const orden = ['trigo', 'harina', 'pan', 'huevo', 'leche', 'tarta', 'mermelada', 'queso', 'festin'];
  let nivel = 0;
  for (const quota of CFG.quotas) {
    const siguiente = orden.indexOf(quota.pide);
    assert.ok(siguiente >= nivel, 'el Rey no vuelve a pedir un producto más simple');
    nivel = siguiente;
  }
});

/* Minutos que tarda una cuota con una sola máquina por eslabón: cada producto
   va al paso de su insumo más lento. La tarta y el queso comparten el cuello
   de la leche (60/tiempo por establo), y el festín arrastra tarta+queso a la
   vez, así que es el más lento de todos. */
function minutosConUnaLinea(quota) {
  const corral = 60 / CFG.vivo.gallinero.tiempo;
  const vaca = 60 / CFG.vivo.establo.tiempo;
  const ritmo = {
    trigo: harvestRate,
    harina: Math.min(harvestRate, millRate),
    pan: Math.min(harvestRate, millRate, bakeRate),
    huevo: corral,
    leche: vaca,
    tarta: Math.min(bakeRate, corral, vaca, pasteleriaRate),
    mermelada: Math.min(harvestRate, jamRate),
    queso: Math.min(vaca, cheeseRate),
  };
  ritmo.festin = Math.min(ritmo.tarta, ritmo.queso, Math.min(harvestRate, jamRate), feastRate);
  return quota.need / ritmo[quota.pide];
}

test('la última cuota es la más dura: exige más producción que cualquier otra', () => {
  const minutos = CFG.quotas.map(minutosConUnaLinea);
  const final = minutos[minutos.length - 1];
  for (const previa of minutos.slice(0, -1)) {
    assert.ok(final > previa,
      `la cuota final tarda ${final} min con una línea base y una previa tarda ${previa}: el cierre no puede ser el paso fácil`);
  }
});

test('cumplir paga siempre más que vender lo mismo en la carreta', () => {
  for (const quota of CFG.quotas) {
    const venta = cargaValue({ [quota.pide]: quota.need });
    assert.ok(quota.pay >= venta,
      `la cuota de ${quota.need} de ${quota.pide} paga ${quota.pay} pero venderlo da ${venta}: nadie cumpliría`);
  }
});

test('la cuota sólo avanza con el producto pedido', () => {
  const harina = { pide: 'harina', need: 40 };
  assert.equal(avanceCuota({ harina: 5 }, harina), 5);
  assert.equal(avanceCuota({ trigo: 20, pan: 3 }, harina), 0, 'ni el trigo ni el pan valen como harina');
  assert.equal(avanceCuota({ harina: 2, trigo: 9 }, harina), 2, 'de una carga mixta cuenta sólo lo pedido');
  assert.equal(avanceCuota({ harina: 5 }, null), 0, 'sin cuota activa no hay a qué avanzar');
});

test('las cuotas no tienen plazo: se cumplen y pasa la siguiente', () => {
  for (const quota of CFG.quotas) {
    assert.ok(!('time' in quota), 'una cuota con plazo vuelve a la presión por tiempo que se retiró');
  }
});

test('hay una carta del Rey por cada entrega, y acompañan la evolución', () => {
  assert.equal(KING_LETTERS.length, CFG.quotas.length, 'cada cuota con su carta');
  assert.match(KING_LETTERS[0], /trigo/i, 'la primera carta pide trigo, como su cuota');
  const idxHarina = CFG.quotas.findIndex((q) => q.pide === 'harina');
  assert.match(KING_LETTERS[idxHarina], /harina/i, 'la carta del cambio a harina lo anuncia');
  const idxPan = CFG.quotas.findIndex((q) => q.pide === 'pan');
  assert.match(KING_LETTERS[idxPan], /pan/i, 'la carta del cambio a pan lo anuncia');
  const idxHuevo = CFG.quotas.findIndex((q) => q.pide === 'huevo');
  assert.match(KING_LETTERS[idxHuevo], /huevo/i, 'la carta del cambio a huevos lo anuncia');
  const idxLeche = CFG.quotas.findIndex((q) => q.pide === 'leche');
  assert.match(KING_LETTERS[idxLeche], /leche/i, 'la carta del cambio a leche lo anuncia');
  const idxTarta = CFG.quotas.findIndex((q) => q.pide === 'tarta');
  assert.match(KING_LETTERS[idxTarta], /tarta/i, 'la carta del cambio a tartas lo anuncia');
  const idxMermelada = CFG.quotas.findIndex((q) => q.pide === 'mermelada');
  assert.match(KING_LETTERS[idxMermelada], /mermelada/i, 'la carta del cambio a mermelada lo anuncia');
  const idxQueso = CFG.quotas.findIndex((q) => q.pide === 'queso');
  assert.match(KING_LETTERS[idxQueso], /queso/i, 'la carta del cambio a queso lo anuncia');
  const idxFestin = CFG.quotas.findIndex((q) => q.pide === 'festin');
  assert.match(KING_LETTERS[idxFestin], /festin|festines/i, 'la carta del cambio al festín lo anuncia');
  assert.match(KING_LETTERS[idxFestin], /última/i, 'la última carta, la del festín, avisa de que es la última');
});
