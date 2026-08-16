import * as THREE from 'three';
import { STYLE } from '../style/settings.js';

const SIZE = 40;
const CENTER = SIZE / 2;
/* Mares y cráteres: sin ellos el disco es una pelota blanca. */
const CRATERS = [
  [13, 14, 5.5], [26, 12, 3.6], [20, 25, 4.4], [30, 24, 2.6],
  [11, 27, 2.4], [24, 33, 2.0], [33, 17, 1.8], [17, 8, 2.2],
];
const RIM = '#f6f8ff';
const FACE = '#e2e7fa';
const MARE = '#b9c2de';
const SHADE = '#9aa4c6';

function moonTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = SIZE;
  canvas.height = SIZE;
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      const d = Math.hypot(x + 0.5 - CENTER, y + 0.5 - CENTER);
      if (d > CENTER - 0.5) continue;
      let tone = d > CENTER - 2.5 ? SHADE : FACE;
      if (x + y < SIZE * 0.7 && d < CENTER - 3) tone = RIM;
      for (const [cx, cy, r] of CRATERS) {
        const cd = Math.hypot(x - cx, y - cy);
        if (cd > r) continue;
        tone = cd > r - 1.2 ? (x < cx ? SHADE : RIM) : MARE;   // borde con relieve
      }
      ctx.fillStyle = tone;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.magFilter = THREE.NearestFilter;
  texture.minFilter = THREE.NearestFilter;
  texture.generateMipmaps = false;
  texture.encoding = THREE.sRGBEncoding;
  return texture;
}

/* La luna cruza el cielo muy despacio y arrastra consigo la luz direccional:
   a lo largo de la partida las sombras giran, y se nota que la noche avanza. */
export function createMoon(scene, light) {
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: moonTexture(), fog: false, depthWrite: false }));
  scene.add(sprite);
  const { arcRadius, arcHeight, size, speed, start, lightRadius } = STYLE.moon;
  return {
    sprite,
    update(seconds) {
      const angle = start + seconds * speed;
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      sprite.position.set(cos * arcRadius, arcHeight, sin * arcRadius);
      sprite.scale.setScalar(size + Math.sin(seconds * 0.3) * 0.5);
      light.position.set(cos * lightRadius, STYLE.night.moonAngle[1], sin * lightRadius);
    },
  };
}
