import * as THREE from 'three';
import { PALETTE } from '../style/palette.js';
import { spriteTexture } from '../art/sprite-texture.js';
import { vmSkinCanvas, vmSleeveCanvas, vmWoodCanvas, vmMetalCanvas, vmBrassCanvas } from '../art/viewmodel-art.js';

/* Viewmodel de silueta simple, anclado al tercio inferior derecho. Con FOV 95
   todo se ve más pequeño: por eso el conjunto va escalado. Los materiales van
   en albedo puro con textura (MeshBasicMaterial): pegado a la cámara, cualquier
   antorcha cercana lo reventaría a blanco con material iluminado. El relieve
   de las texturas está horneado (ver viewmodel-art.js): la luz no le llega. */

/* Layout del conjunto, con nombre para que no se repita el número mágico. */
const ROOT_POS = { x: 0.32, y: -0.54, z: -0.86 };
const ROOT_SCALE = 0.70;
const ARM_POS = { x: 0.20, y: -0.10, z: 0.16 };

/* Los materiales se construyen una vez por partida: la mano, el puño y cada
   herramienta comparten su textura con su tinte. */
function vmMaterials() {
  const tinted = (color, canvas) => new THREE.MeshBasicMaterial({ map: spriteTexture(canvas), color });
  return {
    skin: tinted(PALETTE.vmSkin, vmSkinCanvas()),
    cloth: tinted(PALETTE.vmCloth, vmSleeveCanvas()),
    wood: tinted(PALETTE.vmWood, vmWoodCanvas()),
    metal: tinted(PALETTE.vmMetal, vmMetalCanvas()),
    brass: tinted(PALETTE.brass, vmBrassCanvas()),
  };
}

function box(w, h, d, mat, x, y, z, rx = 0, ry = 0, rz = 0) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  m.rotation.set(rx, ry, rz);
  return m;
}

export function buildViewmodel(camera) {
  const mats = vmMaterials();
  const vm = { tools: {} };
  const root = new THREE.Group();
  camera.add(root);
  root.position.set(ROOT_POS.x, ROOT_POS.y, ROOT_POS.z);
  root.scale.setScalar(ROOT_SCALE);
  vm.root = root;

  const arm = new THREE.Group();
  arm.position.set(ARM_POS.x, ARM_POS.y, ARM_POS.z);
  root.add(arm);
  vm.arm = arm;

  arm.add(box(0.13, 0.13, 0.44, mats.cloth, -0.04, 0, 0.18));
  const hand = new THREE.Group();
  hand.position.set(-0.04, 0, -0.14);
  arm.add(hand);
  hand.add(box(0.15, 0.14, 0.16, mats.skin, 0, 0, 0));

  const scythe = new THREE.Group();
  scythe.rotation.z = -0.16;
  scythe.add(box(0.08, 0.08, 1.1, mats.wood, 0, 0, -0.45));
  scythe.add(box(0.78, 0.09, 0.20, mats.metal, -0.32, -0.04, -0.94, 0, 0.5));
  scythe.add(box(0.26, 0.09, 0.14, mats.metal, -0.68, -0.04, -0.76, 0, 0.95));
  hand.add(scythe);
  vm.tools.scythe = scythe;

  const hoe = new THREE.Group();
  hoe.add(box(0.07, 0.07, 0.9, mats.wood, 0, 0, -0.34));
  hoe.add(box(0.30, 0.07, 0.22, mats.metal, 0, -0.07, -0.74, 0.5));
  hand.add(hoe);
  vm.tools.hoe = hoe;

  const pouch = box(0.26, 0.24, 0.22, mats.brass, 0, -0.03, -0.18);
  hand.add(pouch);
  vm.tools.pouch = pouch;

  vm.setTool = (name) => { for (const k in vm.tools) vm.tools[k].visible = (k === name); vm.cur = name; };
  vm.setTool('scythe');
  return vm;
}