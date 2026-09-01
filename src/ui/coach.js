import { CFG } from '../config.js';
import { sfx } from '../audio.js';
import { COACH_STEPS, COACH_DONE } from './tutorial-steps.js';

/* La guía reactiva de bienvenida (historia 38): una tira que muestra el paso
   actual y avanza sola cuando el jugador cumple su gesto, hasta que el trigo
   llega solo a la carreta. No captura el ratón ni pausa: sólo informa. Los
   textos están en tutorial-steps.js; aquí, cuándo se da cada paso por hecho. */

const el = (id) => document.getElementById(id);
/* El paso de vender pide lo justo para la primera máquina y su cinta: eso es lo
   que monta la primera línea. */
const META_ORO = CFG.mach.harvester + CFG.mach.cinta;
/* Cuánto se queda en pantalla la felicitación final antes de retirarse. */
const CIERRE_MS = 3200;

/* Si el gesto de un paso está cumplido, mirando sólo el estado de la partida.
   Pura y exportada para que tests/coach.test.mjs recorra la secuencia. */
export function stepDone(id, s) {
  if (id === 'sembrar') return Boolean(s.sown);
  if (id === 'recoger') return Boolean(s.carrying);
  if (id === 'vender') return s.coins >= META_ORO;
  if (id === 'cosechadora') return Boolean(s.harvester);
  if (id === 'cinta') return Boolean(s.automated);
  return false;
}

/* El primer paso sin cumplir a partir de `from`, saltando los que el jugador ya
   dejó hechos. Devuelve COACH_STEPS.length cuando están todos: fin de la guía. */
export function nextPending(from, s) {
  let i = from;
  while (i < COACH_STEPS.length && stepDone(COACH_STEPS[i].id, s)) i++;
  return i;
}

export function createCoach({ onFinish }) {
  const root = el('coach');
  const stepLabel = el('coachStep');
  const title = el('coachTitle');
  const text = el('coachText');
  let index = 0;
  let running = false;

  function render() {
    stepLabel.textContent = `${index + 1} / ${COACH_STEPS.length}`;
    text.textContent = COACH_STEPS[index].text;
  }

  function finish() {
    running = false;
    stepLabel.textContent = '';
    title.textContent = COACH_DONE.title;
    text.textContent = COACH_DONE.text;
    sfx('fanfare');
    setTimeout(() => root.classList.remove('show'), CIERRE_MS);
    onFinish();
  }

  return {
    active: () => running,
    start() {
      index = 0;
      running = true;
      title.textContent = 'Primeros pasos';
      root.classList.add('show');
      render();
    },
    stop() {
      running = false;
      root.classList.remove('show');
    },
    /* Se llama cada cuadro con el estado; adelanta al paso pendiente y, si ya
       no queda ninguno, cierra la guía. */
    update(s) {
      if (!running) return;
      const next = nextPending(index, s);
      if (next === index) return;
      index = next;
      if (index >= COACH_STEPS.length) { finish(); return; }
      sfx('open');
      render();
    },
  };
}
