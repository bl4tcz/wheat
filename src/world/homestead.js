import * as THREE from 'three';
import { PALETTE } from '../style/palette.js';
import { STYLE } from '../style/settings.js';
import { buildingMaterials } from './building-materials.js';
import { buildCottage } from './cottage.js';

/* Casa humilde pero a escala real: una planta alta de techo, 8,5 x 7 m. */
const HOUSE = { width: 8.5, depth: 7, wallH: 3.4, roofH: 4.6 };
const HEARTH_INTENSITY = 0.9;
const HEARTH_RANGE = 8;

function well(mats) {
  const group = new THREE.Group();
  const ring = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.25, 1.0, 8), mats.stone);
  ring.position.y = 0.5;
  ring.castShadow = true;
  ring.receiveShadow = true;
  group.add(ring);
  const water = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.05, 8), mats.dark);
  water.position.y = 0.85;
  group.add(water);
  for (const s of [-1, 1]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.2, 2.4, 0.2), mats.timber);
    post.position.set(s * 1.0, 1.7, 0);
    post.castShadow = true;
    group.add(post);
  }
  const beam = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.18, 0.18), mats.timber);
  beam.position.y = 2.85;
  group.add(beam);
  for (const s of [-1, 1]) {
    const slope = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.16, 1.5), mats.roof);
    slope.position.set(0, 3.2, s * 0.62);
    slope.rotation.x = s * 0.7;
    slope.castShadow = true;
    group.add(slope);
  }
  const bucket = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.5, 0.45), mats.plank);
  bucket.position.y = 2.2;
  group.add(bucket);
  return group;
}

function logPile(mats) {
  const group = new THREE.Group();
  const geometry = new THREE.CylinderGeometry(0.26, 0.26, 2.0, 6);
  for (const [x, y] of [[0, 0.26], [0.58, 0.26], [1.16, 0.26], [0.29, 0.78], [0.87, 0.78]]) {
    const log = new THREE.Mesh(geometry, mats.plank);
    log.position.set(x, y, 0);
    log.rotation.z = Math.PI / 2;
    log.castShadow = true;
    group.add(log);
  }
  return group;
}

export function createHomestead(scene, { x, z, rotY }) {
  const mats = buildingMaterials();
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  group.rotation.y = rotY;

  const cottage = buildCottage(mats, HOUSE);
  group.add(cottage.group);

  const hearth = new THREE.PointLight(PALETTE.window, HEARTH_INTENSITY, HEARTH_RANGE, STYLE.torch.decay);
  hearth.position.set(0, 2.4, HOUSE.depth / 2 + 1.8);
  group.add(hearth);

  const wellGroup = well(mats);
  wellGroup.position.set(-6.4, 0, 5.6);
  group.add(wellGroup);

  const pile = logPile(mats);
  pile.position.set(5.2, 0, 4.2);
  group.add(pile);

  for (const bx of [4.2, 5.4]) {
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 1.1, 8), mats.plank);
    barrel.position.set(bx, 0.55, 6.0);
    barrel.castShadow = true;
    group.add(barrel);
    const hoop = new THREE.Mesh(new THREE.CylinderGeometry(0.53, 0.53, 0.12, 8), mats.timber);
    hoop.position.set(bx, 0.75, 6.0);
    group.add(hoop);
  }

  scene.add(group);
  const chimney = new THREE.Vector3(cottage.chimneyX, cottage.chimneyTop, 0)
    .applyEuler(group.rotation).add(group.position);

  /* Huella maciza: tres círculos a lo largo de la casa más uno en el pozo.
     Se devuelven ya en coordenadas del mundo para que el juego los registre
     como sólidos sin saber nada de la rotación del grupo. */
  const cos = Math.cos(rotY);
  const sin = Math.sin(rotY);
  const toWorld = (lx, lz, r) => ({ x: x + lx * cos + lz * sin, z: z - lx * sin + lz * cos, r });
  const solids = [
    toWorld(-2.5, 0, 3.3), toWorld(0, 0, 3.3), toWorld(2.5, 0, 3.3),
    toWorld(-6.4, 5.6, 1.5),
  ];

  return { group, chimney, solids };
}
