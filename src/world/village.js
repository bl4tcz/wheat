import * as THREE from 'three';
import { PALETTE } from '../style/palette.js';
import { buildingMaterials } from './building-materials.js';
import { buildCottage } from './cottage.js';
import { makeRng } from './rng.js';

const ROW_GAP = 11;
const LANE_GAP = 11;
const FLICKER_SPEED = 2.2;
const FLICKER_DEPTH = 0.24;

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

/* Aldea a los pies del castillo. Las ventanas laten con fases distintas para
   que se sienta habitada sin gastar ni una luz real. */
export function createVillage(scene, { z, houses, roadHalf, seed, groundY }) {
  const mats = buildingMaterials();
  const rng = makeRng(seed);
  const lit = [];

  for (let i = 0; i < houses; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const lane = Math.floor(i / 2) % 2;      // hilera pegada al camino o detrás
    const row = Math.floor(i / 4);
    const spec = plan(rng);
    // material de brillo propio por casa: cada ventana late a su ritmo
    const glow = new THREE.MeshBasicMaterial({ color: PALETTE.pane });
    const built = buildCottage({ ...mats, glow }, spec);
    const px = side * (roadHalf + 6.5 + lane * LANE_GAP + rng() * 2);
    const pz = z - row * ROW_GAP - rng() * 3;
    built.group.position.set(px, groundY(px, pz), pz);
    built.group.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2;
    scene.add(built.group);
    lit.push({ glow, base: new THREE.Color(PALETTE.pane), phase: rng() * 6.28 });
  }

  for (let i = 0; i < 4; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const stall = marketStall(mats, rng);
    const px = side * (roadHalf + 2.2);
    const pz = z - i * 9 - 3;
    stall.position.set(px, groundY(px, pz), pz);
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
