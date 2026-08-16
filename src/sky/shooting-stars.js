import * as THREE from 'three';
import { STYLE } from '../style/settings.js';

const TRAIL = 6;
const DOT = 4;

function dotTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = DOT;
  canvas.height = DOT;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, DOT, DOT);
  const texture = new THREE.CanvasTexture(canvas);
  texture.magFilter = THREE.NearestFilter;
  texture.minFilter = THREE.NearestFilter;
  texture.generateMipmaps = false;
  return texture;
}

/* Estrella fugaz: cabeza más una cola de sprites retrasados. Con sprites la
   estela siempre queda bien orientada sin proyectar nada a pantalla. */
export function createShootingStars(scene) {
  const map = dotTexture();
  const parts = [];
  for (let i = 0; i < TRAIL; i++) {
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({
      map, fog: false, depthWrite: false, transparent: true, blending: THREE.AdditiveBlending,
    }));
    sprite.visible = false;
    scene.add(sprite);
    parts.push(sprite);
  }
  const from = new THREE.Vector3();
  const to = new THREE.Vector3();
  const at = new THREE.Vector3();
  const { minGap, gapSpan, flightTime, height, spread, headSize } = STYLE.shootingStar;
  let wait = minGap + Math.random() * gapSpan;
  let flight = -1;

  const launch = () => {
    const angle = Math.random() * Math.PI * 2;
    from.set(Math.cos(angle) * spread, height + Math.random() * spread * 0.25, Math.sin(angle) * spread);
    const away = angle + (Math.random() > 0.5 ? 1 : -1) * (0.8 + Math.random() * 0.9);
    to.set(Math.cos(away) * spread, height * 0.45, Math.sin(away) * spread);
    flight = 0;
  };

  // firma (segundos, dt) para compartir el bucle con el resto de la ambientación
  return {
    update(seconds, dt) {
      if (flight < 0) {
        wait -= dt;
        if (wait <= 0) { wait = minGap + Math.random() * gapSpan; launch(); }
        return;
      }
      flight += dt / flightTime;
      if (flight >= 1) {
        flight = -1;
        for (const sprite of parts) sprite.visible = false;
        return;
      }
      parts.forEach((sprite, i) => {
        const k = Math.max(0, flight - i * 0.035);
        at.lerpVectors(from, to, k);
        sprite.position.copy(at);
        sprite.scale.setScalar(headSize * (1 - i / TRAIL));
        sprite.material.opacity = (1 - i / TRAIL) * Math.sin(flight * Math.PI);
        sprite.visible = k > 0;
      });
    },
  };
}
