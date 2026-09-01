import { CFG } from '../config.js';
import { ROMAN, QUOTA_KINDS } from '../game/definitions.js';
import { flash, floatText } from './hud.js';

/* Los marcadores permanentes: oro y la entrega al Rey. Sólo leen el estado que
   se les pasa; no deciden nada. */

const el = (id) => document.getElementById(id);

export function createStatus() {
  const boss = el('boss');
  let urgeShown = false;
  let manosShown = false;

  return {
    /* Nueva entrega: título con su número romano y barras a cero. */
    quotaStarted(index) {
      el('bossT').textContent = `ENTREGA AL REY ${ROMAN[index] || index + 1}`;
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
      boss.classList.remove('show');
    },

    sync({ shownCoins, coins, hasHarvester, quota, quotaProg, manos, manosMax, graneros, hasGranero }) {
      el('hCoins').textContent = Math.floor(shownCoins);
      el('hManos').textContent = `${manos} / ${manosMax}`;
      el('chGranero').classList.toggle('show', Boolean(hasGranero));
      if (hasGranero) {
        el('gTrigo').textContent = graneros.trigo || 0;
        el('gHarina').textContent = graneros.harina || 0;
        el('gPan').textContent = graneros.pan || 0;
      }
      /* La primera vez que lleva algo encima se le dice cómo venderlo; a
         partir de ahí el marcador basta. */
      if (manos > 0 && !manosShown) { manosShown = true; flash('Llevas el trigo encima · entrégalo en la carreta', 3); }

      /* La primera cosechadora es el paso que cambia la partida: cuando ya se
         puede pagar, el botón del taller pide paso. */
      const needsFirst = !hasHarvester && coins >= CFG.mach.harvester;
      el('catBtn').classList.toggle('urge', needsFirst);
      if (needsFirst && !urgeShown) {
        urgeShown = true;
        flash('Ya te alcanza para tu primera cosechadora · pulsa E', 3.5);
      }

      if (!quota) return;
      const kind = QUOTA_KINDS[quota.pide] || QUOTA_KINDS.trigo;
      el('bossBar').style.width = `${Math.min(100, quotaProg / quota.need * 100)}%`;
      el('bossNum').innerHTML = `<span class="sw ${kind.sw}"></span> ${quotaProg} / ${quota.need} ${kind.n}`;
    },
  };
}
