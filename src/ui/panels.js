import { CFG } from '../config.js';
import { machDef, KING_LETTERS, QUOTA_KINDS, FINAL } from '../game/definitions.js';
import { unlocked } from '../game/desbloqueo.js';
import { sfx, toggleMute } from '../audio.js';
import { coinTag, svgIcon } from './icons.js';
import { flash } from './hud.js';
import { shopItem } from './shop.js';
import { createCoach } from './coach.js';
import { WELCOME } from './tutorial-steps.js';

/* Todas las ventanas del juego en un sitio: portada, tutorial, taller, carta
   del Rey y relato.

   Sólo puede haber una abierta a la vez y todas pausan al jugador mientras
   duran — la granja sigue trabajando de fondo (historia 26). Por eso el módulo
   lleva la cuenta de cuáles están abiertas: si dos se pisan, el jugador se
   queda sin control y sin saber por qué. */

const el = (id) => document.getElementById(id);
const LETTER_RETRY_MS = 1200;
const RESET_HOLD_MS = 5000;   // hay que mantener pulsado esto para resetear

export function createPanels({ pause, resume, onOnboardingEnd, onPickMachine, onReset }) {
  const gate = el('gate'), catalog = el('catalog'), story = el('story'), letter = el('letter');
  const fin = el('fin'), reset = el('reset'), welcome = el('welcome');
  const machShop = el('machShop');
  const open = { catalog: false, story: false, letter: false, welcome: false, fin: false, reset: false };

  /* La guía se cierra sola al automatizar (o al saltarla): en ambos casos es el
     fin del onboarding, y de ahí sale la primera carta del Rey. */
  const coach = createCoach({ onFinish: onOnboardingEnd });
  const anyOpen = () => Object.values(open).some(Boolean);
  /* Ventanas que no se pueden interrumpir ni con E. */
  const blocking = () => open.story || open.welcome || open.letter || open.fin || open.reset;

  function showGate(paused) {
    gate.querySelector('h1').textContent = paused ? 'En pausa' : 'El Legado del Viejo';
    el('gateGo').textContent = paused ? '> Haz clic para volver' : '> Haz clic para empezar';
    /* El botón de resetear sólo se ofrece en pausa (con partida en marcha),
       nunca en la portada nueva. */
    gate.classList.toggle('paused', paused);
    gate.classList.add('show');
  }

  /* Resetear la partida, con confirmación de mantener pulsado 5 s. El modal vive
     sobre la pausa; sólo al mantener el botón los 5 s enteros se ejecuta el
     reseteo (game.js borra el guardado y recarga). Soltar antes cancela. */
  let holdTimer = null;
  function cancelHold() {
    if (holdTimer) { clearTimeout(holdTimer); holdTimer = null; }
    el('resetHold').classList.remove('holding');
  }
  function openReset() { open.reset = true; reset.classList.add('show'); sfx('open'); }
  function closeReset() { cancelHold(); open.reset = false; reset.classList.remove('show'); }
  function startHold() {
    el('resetHold').classList.add('holding');
    holdTimer = setTimeout(() => { holdTimer = null; onReset(); }, RESET_HOLD_MS);
  }

  function toggleCatalog(shopState) {
    open.catalog = !open.catalog;
    if (!open.catalog) { catalog.classList.remove('show'); resume(); return; }
    pause();
    catalog.classList.add('show');
    buildShop(shopState);
    sfx('open');
  }

  /* El taller sólo enseña lo que ya se puede usar; la cadena de desbloqueo vive
     en game/desbloqueo.js. Cinta y repartidor salen libres desde el inicio
     (historia 38). */
  function buildShop({ coins, count }) {
    machShop.innerHTML = '';
    for (const machine of machDef) {
      if (machine.enTienda === false) continue;   // retiradas hasta la historia 05
      if (!unlocked(machine.type, count)) continue;
      const price = CFG.mach[machine.type];
      machShop.appendChild(shopItem({
        icon: machine.ico, name: machine.n, description: machine.d, price, place: machine.place,
        affordable: coins >= price,
        glow: machine.type === 'harvester' && count('harvester') === 0,
        onPick: () => {
          onPickMachine(machine.type); toggleCatalog(); flash(machine.hint, 2);
        },
      }));
    }
  }

  /* Como la carta: si hay un panel que no se puede pisar, el relato espera su
     turno. Dos modales a la vez dejan al jugador sin control y sin entender.
     El taller también cuenta: con la granja corriendo de fondo (historia 26)
     un relato puede dispararse mientras se mira el catálogo. */
  function openStory(title, body) {
    (function show() {
      if (open.letter || open.tutorial || open.catalog) { setTimeout(show, LETTER_RETRY_MS); return; }
      open.story = true;
      pause();
      el('stT').textContent = title;
      el('stB').textContent = body;
      story.classList.add('show');
      sfx('open');
    })();
  }

  /* La carta para el juego y hay que cerrarla: es donde te dan el objetivo.
     Si hay otro panel abierto espera su turno — nunca se pisan dos modales. */
  function openLetter(quota, index) {
    el('ltT').textContent = 'Carta del Rey';
    el('ltB').textContent = KING_LETTERS[Math.min(index, KING_LETTERS.length - 1)];
    const kind = QUOTA_KINDS[quota.pide] || QUOTA_KINDS.trigo;
    el('ltGoal').innerHTML = `Entrega ${quota.need} de ${kind.n} <span class="sw ${kind.sw}"></span> · te paga ${coinTag(quota.pay)}. Sin prisa: la entrega queda hasta que la cumplas.`;
    (function show() {
      if (open.catalog || open.story || open.tutorial) { setTimeout(show, LETTER_RETRY_MS); return; }
      open.letter = true;
      pause();
      letter.classList.add('show');
      sfx('letter');
    })();
  }

  function closeLetter() {
    open.letter = false;
    letter.classList.remove('show');
  }

  /* El final del juego: la última entrega cumplida abre la felicitación.
     Espera su turno como cualquier modal; al cerrarla queda el juego libre. */
  function openFinal() {
    el('finT').textContent = FINAL.t;
    el('finTag').textContent = FINAL.tag;
    el('finB').textContent = FINAL.b;
    el('finSeal').innerHTML = svgIcon('crown');
    (function show() {
      if (open.catalog || open.story || open.tutorial || open.letter) { setTimeout(show, LETTER_RETRY_MS); return; }
      open.fin = true;
      pause();
      fin.classList.add('show');
      sfx('fanfare');
    })();
  }

  /* La bienvenida abre el onboarding: pausa como cualquier modal y ofrece
     empezar la guía o saltarla. Es de una sola pasada (historia 38). */
  function startOnboarding() {
    open.welcome = true;
    pause();
    el('wcT').textContent = WELCOME.title;
    el('wcB').textContent = WELCOME.text;
    welcome.classList.add('show');
    sfx('open');
  }
  function closeWelcome() { open.welcome = false; welcome.classList.remove('show'); }

  function bindButtons({ onGateClick, shopState }) {
    gate.addEventListener('click', onGateClick);
    /* Empezar arranca la guía reactiva; saltarla la cierra y deja que llegue la
       carta del Rey (onOnboardingEnd hace ambas cosas iguales al final). */
    el('wcGo').addEventListener('click', () => { closeWelcome(); resume(); coach.start(); });
    el('wcSkip').addEventListener('click', () => { closeWelcome(); coach.stop(); resume(); onOnboardingEnd(); });
    el('catBtn').addEventListener('click', () => toggleCatalog(shopState()));
    el('catClose').addEventListener('click', () => toggleCatalog());
    el('ltClose').addEventListener('click', () => { closeLetter(); resume(); });
    el('finClose').addEventListener('click', () => {
      open.fin = false;
      fin.classList.remove('show');
      resume();
    });
    el('stClose').addEventListener('click', () => {
      open.story = false;
      story.classList.remove('show');
      resume();
    });
    el('muteBtn').addEventListener('click', (event) => { event.stopPropagation(); toggleMute(); });
    /* El botón de resetear vive dentro del gate: stopPropagation para que su
       clic no se cuele al gate y reanude la partida. */
    el('gateReset').addEventListener('click', (event) => { event.stopPropagation(); openReset(); });
    el('resetCancel').addEventListener('click', closeReset);
    const hold = el('resetHold');
    hold.addEventListener('pointerdown', (event) => { event.preventDefault(); startHold(); });
    hold.addEventListener('pointerup', cancelHold);
    hold.addEventListener('pointerleave', cancelHold);
    hold.addEventListener('pointercancel', cancelHold);
  }

  return {
    open, anyOpen, blocking, showGate, toggleCatalog, buildShop, openStory, openLetter, closeLetter, openFinal,
    bindButtons, startOnboarding,
    coachUpdate(state) { coach.update(state); },
    hideGate() { gate.classList.remove('show'); },
  };
}
