import { sfx } from '../audio.js';
import { svgIcon, coinTag } from './icons.js';

/* Piezas del HUD que sólo tocan el DOM: avisos, números que suben, cursor y
   texto de acción. Nada de aquí sabe nada del estado de la partida. */

const FLOAT_MS = 900;
const el = (id) => document.getElementById(id);

/* Número que sube y se desvanece desde el elemento que lo genera. */
export function floatText(anchor, text) {
  const r = anchor.getBoundingClientRect();
  const node = document.createElement('div');
  node.className = 'floatn';
  node.innerHTML = text;
  node.style.left = `${r.left + r.width / 2}px`;
  node.style.top = `${r.top}px`;
  document.body.appendChild(node);
  const start = performance.now();
  (function anim(t) {
    const k = (t - start) / FLOAT_MS;
    if (k >= 1) { node.remove(); return; }
    node.style.transform = `translateY(${-30 * k}px)`;
    node.style.opacity = 1 - k;
    requestAnimationFrame(anim);
  })(start);
}

export function floatMoney(value) {
  const chip = el('chCoins');
  chip.classList.remove('pop');
  void chip.offsetWidth;   // reinicia la animación aunque se repita seguida
  chip.classList.add('pop');
  floatText(chip, coinTag(`+${value}`));
  sfx('coin');
}

/* Aviso de abajo. Va sobre la píldora de herramienta, lejos de la barra del
   Rey: ahí arriba se solapaban y el jugador no leía ninguno de los dos. */
export function flash(message, seconds) {
  const node = el('flash');
  node.innerHTML = message;
  node.classList.add('show');
  clearTimeout(flash.timer);
  flash.timer = setTimeout(() => node.classList.remove('show'), (seconds || 1.3) * 1000);
}

export function toolPill(icon, word) {
  const node = el('tool');
  node.className = 'mono show';
  node.innerHTML = `${svgIcon(icon)} ${word}`;
}

export function hideToolPill() {
  el('tool').className = 'mono';
}

let currentCursor = '__init__';
export function setCursor(name, color) {
  const key = `${name || ''}|${color || ''}`;
  if (key === currentCursor) return;
  currentCursor = key;
  const node = el('crosshair');
  node.classList.remove('gold', 'red', 'grey');
  if (!name) { node.classList.add('dot'); node.innerHTML = ''; return; }
  node.classList.remove('dot');
  if (color) node.classList.add(color);
  node.innerHTML = svgIcon(name);
}

export function setPrompt(text, extra) {
  const node = el('prompt');
  node.innerHTML = text;
  node.className = `mono${text ? ' show' : ''}${extra ? ` ${extra}` : ''}`;
}

/* Ficha de la máquina apuntada. Tres paradas distintas, tres avisos: sin
   material no es lo mismo que atascada, y el jugador arregla cada una
   mirando un extremo distinto de su línea. */
const ESTADOS = {
  trabaja: ['Trabajando…', 'work'],
  espera: ['En espera', 'idle'],
  sinMaterial: ['Sin material', 'idle'],
  atascada: ['Atascada — libera su salida', 'jam'],
};

export function showInspect({ name, description, rate, unit, estado, come }) {
  el('insName').textContent = name;
  el('insDesc').textContent = description;
  /* La fila de entrega se oculta entera en las máquinas sin ritmo de salida
     (el granero ya dice lo que guarda en la descripción); el número se queda
     en blanco cuando no hay cantidad (la carreta "vende todo lo que llega"). */
  el('insRateRow').classList.toggle('show', Boolean(unit));
  el('insRate').textContent = rate || '';
  el('insUnit').textContent = unit || '';
  /* La línea del consumo sólo sale en las máquinas que comen. */
  el('insComeRow').classList.toggle('show', Boolean(come));
  el('insCome').textContent = come ? come.n : '';
  el('insComeU').textContent = come ? come.unit : '';
  const [texto, clase] = ESTADOS[estado] || ESTADOS.espera;
  const state = el('insSt');
  state.textContent = texto;
  state.className = `st ${clase}`;
  el('inspect').classList.add('show');
}

export function hideInspect() {
  el('inspect').classList.remove('show');
}
