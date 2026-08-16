import * as THREE from 'three';
import { toonMaterial } from '../materials/toon-material.js';
import { PALETTE } from '../style/palette.js';
import { cobble, timberBeam } from '../art/building-art.js';
import { makeRng } from './rng.js';

const RUT_WIDTH = 0.5;
const LANTERN_H = 2.6;
const LANTERN_GAP = 14;

function lantern(x, z, postMat, glowMat) {
  const group = new THREE.Group();
  const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, LANTERN_H, 0.16), postMat);
  post.position.y = LANTERN_H / 2;
  post.castShadow = true;
  group.add(post);
  const glow = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.42, 0.34), glowMat);
  glow.position.y = LANTERN_H + 0.16;
  group.add(glow);
  group.position.set(x, 0, z);
  return group;
}

/* Camino real: la granja está a las afueras y el camino es lo que la conecta
   con la aldea y el castillo. Faroles emisivos (sin point light) marcan el
   trazado a lo lejos sin coste de iluminación. */
export function createRoad(scene, { width, fromZ, toZ, seed }) {
  const length = Math.abs(toZ - fromZ);
  // adoquín: dos téxeles por metro a lo ancho y a lo largo
  const paving = cobble(width / 2, length / 2);
  const strip = new THREE.Mesh(new THREE.PlaneGeometry(width, length), toonMaterial({ map: paving }));
  strip.rotation.x = -Math.PI / 2;
  strip.position.set(0, 0.02, (fromZ + toZ) / 2);
  strip.receiveShadow = true;
  scene.add(strip);

  const rutMat = toonMaterial({ color: PALETTE.roadRut });
  for (const side of [-1, 1]) {
    const rut = new THREE.Mesh(new THREE.PlaneGeometry(RUT_WIDTH, length), rutMat);
    rut.rotation.x = -Math.PI / 2;
    rut.position.set(side * width * 0.22, 0.03, (fromZ + toZ) / 2);
    scene.add(rut);
  }

  const postMat = toonMaterial({ map: timberBeam(1, 2) });
  const glowMat = new THREE.MeshBasicMaterial({ color: PALETTE.window });
  const rng = makeRng(seed);
  for (let z = fromZ; z > toZ; z -= LANTERN_GAP) {
    const side = rng() > 0.5 ? 1 : -1;
    scene.add(lantern(side * (width / 2 + 0.8), z, postMat, glowMat));
  }
  return strip;
}
