import * as THREE from 'three';
import { treeCanvas, TREE_VARIANTS, TREE_QUAD } from '../art/tree-art.js';
import { spriteTexture } from '../art/sprite-texture.js';
import { uprightQuad } from './upright-quad.js';
import { billboardMaterial } from './billboard-material.js';
import { makeRng } from './rng.js';

const TRIES_PER_TREE = 6;
const WIND = 0.015;
const SPARE = 8;

/* Pinar de sprites: un plano por árbol que gira hacia la cámara, como los
   animales. Con planos cruzados se veía el aspa desde ciertos ángulos. */
export function createTreeField(scene, wind, { count, minR, maxR, seed, blocked, groundY }) {
  const capacity = Math.ceil(count / TREE_VARIANTS) + SPARE;
  const slots = [];
  for (let v = 0; v < TREE_VARIANTS; v++) {
    const map = spriteTexture(treeCanvas(v, seed + v * 37 + 11));
    const mesh = new THREE.InstancedMesh(
      uprightQuad(TREE_QUAD.width, TREE_QUAD.height),
      billboardMaterial(map, wind, WIND),
      capacity,
    );
    mesh.frustumCulled = false;
    slots.push({ mesh, filled: 0 });
  }

  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const v3 = new THREE.Vector3();
  const s = new THREE.Vector3();
  const rng = makeRng(seed);
  let placed = 0;

  for (let tries = 0; placed < count && tries < count * TRIES_PER_TREE; tries++) {
    const angle = rng() * Math.PI * 2;
    const radius = minR + rng() * (maxR - minR);
    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius;
    if (blocked(x, z)) continue;
    const slot = slots[placed % TREE_VARIANTS];
    if (slot.filled >= capacity) { placed++; continue; }
    const scale = 0.72 + rng() * 0.75;
    // la rotación no importa: el billboard reorienta el plano cada cuadro
    v3.set(x, groundY(x, z), z);
    s.set(scale * (0.88 + rng() * 0.28), scale, scale);
    m.compose(v3, q, s);
    slot.mesh.setMatrixAt(slot.filled++, m);
    placed++;
  }

  for (const slot of slots) {
    slot.mesh.count = slot.filled;
    slot.mesh.instanceMatrix.needsUpdate = true;
    scene.add(slot.mesh);
  }
  return slots.map((slot) => slot.mesh);
}
