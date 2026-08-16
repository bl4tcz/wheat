import { CFG } from '../config.js';
import { ROMAN } from '../game/definitions.js';
import { sfx } from '../audio.js';
import { coinTag } from './icons.js';
import { celebrateTier, flash, floatText } from './hud.js';

/* Los marcadores permanentes: oro, años de vida, herencia y la barra de la
   entrega al Rey. Sólo leen el estado que se les pasa; no deciden nada. */

const CRITICAL_RATIO = 0.25;   // por debajo de esto la barra del Rey se pone roja
const el = (id) => document.getElementById(id);

export const tierName = (coins) => (coins < CFG.endings.hang.max ? 'La horca'
  : coins < CFG.endings.calm.max ? 'Vida tranquila' : 'Tu hijo, Rey');

export function createStatus() {
  const boss = el('boss');
  let shownTier = null;
  let urgeShown = false;

  return {
    /* Nueva entrega: título con su número romano y barras a cero. */
    quotaStarted(index) {
      el('bossT').textContent = `ENTREGA AL REY ${ROMAN[index] || index + 1}`;
      boss.classList.remove('critical');
      boss.classList.add('show');
    },

    /* Golpe visual cada vez que entra trigo en la cuota. */
    quotaHit(amount) {
      boss.classList.remove('hit');
      void boss.offsetWidth;
      boss.classList.add('hit');
      floatText(el('bossNum'), `+${amount}`);
    },

    quotaEnded() {
      boss.classList.remove('show', 'critical');
    },

    sync({ shownCoins, coins, ageLeft, hasHarvester, quota, quotaProg, quotaTimer }) {
      el('hCoins').textContent = Math.floor(shownCoins);
      document.querySelector('#agebar>i').style.width = `${Math.max(0, ageLeft / CFG.ageSeconds * 100)}%`;

      const tier = tierName(Math.floor(coins));
      el('tier').textContent = `Herencia: ${tier}`;
      if (shownTier === null) shownTier = tier;
      else if (tier !== shownTier) { shownTier = tier; celebrateTier(tier); }

      /* La primera cosechadora es el paso que cambia la partida: cuando ya se
         puede pagar, el botón del taller pide paso. */
      const needsFirst = !hasHarvester && coins >= CFG.mach.harvester;
      el('catBtn').classList.toggle('urge', needsFirst);
      if (needsFirst && !urgeShown) {
        urgeShown = true;
        flash('Ya te alcanza para tu primera cosechadora · pulsa Tab', 3.5);
      }

      if (!quota) return;
      el('bossBar').style.width = `${Math.min(100, quotaProg / quota.need * 100)}%`;
      el('bossNum').textContent = `${quotaProg} / ${quota.need} trigo`;
      const left = quotaTimer / quota.time;
      el('bossClock').textContent = `${Math.max(0, Math.ceil(quotaTimer))}s`;
      el('bossTime').style.width = `${Math.max(0, left * 100)}%`;
      boss.classList.toggle('critical', left < CRITICAL_RATIO);
    },

    showEnding(coins) {
      const c = Math.floor(coins);
      const ending = c < CFG.endings.hang.max ? CFG.endings.hang
        : c < CFG.endings.calm.max ? CFG.endings.calm : CFG.endings.king;
      el('edT').textContent = ending.t;
      el('edB').textContent = ending.b;
      el('edN').innerHTML = `Herencia final: ${coinTag(c)}`;
      el('end').classList.add('show');
      sfx(c < CFG.endings.hang.max ? 'low' : 'fanfare');
    },
  };
}
