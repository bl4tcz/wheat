import * as THREE from 'three';
import { pasteleroCanvas, pasteleroAspect, PASTELERO_FRAMES } from '../art/pastelero-art.js';
import { spriteTexture } from '../art/sprite-texture.js';
import { toonMaterial } from '../materials/toon-material.js';
import { uprightQuad } from './upright-quad.js';
import { groundShadow } from './ground-shadow.js';

/* El montaje del sprite del duende pastelero: igual que el del panadero, sin
   el ancla `manos` (no reparte productos por la granja). Los frames se cachean
   a nivel de módulo: todas las pastelerías comparten el mismo juego de
   texturas, como los materiales de las máquinas. */

let framesCache = null;

function textura(variante, cuadro) {
  return spriteTexture(pasteleroCanvas(variante, cuadro));
}

export function pasteleroFrames() {
  if (framesCache) return framesCache;
  framesCache = {
    decorar: Array.from({ length: PASTELERO_FRAMES.decorar }, (_, i) => textura('decorar', i)),
    paso: Array.from({ length: PASTELERO_FRAMES.paso }, (_, i) => textura('paso', i)),
    descanso: Array.from({ length: PASTELERO_FRAMES.descanso }, (_, i) => textura('descanso', i)),
  };
  return framesCache;
}

export function buildPasteleroSprite({ height, frames = pasteleroFrames() }) {
  const width = height * pasteleroAspect();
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