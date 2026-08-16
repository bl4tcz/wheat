import * as THREE from 'three';
import { toonMaterial } from '../materials/toon-material.js';
import { PALETTE } from '../style/palette.js';
import { masonry } from '../art/material-art.js';
import { roofTile } from '../art/building-art.js';

/* Escala real: muralla de 12 m, torres de 20 y torreón de 34. Con el jugador
   a 1,7 m de ojo, el castillo tiene que imponer desde la granja. */
const WALL_H = 12;
const WALL_LEN = 34;
const TOWER_R = 4.2;
const TOWER_H = 20;
const KEEP = { w: 16, h: 34, d: 16 };
const MERLON_GAP = 3.4;

function makeMaterials() {
  return {
    stone: toonMaterial({ map: masonry(4, 2), flatShading: true }),
    roof: toonMaterial({ map: roofTile(0.5, 0.5), flatShading: true }),
    glow: new THREE.MeshBasicMaterial({ color: PALETTE.window }),
    beacon: new THREE.MeshBasicMaterial({ color: PALETTE.danger, fog: false }),
  };
}

function tower(mats, x, z, height) {
  const group = new THREE.Group();
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(TOWER_R, TOWER_R * 1.18, height, 8), mats.stone);
  shaft.position.y = height / 2;
  shaft.castShadow = true;
  shaft.receiveShadow = true;
  group.add(shaft);
  const corbel = new THREE.Mesh(new THREE.CylinderGeometry(TOWER_R * 1.25, TOWER_R * 1.05, 1.1, 8), mats.stone);
  corbel.position.y = height + 0.55;
  group.add(corbel);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(TOWER_R * 1.5, TOWER_R * 2.6, 8), mats.roof);
  roof.position.y = height + TOWER_R * 1.5;
  roof.castShadow = true;
  group.add(roof);
  const beacon = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.9, 0.9), mats.beacon);
  beacon.position.y = height + TOWER_R * 2.9;
  group.add(beacon);
  for (let row = 0; row < 3; row++) {
    for (const s of [-1, 1]) {
      const win = new THREE.Mesh(new THREE.BoxGeometry(0.6, 1.4, 0.6), mats.glow);
      win.position.set(s * TOWER_R * 0.95, height * 0.3 + row * 5, 0);
      group.add(win);
    }
  }
  group.position.set(x, 0, z);
  return group;
}

function crenellations(mats, height) {
  const group = new THREE.Group();
  for (let x = -WALL_LEN; x <= WALL_LEN; x += MERLON_GAP) {
    const merlon = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.8, 2.6), mats.stone);
    merlon.position.set(x, height + 0.9, 0);
    group.add(merlon);
  }
  return group;
}

export function createCastle(scene, { z, gateHalf }) {
  const mats = makeMaterials();
  const group = new THREE.Group();
  group.position.set(0, 0, z);
  const gate = Math.max(gateHalf, 4.5);

  for (const s of [-1, 1]) {
    const span = WALL_LEN - gate;
    const wall = new THREE.Mesh(new THREE.BoxGeometry(span, WALL_H, 3.2), mats.stone);
    wall.position.set(s * (gate + span / 2), WALL_H / 2, 0);
    wall.castShadow = true;
    wall.receiveShadow = true;
    group.add(wall);
    group.add(tower(mats, s * gate, 0, TOWER_H));
    group.add(tower(mats, s * WALL_LEN, 0, TOWER_H - 3));
  }
  group.add(crenellations(mats, WALL_H));

  const lintel = new THREE.Mesh(new THREE.BoxGeometry(gate * 2, 3, 3.2), mats.stone);
  lintel.position.set(0, WALL_H - 1.5, 0);
  group.add(lintel);
  const arch = new THREE.Mesh(new THREE.BoxGeometry(gate * 2 - 1.4, WALL_H - 3, 0.5), mats.glow);
  arch.position.set(0, (WALL_H - 3) / 2, -1.5);
  group.add(arch);

  const keep = new THREE.Mesh(new THREE.BoxGeometry(KEEP.w, KEEP.h, KEEP.d), mats.stone);
  keep.position.set(0, KEEP.h / 2, -22);
  keep.castShadow = true;
  group.add(keep);
  const keepRoof = new THREE.Mesh(new THREE.ConeGeometry(KEEP.w * 0.9, 11, 4), mats.roof);
  keepRoof.position.set(0, KEEP.h + 5.5, -22);
  keepRoof.rotation.y = Math.PI / 4;
  keepRoof.castShadow = true;
  group.add(keepRoof);
  for (let row = 0; row < 5; row++) {
    for (const s of [-1, 0, 1]) {
      const win = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.8, 0.5), mats.glow);
      win.position.set(s * 4.8, 6 + row * 6, -22 + KEEP.d / 2);
      group.add(win);
    }
  }
  group.add(tower(mats, -KEEP.w, -30, KEEP.h - 6));
  group.add(tower(mats, KEEP.w, -30, KEEP.h - 6));

  scene.add(group);
  return group;
}
