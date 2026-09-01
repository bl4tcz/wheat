import { sfx } from '../audio.js';
import { svgIcon, coinTag } from './icons.js';

/* Tarjetas del taller de máquinas. Sólo construyen el DOM: qué se puede
   comprar y qué pasa al pulsar lo decide game.js. */

/* Una máquina en venta. `glow` la resalta cuando es la que el jugador debería
   comprar ahora mismo; `place` dice dónde va, que es la duda más habitual. */
export function shopItem({ icon, name, description, price, place, affordable, glow, onPick }) {
  const node = document.createElement('div');
  node.className = `item${glow ? ' glow' : ''}`;
  const where = place ? `<small class="where">Dónde: ${place}</small>` : '';
  node.innerHTML = `<span class="ico">${svgIcon(icon)}</span>`
    + `<span class="nm"><b>${name}</b><small>${description}</small>${where}</span>`
    + `<span class="pr">${coinTag(price)}</span>`;
  if (!affordable) node.setAttribute('disabled', '');
  else node.addEventListener('click', () => { sfx('click'); onPick(); });
  node.addEventListener('mouseenter', () => { if (affordable) sfx('hover'); });
  return node;
}
