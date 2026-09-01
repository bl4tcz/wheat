import * as THREE from 'three';
import { VILLAGE_SHIFT } from '../config.js';
import { PALETTE } from '../style/palette.js';
import { buildingMaterials } from './building-materials.js';
import { buildCottage } from './cottage.js';
import { makeRng } from './rng.js';

const FLICKER_SPEED = 2.2;
const FLICKER_DEPTH = 0.24;
const CHIMNEY_RATE = 0.8;
const CHIMNEY_PUFFS = 3;   // menos que las máquinas: cada bocanada es un draw call

/* Plantas altas y tejados muy empinados: la aldea es de casas de dos alturas
   con balcón, no de cabañas. */
function plan(rng) {
  const twoStorey = rng() > 0.35;
  return {
    width: 7 + rng() * 2.4,
    depth: 6.2 + rng() * 1.8,
    wallH: 3.2,
    upperH: twoStorey ? 2.9 : 0,
    roofH: 4.2 + rng() * 1.1,
    balcony: twoStorey && rng() > 0.4,
    simple: true,
  };
}

function marketStall(mats, rng) {
  const group = new THREE.Group();
  const width = 2.6 + rng() * 1.2;
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.2, 0.14), mats.timber);
      post.position.set((sx * width) / 2, 1.1, sz * 0.9);
      group.add(post);
    }
  }
  const table = new THREE.Mesh(new THREE.BoxGeometry(width, 0.14, 1.8), mats.plank);
  table.position.y = 1.0;
  group.add(table);
  for (const s of [-1, 1]) {
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(width + 0.5, 0.12, 1.3), mats.roof);
    canopy.position.set(0, 2.35, s * 0.55);
    canopy.rotation.x = s * 0.5;
    group.add(canopy);
  }
  return group;
}

/* Huecos donde se sientan las casas: esquinas de la plaza, los flancos de las
   calles de roca y el cierre sur de la plaza. Cada trío es [x, z, rot] en
   base; el jitter y el detalle de cada casa salen de la semilla. El cuarto
   número es si su chimenea humea: sólo la corona de casas que enmarca la
   plaza — cada bocanada es un draw call, y las casas de atrás no se notan. */
const SLOTS = [
  [-12.5, -25, 1.95, 1], [12.5, -25, -1.95, 1],
  [-14, -33, 1.77, 1], [14, -33, -1.77, 1],
  [-16.5, -41, 1.57, 1], [16.5, -41, -1.57, 1],
  [-13.5, -49, 1.57, 0], [13.5, -49, -1.57, 0],
  [-17, -56, 1.57, 0], [17, -56, -1.57, 0],
  [-4.5, -38.5, 2.63, 1], [4.5, -38.5, -2.63, 1],
  [-10, -62, 0.15, 0], [10, -62, -0.15, 0],
];

/* Los puestos callejeros de madera, mirando a su calle de roca. */
const STREET_STALLS = [
  [-12.3, -33, Math.PI / 2], [-12.3, -44, Math.PI / 2],
  [12.3, -33, -Math.PI / 2], [12.3, -44, -Math.PI / 2],
];

/* Aldea a los pies del castillo: una plaza empedrada con el mercado, casas
   orgánicas alrededor y humo en cada chimenea. Las ventanas laten con fases
   distintas para que se sienta habitada sin gastar ni una luz real. */
export function createVillage(scene, { smoke, groundY, seed }) {
  const mats = buildingMaterials();
  const rng = makeRng(seed);
  const lit = [];

  for (const [bx, bz, brot, humo] of SLOTS) {
    const x = bx + (rng() - 0.5) * 1.6;
    // la aldea se aparta al norte con la granja (historia 36)
    const z = bz - VILLAGE_SHIFT + (rng() - 0.5) * 1.6;
    const rot = brot + (rng() - 0.5) * 0.3;
    const spec = plan(rng);
    // material de brillo propio por casa: cada ventana late a su ritmo
    const glow = new THREE.MeshBasicMaterial({ color: PALETTE.pane });
    const built = buildCottage({ ...mats, glow }, spec);
    built.group.position.set(x, groundY(x, z), z);
    built.group.rotation.y = rot;
    scene.add(built.group);
    lit.push({ glow, base: new THREE.Color(PALETTE.pane), phase: rng() * 6.28 });
    if (humo) {
      // la chimenea está en (chimneyX, chimneyTop, 0) local: se rota con la casa
      const cx = x + built.chimneyX * Math.cos(rot);
      const cz = z - built.chimneyX * Math.sin(rot);
      smoke.add(cx, groundY(x, z) + built.chimneyTop, cz, CHIMNEY_RATE, () => true, CHIMNEY_PUFFS);
    }
  }

  for (const [x, sz, rot] of STREET_STALLS) {
    const z = sz - VILLAGE_SHIFT;   // apartados al norte con la aldea
    const stall = marketStall(mats, rng);
    stall.position.set(x, groundY(x, z), z);
    stall.rotation.y = rot;
    scene.add(stall);
  }

  return {
    update(time) {
      for (const house of lit) {
        const k = 1 - FLICKER_DEPTH * (0.5 + 0.5 * Math.sin(time * FLICKER_SPEED + house.phase));
        house.glow.color.setRGB(house.base.r * k, house.base.g * k, house.base.b * k);
      }
    },
  };
}