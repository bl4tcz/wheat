import * as THREE from 'three';
import { toonMaterial } from '../materials/toon-material.js';
import { timberBeam } from '../art/building-art.js';
import { makeRng } from './rng.js';

const TRIES_PER_LOG = 5;
const LOG_R = 0.32;
const LOG_LEN = 3.4;
const STUMP_H = 0.7;

/* Troncos caídos y tocones: restos de tala que rompen la horizontal del prado
   y dan sensación de bosque trabajado, no de decorado. */
export function createLogField(scene, { logs, stumps, minR, maxR, seed, blocked, groundY }) {
  const bark = toonMaterial({ map: timberBeam(2, 1), flatShading: true });
  const fallen = new THREE.InstancedMesh(new THREE.CylinderGeometry(LOG_R, LOG_R * 0.8, LOG_LEN, 5), bark, logs);
  const cut = new THREE.InstancedMesh(new THREE.CylinderGeometry(LOG_R * 1.3, LOG_R * 1.5, STUMP_H, 5), bark, stumps);
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const e = new THREE.Euler();
  const v = new THREE.Vector3();
  const one = new THREE.Vector3(1, 1, 1);
  const rng = makeRng(seed);

  const scatter = (mesh, count, lying) => {
    let n = 0;
    for (let tries = 0; n < count && tries < count * TRIES_PER_LOG; tries++) {
      const angle = rng() * Math.PI * 2;
      const radius = minR + rng() * (maxR - minR);
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;
      if (blocked(x, z)) continue;
      // tumbado: el cilindro nace en pie, así que se gira 90° sobre X
      e.set(lying ? Math.PI / 2 : 0, rng() * 6, lying ? rng() * 0.2 : 0);
      q.setFromEuler(e);
      v.set(x, (lying ? LOG_R : STUMP_H / 2) + groundY(x, z), z);
      m.compose(v, q, one);
      mesh.setMatrixAt(n++, m);
    }
    mesh.count = n;
    mesh.instanceMatrix.needsUpdate = true;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    scene.add(mesh);
  };

  scatter(fallen, logs, true);
  scatter(cut, stumps, false);
  return { fallen, cut };
}
