import * as THREE from 'three';
import { panaderoCanvas, panaderoAspect, PANADERO_FRAMES } from '../art/panadero-art.js';
import { spriteTexture } from '../art/sprite-texture.js';
import { toonMaterial } from '../materials/toon-material.js';
import { uprightQuad } from './upright-quad.js';
import { groundShadow } from './ground-shadow.js';

/* El montaje del sprite del duende panadero: igual que el del duende granjero,
   pero sin el ancla `manos` (no reparte productos por la granja). Los frames
   se cachean a nivel de módulo: todas las panaderías comparten el mismo juego
   de texturas, como los materiales de las máquinas. */

let framesCache = null;

function textura(variante, cuadro) {
  return spriteTexture(panaderoCanvas(variante, cuadro));
}

export function panaderoFrames() {
  if (framesCache) return framesCache;
  framesCache = {
    hornea: Array.from({ length: PANADERO_FRAMES.hornea }, (_, i) => textura('hornea', i)),
    paso: Array.from({ length: PANADERO_FRAMES.paso }, (_, i) => textura('paso', i)),
    descanso: Array.from({ length: PANADERO_FRAMES.descanso }, (_, i) => textura('descanso', i)),
  };
  return framesCache;
}

export function buildPanaderoSprite({ height, frames = panaderoFrames() }) {
  const width = height * panaderoAspect();
  const material = toonMaterial({ map: frames.descanso[0], alphaTest: 0.5, side: THREE.DoubleSide });
  const mesh = new THREE.Mesh(uprightQuad(width, height), material);

  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(width * 0.8, width * 0.42), groundShadow());
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.03;

  const group = new THREE.Group();
  group.add(mesh);
  group.add(shadow);
  return { group, mesh, material, frames };
}