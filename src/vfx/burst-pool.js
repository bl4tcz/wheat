import * as THREE from 'three';
import { STYLE } from '../style/settings.js';
import { BURST_KINDS } from './burst-kinds.js';
import { burstSheet } from './burst-sheet.js';

const sheets = {};

function sheetFor(name) {
  if (!sheets[name]) sheets[name] = burstSheet(BURST_KINDS[name]);
  return sheets[name];
}

/* Cada slot necesita su propio material por tipo: el cuadro de animación se
   controla con texture.offset, que no se puede compartir entre sprites. */
function materialFor(slot, name) {
  if (slot.materials[name]) return slot.materials[name];
  const texture = new THREE.CanvasTexture(sheetFor(name));
  texture.magFilter = THREE.NearestFilter;
  texture.minFilter = THREE.NearestFilter;
  texture.generateMipmaps = false;
  texture.encoding = THREE.sRGBEncoding;
  texture.repeat.set(1 / STYLE.vfx.frames, 1);
  const kind = BURST_KINDS[name];
  const material = new THREE.SpriteMaterial({
    map: texture,
    transparent: true,
    depthWrite: false,
    fog: false,
    blending: kind.additive ? THREE.AdditiveBlending : THREE.NormalBlending,
  });
  slot.materials[name] = material;
  return material;
}

/* Partículas 2D alineadas a cámara (billboarding) con pocos cuadros y
   frame-rate propio limitado, independiente del framerate del juego. */
export function createBurstPool(scene) {
  const slots = [];
  for (let i = 0; i < STYLE.vfx.pool; i++) {
    const sprite = new THREE.Sprite();
    sprite.visible = false;
    scene.add(sprite);
    slots.push({ sprite, materials: {}, elapsed: 0, active: false, kind: null, scale: 1 });
  }
  let next = 0;

  return {
    spawn(x, y, z, name, scale = 1) {
      if (!BURST_KINDS[name]) return;
      const slot = slots[next];
      next = (next + 1) % slots.length;
      slot.sprite.material = materialFor(slot, name);
      slot.scale = BURST_KINDS[name].scale * scale;
      slot.sprite.position.set(x, y, z);
      slot.sprite.scale.setScalar(slot.scale);
      slot.sprite.visible = true;
      slot.elapsed = 0;
      slot.kind = name;
      slot.active = true;
    },
    update(dt) {
      for (const slot of slots) {
        if (!slot.active) continue;
        slot.elapsed += dt;
        const frame = Math.floor(slot.elapsed * STYLE.vfx.fps);
        if (frame >= STYLE.vfx.frames) {
          slot.active = false;
          slot.sprite.visible = false;
          continue;
        }
        slot.sprite.material.map.offset.x = frame / STYLE.vfx.frames;
        slot.sprite.position.y += STYLE.vfx.rise * dt;
        slot.sprite.scale.setScalar(slot.scale * (1 + slot.elapsed * 1.2));
      }
    },
  };
}
