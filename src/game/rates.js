import { CFG } from '../config.js';

/* Todo lo que las mejoras cambian, en un sitio. Son funciones puras del objeto
   de mejoras: así se puede razonar (y probar) el equilibrio sin arrancar el
   juego. */

export const growTime = (up) => CFG.growTime / (1 + 0.30 * up.abono);
export const tickLen = (up) => CFG.tick / Math.pow(1.20, up.steam);
export const playerSpeed = (up) => CFG.speed * (1 + 0.2 * up.boots);
export const millRate = (up) => CFG.millRate + up.millgear;
export const bakeRate = (up) => CFG.bakeRate + up.oven;
export const harvestYield = (up) => 1 + up.scythe;
export const sweepRadius = (up) => 1 + up.sweep;          // radio del barrido manual
export const tillLevel = (up) => 1 + up.tool;             // dureza máxima que rompe la herramienta

/* Sin la herramienta del Rey sólo se ara la tierra blanda, y cuesta oro. */
export const canTill = (tile, up, kingTool) => (kingTool ? tile.hardness <= tillLevel(up) : tile.hardness === 0);
export const tillCost = (kingTool) => (kingTool ? 0 : CFG.treatCost);

export const sellValue = (stock, up) => Math.round(
  (stock.wheat * CFG.price.wheat + stock.flour * CFG.price.flour + stock.bread * CFG.price.bread)
  * (1 + 0.30 * up.cart),
);
