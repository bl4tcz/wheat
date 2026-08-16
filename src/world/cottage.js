import * as THREE from 'three';
import { windowUnit, doorUnit, balconyUnit, gableFace, SIZES } from './cottage-parts.js';

const BASE_H = 0.7;
const EAVE = 0.6;
const SILL_UP = 1.15;

function gableRoof(width, depth, height, mats) {
  const shape = new THREE.Shape();
  const half = width / 2 + EAVE;
  shape.moveTo(-half, 0);
  shape.lineTo(half, 0);
  shape.lineTo(0, height);
  shape.closePath();
  const span = depth + EAVE * 2;
  const geometry = new THREE.ExtrudeGeometry(shape, { depth: span, bevelEnabled: false });
  geometry.translate(0, 0, -span / 2);
  const mesh = new THREE.Mesh(geometry, mats.roof);
  mesh.castShadow = true;
  return mesh;
}

/* Sólo fachada y laterales: la trasera nunca se ve y cada hueco cuesta. */
function addWindows(group, mats, { width, depth, y, count, simple }) {
  const step = width / (count + 1);
  for (let i = 1; i <= count; i++) {
    const front = windowUnit(mats, simple);
    front.position.set(-width / 2 + i * step, y, depth / 2 + 0.08);
    group.add(front);
  }
  for (const side of [-1, 1]) {
    const lateral = windowUnit(mats, simple);
    lateral.position.set((side * width) / 2 + side * 0.08, y, 0);
    lateral.rotation.y = (side * Math.PI) / 2;
    group.add(lateral);
  }
}

/* Casa de entramado a escala real: zócalo de piedra, planta baja de Fachwerk,
   piso alto en voladizo, tejado muy empinado de teja y hastial de yeso.
   Con el ojo del jugador a 1,7 m, la puerta mide 2,15 y el caballete llega a
   11 m en las de dos plantas. */
export function buildCottage(mats, { width, depth, wallH, upperH = 0, roofH, balcony = false, simple = false }) {
  const group = new THREE.Group();
  const jetty = upperH > 0 ? 0.35 : 0;

  const base = new THREE.Mesh(new THREE.BoxGeometry(width + 0.3, BASE_H, depth + 0.3), mats.stone);
  base.position.y = BASE_H / 2;
  base.castShadow = true;
  base.receiveShadow = true;
  group.add(base);

  const ground = new THREE.Mesh(new THREE.BoxGeometry(width, wallH, depth), mats.wall);
  ground.position.y = BASE_H + wallH / 2;
  ground.castShadow = true;
  ground.receiveShadow = true;
  group.add(ground);
  addWindows(group, mats, { width, depth, y: BASE_H + SILL_UP + SIZES.WINDOW.h / 2, count: 2, simple });

  const door = doorUnit(mats);
  door.position.set(width * 0.28, BASE_H, depth / 2 + 0.09);
  group.add(door);

  let top = BASE_H + wallH;
  let roofWidth = width;
  let roofDepth = depth;
  if (upperH > 0) {
    const upper = new THREE.Mesh(new THREE.BoxGeometry(width + jetty * 2, upperH, depth + jetty * 2), mats.wall);
    upper.position.y = top + upperH / 2;
    upper.castShadow = true;
    group.add(upper);
    const beam = new THREE.Mesh(new THREE.BoxGeometry(width + jetty * 2 + 0.2, 0.22, depth + jetty * 2 + 0.2), mats.timber);
    beam.position.y = top + 0.11;
    group.add(beam);
    addWindows(group, mats, { width: width + jetty * 2, depth: depth + jetty * 2, y: top + upperH * 0.55, count: 2, simple });
    top += upperH;
    roofWidth = width + jetty * 2;
    roofDepth = depth + jetty * 2;
    if (balcony) {
      const deck = balconyUnit(mats, roofWidth * 0.7);
      deck.position.set(0, top - upperH + 0.2, roofDepth / 2 + 0.55);
      group.add(deck);
    }
  }

  const roof = gableRoof(roofWidth, roofDepth, roofH, mats);
  roof.position.y = top;
  group.add(roof);
  for (const side of [-1, 1]) {
    const gable = new THREE.Mesh(gableFace(roofWidth, roofH), mats.gable);
    gable.position.set(0, top, (side * roofDepth) / 2 + side * 0.02);
    gable.rotation.y = side > 0 ? 0 : Math.PI;
    group.add(gable);
  }

  const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.7, roofH * 0.9, 0.7), mats.stone);
  chimney.position.set(roofWidth * 0.3, top + roofH * 0.6, 0);
  chimney.castShadow = true;
  group.add(chimney);

  return { group, ridge: top + roofH, chimneyTop: top + roofH * 1.05, chimneyX: roofWidth * 0.3 };
}
