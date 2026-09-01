import { CFG } from '../config.js';
import { PIEZAS_CINTA } from './cintas.js';
import { VIVOS } from './vivos.js';

/* Las tarifas del juego, en un sitio. Ya no hay mejoras que las muevan: son
   constantes base de CFG, y así se razona (y prueba) el equilibrio sin
   arrancar el juego. */

export const growTime = CFG.growTime;
export const tickLen = CFG.tick;
export const playerSpeed = CFG.speed;
export const millRate = CFG.millRate;
export const bakeRate = CFG.bakeRate;
export const pasteleriaRate = CFG.pasteleriaRate;
export const jamRate = CFG.jamRate;
export const cheeseRate = CFG.cheeseRate;
export const feastRate = CFG.feastRate;
export const transformCap = CFG.transformCap;
export const harvestYield = 1;            // trigo que da cada mata recogida
export const sweepRadius = 1;             // radio del barrido manual

/* La cosechadora siega 8 matas, no 9: su cinta de salida ocupa uno de los
   cuadros del 3×3. Con 8 matas y el trigo madurando cada growTime segundos,
   su tope por minuto es 8×60/growTime. */
export const MATAS_POR_COSECHADORA = 8;
export const harvestRate = Math.round(MATAS_POR_COSECHADORA * 60 / growTime);

/* Cuánto avanza una carga la cuota vigente: sólo cuenta el producto pedido.
   Nada de conversiones inversas ni equivalencias. */
export const avanceCuota = (carga, quota) => (quota ? carga[quota.pide] || 0 : 0);

/* Sin la herramienta del Rey sólo se ara la tierra blanda, y cuesta oro. Con
   ella se abre el campo entero, hasta la más pedregosa. */
export const canTill = (tile, kingTool) => (kingTool ? true : tile.hardness === 0);
export const tillCost = (kingTool) => (kingTool ? 0 : CFG.treatCost);

/* Lo que entrega la máquina apuntada, para la fila "Entrega" de la ficha.
   La cosechadora está limitada por lo que tarda el trigo en madurar (8
   matas: su cinta de salida ocupa una del 3×3); molino, panadería y
   pastelería dan su ritmo real por minuto. El granero no tiene ritmo de
   salida: su descripción ya dice lo que guarda dentro. */
export function machineRate(machine) {
  if (PIEZAS_CINTA.has(machine.type)) return { n: Math.round(60 / tickLen), unit: 'piezas por minuto' };
  if (machine.type === 'carreta') return { n: machine.colaVenta.length, unit: 'en el muelle · los duendes la llevan a la aldea' };
  if (machine.type === 'granero') return null;
  if (VIVOS.has(machine.type)) {
    return { n: Math.round(60 / CFG.vivo[machine.type].tiempo * 10) / 10, unit: machine.type === 'gallinero' ? 'huevos por minuto' : 'leche por minuto' };
  }
  if (machine.type === 'harvester') return { n: harvestRate, unit: 'trigo por minuto' };
  if (machine.type === 'huerto') return { n: harvestRate, unit: 'fruta por minuto' };
  if (machine.type === 'mill') return { n: millRate, unit: 'harina por minuto' };
  if (machine.type === 'confiteria') return { n: jamRate, unit: 'mermelada por minuto' };
  if (machine.type === 'quesera') return { n: cheeseRate, unit: 'queso por minuto' };
  if (machine.type === 'pasteleria') return { n: pasteleriaRate, unit: 'tartas por minuto' };
  if (machine.type === 'mesa') return { n: feastRate, unit: 'festines por minuto' };
  return { n: bakeRate, unit: 'pan por minuto' };
}

export const sellValue = (goods) => Math.round(
  goods.wheat * CFG.price.wheat + goods.flour * CFG.price.flour + goods.bread * CFG.price.bread,
);

/* Una carga por clases de objeto vuelta oro: es lo que cobra la carreta,
   venga la carga en cinta o en las manos del viejo. */
export const cargaValue = (carga) => Math.round(
  (carga.trigo || 0) * CFG.price.wheat + (carga.harina || 0) * CFG.price.flour
  + (carga.pan || 0) * CFG.price.bread + (carga.huevo || 0) * CFG.price.huevo
  + (carga.leche || 0) * CFG.price.leche + (carga.tarta || 0) * CFG.price.tarta
  + (carga.fruta || 0) * CFG.price.fruta + (carga.mermelada || 0) * CFG.price.mermelada
  + (carga.queso || 0) * CFG.price.queso + (carga.festin || 0) * CFG.price.festin);