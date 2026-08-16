import * as THREE from 'three';
import { flowerCanvas } from '../art/plant-art.js';
import { spriteTexture } from '../art/sprite-texture.js';
import { crossQuadGeometry } from './cross-quad.js';
import { plantMaterial } from './plant-material.js';
import { makeRng } from './rng.js';

const TRIES = 4;
const FLOWER_W = 0.34;
const FLOWER_H = 0.46;
const WIND = 0.55;
/* pétalo y corazón de cada variedad */
const KINDS = [
  ['#e8e2d0', '#e8c44a'],
  ['#e8c44a', '#a87a1e'],
  ['#d9584a', '#e8c44a'],
  ['#a87ad9', '#e8e2d0'],
];

/* Flores como sprites cruzados. Antes eran cajitas 3D y de lejos parecían
   escombros; con pixel art y contorno se leen como flores. */
export function createFlowerField(scene, wind, { count, minR, maxR, seed, blocked, groundY }) {
  const rng = makeRng(seed);
  const perKind = Math.ceil(count / KINDS.length);
  const meshes = KINDS.map(([petal, heart]) => {
    const mesh = new THREE.InstancedMesh(
      crossQuadGeometry(FLOWER_W, FLOWER_H),
      plantMaterial(spriteTexture(flowerCanvas(petal, heart)), wind, WIND),
      perKind,
    );
    mesh.frustumCulled = false;
    return mesh;
  });

  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const e = new THREE.Euler();
  const v3 = new THREE.Vector3();
  const scale = new THREE.Vector3();
  const filled = new Array(KINDS.length).fill(0);
  let placed = 0;

  for (let tries = 0; placed < count && tries < count * TRIES; tries++) {
    const angle = rng() * Math.PI * 2;
    const radius = minR + rng() * (maxR - minR);
    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius;
    if (blocked(x, z)) continue;
    const slot = placed % KINDS.length;
    if (filled[slot] >= perKind) { placed++; continue; }
    const size = 0.8 + rng() * 0.6;
    q.setFromEuler(e.set(0, rng() * Math.PI, 0));
    v3.set(x, groundY(x, z), z);
    scale.setScalar(size);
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
