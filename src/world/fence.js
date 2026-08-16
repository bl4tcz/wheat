import * as THREE from 'three';
import { toonMaterial } from '../materials/toon-material.js';
import { timberBeam } from '../art/building-art.js';

const POST = 0.14;
const HEIGHT = 1.05;
const RAIL_Y = [0.45, 0.82];

/* Valla de la granja instanciada: con la parcela grande son cientos de
   postes, y uno a uno serían cientos de draw calls. */
export function createFarmFence(scene, half, step, gateHalf) {
  const perSide = Math.floor((half * 2) / step) + 1;
  const posts = perSide * 4;
  const rails = perSide * 4 * RAIL_Y.length;
  const mat = toonMaterial({ map: timberBeam(1, 2) });
  const postMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(POST, HEIGHT, POST), mat, posts);
  const railMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(step, 0.08, 0.06), mat, rails);
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const e = new THREE.Euler();
  const v = new THREE.Vector3();
  const one = new THREE.Vector3(1, 1, 1);
  let p = 0;
  let r = 0;

  for (let k = 0; k < perSide; k++) {
    const s = -half + k * step;
    const sides = [
      { x: s, z: -half, rot: 0 },
      { x: s, z: half, rot: 0 },
      { x: -half, z: s, rot: Math.PI / 2 },
      { x: half, z: s, rot: Math.PI / 2 },
    ];
    for (const side of sides) {
      // hueco de la portilla norte: por ahí sale el camino al reino
      if (side.z === -half && Math.abs(side.x) < gateHalf) continue;
      q.setFromEuler(e.set(0, side.rot, 0));
      v.set(side.x, HEIGHT / 2, side.z);
      m.compose(v, q, one);
      postMesh.setMatrixAt(p++, m);
      for (const y of RAIL_Y) {
        const dx = side.rot === 0 ? step / 2 : 0;
        const dz = side.rot === 0 ? 0 : step / 2;
        v.set(side.x + dx, y, side.z + dz);
        m.compose(v, q, one);
        railMesh.setMatrixAt(r++, m);
      }
    }
  }
  postMesh.count = p;
  railMesh.count = r;
  postMesh.instanceMatrix.needsUpdate = true;
  railMesh.instanceMatrix.needsUpdate = true;
  postMesh.castShadow = true;
  railMesh.castShadow = true;
  scene.add(postMesh);
  scene.add(railMesh);
  return { postMesh, railMesh };
}
