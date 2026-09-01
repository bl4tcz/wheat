import * as THREE from 'three';
import { puffTexture } from './puff-texture.js';

/* Columnas de humo: sprites que suben en bucle desde un punto fijo, con
   la opacidad en seno para que aparezcan y se deshagan sin corte. Cada columna
   decide sola si está encendida (cond), así la chimenea de la casa humea
   siempre y la de una máquina sólo cuando trabaja. count admite menos
   bocanadas en las columnas lejanas: cada sprite es un draw call. */
const PUFFS = 6;

export function createSmokeField(scene) {
  const texture = puffTexture('#8f98b8');
  let pools = [];

  return {
    add(x, y, z, rate, cond, count = PUFFS) {
      const puffs = [];
      for (let i = 0; i < count; i++) {
        const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, transparent: true, opacity: 0, depthWrite: false }));
        sprite.scale.set(0.6, 0.6, 1);
        sprite.position.set(x, y, z);
        scene.add(sprite);
        puffs.push({ sprite, t: Math.random() });
      }
      const pool = { x, y, z, rate, cond, puffs };
      pools.push(pool);
      return pool;
    },

    remove(pool) {
      if (!pool) return;
      pools = pools.filter((p) => p !== pool);
      for (const puff of pool.puffs) scene.remove(puff.sprite);
    },

    update(dt) {
      for (const pool of pools) {
        const on = pool.cond();
        for (const puff of pool.puffs) {
          if (!on) { puff.sprite.material.opacity *= 0.9; continue; }
          puff.t += dt * 0.5 * pool.rate;
          if (puff.t > 1) puff.t -= 1;
          puff.sprite.position.set(pool.x + Math.sin(puff.t * 6) * 0.3, pool.y + puff.t * 2.4, pool.z);
          puff.sprite.material.opacity = Math.max(0, 0.4 * Math.sin(puff.t * Math.PI));
          puff.sprite.scale.setScalar(0.55 + puff.t * 0.9);
        }
      }
    },
  };
}
