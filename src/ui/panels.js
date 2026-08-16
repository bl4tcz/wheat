import { CFG } from '../config.js';
import { machDef, upDef, KING_LETTERS } from '../game/definitions.js';
import { sfx, toggleMute } from '../audio.js';
import { coinTag } from './icons.js';
import { flash } from './hud.js';
import { shopItem, upgradeCard } from './shop.js';
import { createTutorial } from './tutorial.js';
import { TUTORIAL } from './tutorial-steps.js';

/* Todas las ventanas del juego en un sitio: portada, tutorial, taller, carta
   del Rey, relato y elección de mejora.

   Sólo puede haber una abierta a la vez y todas paran la partida mientras
   duran. Por eso el módulo lleva la cuenta de cuáles están abiertas: si dos se
   pisan, el jugador se queda sin control y sin saber por qué. */

const el = (id) => document.getElementById(id);
const LETTER_RETRY_MS = 1200;

export function createPanels({ pause, resume, onTutorialEnd, onPickMachine }) {
  const gate = el('gate'), catalog = el('catalog'), story = el('story'), letter = el('letter');
  const choice = el('choice'), choiceRow = el('choiceRow'), machShop = el('machShop');
  const open = { catalog: false, story: false, choice: false, letter: false, tutorial: false };
  let pendingChoice = false;

  const tutorial = createTutorial(() => { open.tutorial = false; onTutorialEnd(); });
  const anyOpen = () => Object.values(open).some(Boolean);
  /* Ventanas que no se pueden interrumpir ni con Tab. */
  const blocking = () => open.story || open.choice || open.tutorial || open.letter;

  function showGate(paused) {
    gate.querySelector('h1').textContent = paused ? 'En pausa' : 'El Legado del Viejo';
    el('gateGo').textContent = paused ? '> Haz clic para volver' : '> Haz clic para empezar';
    gate.classList.add('show');
  }

  function toggleCatalog(shopState) {
    open.catalog = !open.catalog;
    if (!open.catalog) { catalog.classList.remove('show'); resume(); return; }
    pause();
    catalog.classList.add('show');
    buildShop(shopState);
    sfx('open');
  }

  /* El taller sólo enseña lo que ya se puede usar: el molino aparece con la
     primera cosechadora y la panadería con el primer molino. */
  function buildShop({ coins, count }) {
    machShop.innerHTML = '';
    for (const machine of machDef) {
      const unlocked = machine.type === 'harvester' ? true
        : machine.type === 'mill' ? count('harvester') > 0 : count('mill') > 0;
      if (!unlocked) continue;
      const price = CFG.mach[machine.type];
      machShop.appendChild(shopItem({
        icon: machine.ico, name: machine.n, description: machine.d, price, place: machine.place,
        affordable: coins >= price,
        glow: machine.type === 'harvester' && count('harvester') === 0,
        onPick: () => { onPickMachine(machine.type); toggleCatalog(); flash(machine.hint, 2); },
      }));
    }
  }

  function openStory(title, body) {
    open.story = true;
    pause();
    el('stT').textContent = title;
    el('stB').textContent = body;
    story.classList.add('show');
    sfx('open');
  }

  /* La carta para el juego y hay que cerrarla: es donde te dan el objetivo.
     Si hay otro panel abierto espera su turno — nunca se pisan dos modales. */
  function openLetter(quota, index) {
    el('ltT').textContent = 'Carta del Rey';
    el('ltB').textContent = KING_LETTERS[Math.min(index, KING_LETTERS.length - 1)];
    el('ltGoal').innerHTML = `Entrega ${quota.need} de trigo en ${quota.time}s · te paga ${coinTag(quota.pay)}`;
    (function show() {
      if (open.catalog || open.story || open.choice || open.tutorial) { setTimeout(show, LETTER_RETRY_MS); return; }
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

  function upgradeLevel(key, up) {
    const def = upDef[key];
    const next = up[key] + 1;
    return def.max !== undefined ? `${next} / ${def.max}` : `nivel ${next}`;
  }

  /* Dos mejoras al azar de las que aún quedan por subir. */
  function offerUpgrades(up, kingTool) {
    const pool = Object.keys(upDef).filter((key) => {
      const def = upDef[key];
      if (def.needTool && !kingTool) return false;      // no se ofrece hasta tener la herramienta
      return def.max === undefined || up[key] < def.max;
    });
    if (!pool.length) { resume(); return; }
    const picks = [];
    while (picks.length < 2 && pool.length) picks.push(...pool.splice((Math.random() * pool.length) | 0, 1));
    open.choice = true;
    pause();
    choiceRow.innerHTML = '';
    for (const key of picks) {
      const def = upDef[key];
      choiceRow.appendChild(upgradeCard({
        icon: def.ico, name: def.n, description: def.d, level: upgradeLevel(key, up),
        onPick: () => { up[key]++; open.choice = false; choice.classList.remove('show'); flash(`Mejora: ${def.n}`, 1.8); resume(); },
      }));
    }
    choice.classList.add('show');
    sfx('open');
  }

  /* Tras el relato del regalo va la elección de mejora, no antes: si no, el
     jugador elige a ciegas y luego lee de qué iba. */
  const queueChoiceAfterStory = () => { pendingChoice = true; };

  function bindButtons({ onGateClick, shopState, onChoiceAfterStory }) {
    gate.addEventListener('click', onGateClick);
    el('catBtn').addEventListener('click', () => toggleCatalog(shopState()));
    el('catClose').addEventListener('click', () => toggleCatalog());
    el('ltClose').addEventListener('click', () => { closeLetter(); resume(); });
    el('stClose').addEventListener('click', () => {
      open.story = false;
      story.classList.remove('show');
      if (!pendingChoice) { resume(); return; }
      pendingChoice = false;
      onChoiceAfterStory();
    });
    el('muteBtn').addEventListener('click', (event) => { event.stopPropagation(); toggleMute(); });
  }

  return {
    open, anyOpen, blocking, showGate, toggleCatalog, buildShop, openStory, openLetter, closeLetter,
    offerUpgrades, queueChoiceAfterStory, bindButtons,
    runTutorial() { open.tutorial = true; pause(); tutorial.run(TUTORIAL); },
    hideGate() { gate.classList.remove('show'); },
  };
}
