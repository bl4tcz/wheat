import * as THREE from 'three';
import { VILLAGE_SHIFT } from '../config.js';
import { toonMaterial } from '../materials/toon-material.js';
import { cobble } from '../art/building-art.js';

/* La plaza empedrada a la entrada del pueblo y las calles de roca que se
   desgajan del camino real: ahí se asienta el mercado y se alinean las casas.
   Mismo adoquín que el camino (cobble) para que toda la aldea hable el mismo
   material; la plaza queda un pelo por encima de la cinta del camino para que
   los dos planos no peleen al cruzarse. */

const PAVED = 0.06;      // altura de la plaza sobre el suelo
const STREET_H = 0.05;   // altura de las calles laterales
/* La z se aparta al norte con la aldea (VILLAGE_SHIFT) al crecer la granja. */
const PLAZA = { x: 0, z: -30 - VILLAGE_SHIFT, halfW: 10, halfD: 6 };
const SIDE = 11;         // eje de las calles que corren paralelas al camino
const STREET_W = 2.6;
const STREET_FROM = -29 - VILLAGE_SHIFT;
const STREET_TO = -59 - VILLAGE_SHIFT;

function strip(mat, x, z, width, length) {
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, length), mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(x, STREET_H, z);
  mesh.receiveShadow = true;
  return mesh;
}

export function createPlaza(scene) {
  const mat = toonMaterial({ map: cobble(10, 6) });
  const plaza = new THREE.Mesh(
    new THREE.PlaneGeometry(PLAZA.halfW * 2, PLAZA.halfD * 2),
    mat,
  );
  plaza.rotation.x = -Math.PI / 2;
  plaza.position.set(PLAZA.x, PAVED, PLAZA.z);
  plaza.receiveShadow = true;
  scene.add(plaza);

  const streetMat = toonMaterial({ map: cobble(STREET_W / 2, (STREET_FROM - STREET_TO) / 2) });
  const length = STREET_FROM - STREET_TO;
  const center = (STREET_FROM + STREET_TO) / 2;
  scene.add(strip(streetMat, -SIDE, center, STREET_W, length));
  scene.add(strip(streetMat, SIDE, center, STREET_W, length));
}