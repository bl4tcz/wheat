import * as THREE from 'three';
import { toonMaterial } from '../materials/toon-material.js';
import { PALETTE } from '../style/palette.js';
import { rockFace } from '../art/ground-art.js';
import { makeRng } from './rng.js';

const TRIES_PER_ROCK = 5;

function fill(mesh, count, rng, blocked, groundY, minR, maxR, scaleMin, scaleMax) {
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const e = new THREE.Euler();
  const v = new THREE.Vector3();
  const s = new THREE.Vector3();
  let n = 0;
  for (let tries = 0; n < count && tries < count * TRIES_PER_ROCK; tries++) {
    const angle = rng() * Math.PI * 2;
    const radius = minR + rng() * (maxR - minR);
    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius;
    if (blocked(x, z)) continue;
    const scale = scaleMin + rng() * (scaleMax - scaleMin);
    // giro libre y escala muy desigual: peñascos astillados, no bolas
    e.set(rng() * Math.PI, rng() * 6, rng() * Math.PI);
    q.setFromEuler(e);
    v.set(x, scale * 0.3 + groundY(x, z), z);
    s.set(scale * (0.7 + rng() * 0.8), scale * (0.5 + rng() * 0.6), scale * (0.8 + rng() * 0.9));
    m.compose(v, q, s);
    mesh.setMatrixAt(n++, m);
  }
  mesh.count = n;
  mesh.instanceMatrix.needsUpdate = true;
}

/* Piedras del terreno: guijarros repartidos por la hierba y unos pocos
   peñascos grandes que dan escala y rompen el horizonte. */
export function createRockField(scene, { pebbles, boulders, minR, maxR, seed, blocked, groundY }) {
  const geo = new THREE.IcosahedronGeometry(0.5, 0);
  const rng = makeRng(seed);
  const face = rockFace(2);
  const small = new THREE.InstancedMesh(geo, toonMaterial({ map: face, color: PALETTE.stone, flatShading: true }), pebbles);
  const big = new THREE.InstancedMesh(geo, toonMaterial({ map: rockFace(3), color: PALETTE.stoneDark, flatShading: true }), boulders);
  fill(small, pebbles, rng, blocked, groundY, minR * 0.4, maxR, 0.35, 1.1);
  fill(big, boulders, rng, blocked, groundY, minR, maxR, 2.2, 4.6);
  small.receiveShadow = true;
  big.castShadow = true;
  big.receiveShadow = true;
  scene.add(small);
  scene.add(big);
  return { small, big };
}
