import * as THREE from 'three';
import { animalCanvas, animalAspect } from '../art/animal-art.js';
import { spriteTexture } from '../art/sprite-texture.js';
import { toonMaterial } from '../materials/toon-material.js';
import { uprightQuad } from './upright-quad.js';
import { groundShadow } from './ground-shadow.js';

const FRAMES = 3;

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
