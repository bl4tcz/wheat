import * as THREE from 'three';
import { animalCanvas, animalAspect } from '../art/animal-art.js';
import { spriteTexture } from '../art/sprite-texture.js';
import { pixelCanvas } from '../art/pixel-canvas.js';
import { toonMaterial } from '../materials/toon-material.js';
import { uprightQuad } from './upright-quad.js';

const FRAMES = 3;
const SHADOW_SIZE = 10;
const SHADOW_OPACITY = 0.42;

let shadowMaterial = null;

function groundShadow() {
  if (shadowMaterial) return shadowMaterial;
  const canvas = pixelCanvas(SHADOW_SIZE, SHADOW_SIZE, (ctx, w, h) => {
    const c = w / 2;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const d = Math.hypot((x + 0.5 - c) / c, (y + 0.5 - c) / c);
        if (d > 1) continue;
        ctx.fillStyle = d < 0.6 ? '#000000' : '#000000';
        ctx.globalAlpha = d < 0.6 ? 1 : 0.55;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  });
  shadowMaterial = new THREE.MeshBasicMaterial({
    map: spriteTexture(canvas), transparent: true, opacity: SHADOW_OPACITY, depthWrite: false,
  });
  return shadowMaterial;
}

export function buildAnimalSprite(kind) {
  const frames = [];
  for (let f = 0; f < FRAMES; f++) frames.push(spriteTexture(animalCanvas(kind.name, f)));
  const width = kind.height * animalAspect(kind.name);
  const material = toonMaterial({ map: frames[0], alphaTest: 0.5, side: THREE.DoubleSide });
  const mesh = new THREE.Mesh(uprightQuad(width, kind.height), material);

  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(width * 0.8, width * 0.42), groundShadow());
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.03;

  const group = new THREE.Group();
  group.add(mesh);
  group.add(shadow);
  return { group, mesh, material, frames };
}
