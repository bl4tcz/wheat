import * as THREE from 'three';
import { grassTuftCanvas } from '../art/plant-art.js';
import { spriteTexture } from '../art/sprite-texture.js';
import { crossQuadGeometry } from './cross-quad.js';
import { plantMaterial } from './plant-material.js';
import { makeRng } from './rng.js';

const VARIANTS = 3;
const TUFT_W = 0.85;
const TUFT_H = 0.62;
const WIND = 0.5;
const TRIES = 5;

/* Matas de hierba como planos cruzados con pixel art, no como conos 3D: es lo
   que hace que el prado se lea igual que las criaturas y no como geometría
   suelta encima del suelo. */
export function createGrassField(scene, wind, { count, spread, seed, blocked, groundY }) {
  const rng = makeRng(seed);
  const perVariant = Math.ceil(count / VARIANTS);
  const meshes = [];

  for (let v = 0; v < VARIANTS; v++) {
    const map = spriteTexture(grassTuftCanvas(seed + v * 17));
    const mesh = new THREE.InstancedMesh(
      crossQuadGeometry(TUFT_W, TUFT_H),
      plantMaterial(map, wind, WIND),
      perVariant,
    );
    mesh.frustumCulled = false;
    meshes.push(mesh);
  }

  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const e = new THREE.Euler();
  const v3 = new THREE.Vector3();
  const scale = new THREE.Vector3();
  const filled = new Array(VARIANTS).fill(0);
  let placed = 0;

  for (let tries = 0; placed < count && tries < count * TRIES; tries++) {
    const x = (rng() - 0.5) * spread;
    const z = (rng() - 0.5) * spread;
    if (blocked(x, z)) continue;
    const slot = placed % VARIANTS;
    if (filled[slot] >= perVariant) { placed++; continue; }
    const size = 0.7 + rng() * 0.9;
    q.setFromEuler(e.set(0, rng() * Math.PI, 0));
    v3.set(x, groundY(x, z), z);
    scale.set(size, size * (0.8 + rng() * 0.5), size);
    m.compose(v3, q, scale);
    meshes[slot].setMatrixAt(filled[slot]++, m);
    placed++;
  }

  meshes.forEach((mesh, i) => {
    mesh.count = filled[i];
    mesh.instanceMatrix.needsUpdate = true;
    scene.add(mesh);
  });
  return meshes;
}
