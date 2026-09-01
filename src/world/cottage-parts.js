import * as THREE from 'three';

const WINDOW = { w: 0.9, h: 1.15, frame: 0.12, shutter: 0.42 };
const DOOR = { w: 1.15, h: 2.15 };
const RAIL_H = 0.95;

/* Ventana con marco, cristal encendido y contraventanas de madera abiertas:
   el detalle que más dice "Colonia Tovar" después del entramado.
   `simple` deja sólo el cristal: la aldea se ve de lejos y cada ventana
   completa son seis mallas más por hueco que no se notan a esa distancia. */
export function windowUnit(mats, simple = false) {
  if (simple) {
    const pane = new THREE.Mesh(new THREE.BoxGeometry(WINDOW.w, WINDOW.h, 0.1), mats.glow);
    pane.position.z = 0.05;
    return pane;
  }
  const group = new THREE.Group();
  const frame = new THREE.Mesh(
    new THREE.BoxGeometry(WINDOW.w + WINDOW.frame, WINDOW.h + WINDOW.frame, 0.14),
    mats.timber,
  );
  group.add(frame);
  const pane = new THREE.Mesh(new THREE.BoxGeometry(WINDOW.w, WINDOW.h, 0.1), mats.glow);
  pane.position.z = 0.05;
  group.add(pane);
  if (simple) return group;
  const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.07, WINDOW.h, 0.12), mats.timber);
  mullion.position.z = 0.06;
  group.add(mullion);
  for (const side of [-1, 1]) {
    const shutter = new THREE.Mesh(new THREE.BoxGeometry(WINDOW.shutter, WINDOW.h + WINDOW.frame, 0.09), mats.plank);
    shutter.position.set(side * (WINDOW.w / 2 + WINDOW.shutter / 2 + 0.06), 0, 0.1);
    shutter.rotation.y = side * -0.45;
    group.add(shutter);
  }
  const sill = new THREE.Mesh(new THREE.BoxGeometry(WINDOW.w + 0.45, 0.12, 0.3), mats.timber);
  sill.position.set(0, -(WINDOW.h / 2 + 0.12), 0.08);
  group.add(sill);
  return group;
}

export function doorUnit(mats) {
  const group = new THREE.Group();
  const leaf = new THREE.Mesh(new THREE.BoxGeometry(DOOR.w, DOOR.h, 0.16), mats.plank);
  leaf.position.y = DOOR.h / 2;
  group.add(leaf);
  for (const y of [DOOR.h * 0.25, DOOR.h * 0.75]) {
    const band = new THREE.Mesh(new THREE.BoxGeometry(DOOR.w, 0.12, 0.19), mats.timber);
    band.position.y = y;
    group.add(band);
  }
  const lintel = new THREE.Mesh(new THREE.BoxGeometry(DOOR.w + 0.4, 0.2, 0.22), mats.timber);
  lintel.position.y = DOOR.h + 0.1;
  group.add(lintel);
  return group;
}

/* Balcón corrido de madera con balaustres, típico del piso alto. */
export function balconyUnit(mats, width) {
  const group = new THREE.Group();
  const floor = new THREE.Mesh(new THREE.BoxGeometry(width, 0.16, 1.1), mats.plank);
  group.add(floor);
  const rail = new THREE.Mesh(new THREE.BoxGeometry(width, 0.14, 0.14), mats.timber);
  rail.position.set(0, RAIL_H, 0.5);
  group.add(rail);
  const count = 5;
  for (let i = 0; i <= count; i++) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.1, RAIL_H, 0.1), mats.timber);
    post.position.set(-width / 2 + (i * width) / count, RAIL_H / 2, 0.5);
    group.add(post);
  }
  for (const side of [-1, 1]) {
    const end = new THREE.Mesh(new THREE.BoxGeometry(0.12, RAIL_H, 1.1), mats.timber);
    end.position.set((side * width) / 2, RAIL_H / 2, 0);
    group.add(end);
  }
  return group;
}

/* Triángulo del hastial. Se dibuja aparte del tejado para que lleve yeso y no
   teja, que es como se ve en las fachadas reales. */
export function gableFace(width, height) {
  const geometry = new THREE.BufferGeometry();
  const half = width / 2;
  geometry.setAttribute('position', new THREE.Float32BufferAttribute([-half, 0, 0, half, 0, 0, 0, height, 0], 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0.5, 1], 2));
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1], 3));
  return geometry;
}

export const SIZES = { WINDOW, DOOR };
