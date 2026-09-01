import * as THREE from 'three';
import { PALETTE } from '../style/palette.js';
import { toonMaterial } from '../materials/toon-material.js';
import { buildingMaterials } from './building-materials.js';
import { timberBeam } from '../art/building-art.js';
import { pasteleriaAwning } from '../art/material-art.js';
import { makeCintaModelo } from './cinta-modelos.js';
import { makeRng } from './rng.js';
import { buildPasteleroSprite, pasteleroFrames } from './pastelero-sprite.js';

/* La pastelería: un puesto de entramado hermano de la panadería, más ancho y
   con el color de la repostería. La fachada abierta mira a la granja: un
   escaparate con tartas a un lado, el mostrador donde un pastelero decora con
   la manga, el horno al fondo encendido y el otro pastelero llevando tartas.
   Trabajan cuando la máquina hornea y se quedan quietos cuando para, el mismo
   lenguaje que el humo apagado. Los relieves (escaparate, cartel, toldo
   festoneado, jambs del horno, cornisa) son geometría que sobresale de verdad,
   no calcos planos. */

const GNOME_H = 0.78;          // los duendes del interior, como los de la panadería
const SILL_Y = 0.67;           // cima del mostrador: esconde las piernas, no el tronco

/* Geometría del tejado a dos aguas, idéntica a la de la panadería. El alero
   descansa en el tope de los muros (1.95) y la cumbrera queda en z=0; los
   muros laterales son hastiales que suben hasta el plano del techo, así el
   tejado no flota sobre ellos. */
const SLAB_DEPTH = 1.24;       // 1.04 / cos(0.58): vuelo del alero en z≈±1.04
const SLAB_CY = 2.38;          // alero (bajo) en 1.95, cumbrera (alto) en ~2.72
const SLAB_CZ = 0.52;          // alero en z≈1.04, cumbrera en z=0
const RIDGE_UNDER = 2.63;      // bajo del techo en la cumbrera: el tope del hastial

/* Materiales propios del puesto (el entramado, la teja y la piedra son los de
   la aldea, compartidos en building-materials.js). Se cachean: makePasteleriaMesh
   se llama en cada colocación y en cada previsualización. */
let pasteleriaMats = null;
function pasteleriaMaterials() {
  if (pasteleriaMats) return pasteleriaMats;
  pasteleriaMats = {
    madera: toonMaterial({ map: timberBeam(1, 2), color: PALETTE.woodCold }),
    maderaOscura: toonMaterial({ color: PALETTE.woodDark, flatShading: true }),
    toldo: toonMaterial({ map: pasteleriaAwning(2), flatShading: true }),
    horno: new THREE.MeshBasicMaterial({ color: PALETTE.oven }),
    brasa: new THREE.MeshBasicMaterial({ color: PALETTE.ember }),
  };
  return pasteleriaMats;
}

/* Una tarta de las cintas, lista para el escaparate: comparte el modelo y los
   materiales de la tarta que viaja, así la vitrina enseña exactamente lo que
   la pastelería hornea. */
function tarta() {
  const m = makeCintaModelo('tarta');
  return new THREE.Mesh(m.geometry, m.materials);
}

function hastialMuro(bsWall) {
  /* El muro lateral del puesto, un pentágono en el plano z-y extruido a lo
     largo de x: su borde superior sigue el plano del techo (2.05 en los
     extremos, RIDGE_UNDER en el centro) para cerrar la cuña que dejaba el
     tejado flotando sobre el muro recto. Igual que la panadería, sólo que
     algo más ancho: la pastelería es un puesto hermano. */
  const shape = new THREE.Shape();
  shape.moveTo(-0.9, 0.35);
  shape.lineTo(0.9, 0.35);
  shape.lineTo(0.9, 2.05);
  shape.lineTo(0, RIDGE_UNDER);
  shape.lineTo(-0.9, 2.05);
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.12, bevelEnabled: false });
  geo.rotateY(Math.PI / 2);
  geo.translate(-0.06, 0, 0);
  return new THREE.Mesh(geo, bsWall);
}

export function makePasteleriaMesh(seed = 1) {
  const g = new THREE.Group();
  const m = pasteleriaMaterials();
  const bs = buildingMaterials();
  const rng = makeRng(seed);

  /* Zócalo de piedra y muros de entramado: lados y fondo cerrados, fachada
     abierta hacia la granja. La tarta sale por detrás, como el pan. */
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.35, 2.0), bs.stone);
  plinth.position.y = 0.175; plinth.castShadow = true; plinth.receiveShadow = true;
  g.add(plinth);
  const back = new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.6, 0.12), bs.wall);
  back.position.set(0, 1.15, -0.9); back.castShadow = true; back.receiveShadow = true;
  g.add(back);
  for (const s of [-1, 1]) {
    const wall = hastialMuro(bs.wall);
    wall.position.set(s * 0.99, 0, 0); wall.castShadow = true; wall.receiveShadow = true;
    g.add(wall);
  }
  for (const s of [-1, 1]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.6, 0.16), bs.timber);
    post.position.set(s * 0.99, 1.15, 0.92); post.castShadow = true;
    g.add(post);
  }
  const apron = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.24, 0.12), bs.wall);
  apron.position.set(0, 0.47, 0.9);
  g.add(apron);
  const lintel = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.16, 0.16), bs.timber);
  lintel.position.set(0, 1.55, 0.94); lintel.castShadow = true;
  g.add(lintel);

  /* Cartel de fachada: el panel delantero alto es el letrero, con una tarta
     de relieve en el centro que se lee de lejos. */
  const sign = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.5, 0.1), m.maderaOscura);
  sign.position.set(0, 1.82, 0.92); sign.castShadow = true;
  g.add(sign);
  const signRosa = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.1, 0.06), new THREE.MeshBasicMaterial({ color: 0xe06a8a }));
  signRosa.position.set(0, 1.82, 1.0);
  g.add(signRosa);
  const signCrema = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.08, 0.06), new THREE.MeshBasicMaterial({ color: 0xfff1da }));
  signCrema.position.set(0, 1.9, 1.0);
  g.add(signCrema);
  const signCereza = new THREE.Mesh(new THREE.SphereGeometry(0.05, 6, 5), new THREE.MeshBasicMaterial({ color: 0xc9332c }));
  signCereza.position.set(0, 1.97, 1.0);
  g.add(signCereza);

  /* Tejado a dos aguas de teja y la chimenea: las mismas medidas que la
     panadería, para que las dos casas del pan cuenten el mismo oficio. La
     columna de humo sale justo encima (fx-maquina.js la coloca en
     (0.5, 3.3, 0) del modelo). */
  for (const s of [-1, 1]) {
    const slab = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.22, SLAB_DEPTH), bs.roof);
    slab.position.set(0, SLAB_CY, s * SLAB_CZ);
    slab.rotation.x = s * 0.58;
    slab.castShadow = true;
    g.add(slab);
  }
  const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.0, 0.42), bs.stone);
  chimney.position.set(0.5, 2.5, 0); chimney.castShadow = true;
  g.add(chimney);

  /* El horno al fondo, con la boca encendida: la luz puntual de forja cuelga
     ahí dentro (fx-maquina.js la coloca en (0, 0.8, -0.5)) y parpadea mientras
     trabaja. */
  const oven = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.8, 0.5), bs.stone);
  oven.position.set(0, 0.72, -0.75); oven.castShadow = true;
  g.add(oven);
  const mouth = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.4, 0.06), m.horno);
  mouth.position.set(0, 0.76, -0.5);
  g.add(mouth);
  const brasa = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.08, 0.04), m.brasa);
  brasa.position.set(0, 0.6, -0.52);
  g.add(brasa);
  for (const s of [-1, 1]) {
    const jamb = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.42, 0.1), bs.stone);
    jamb.position.set(s * 0.34, 0.76, -0.47);
    g.add(jamb);
  }

  /* Mostrador delantero y el escaparate a la izquierda: un estante con marco
     que sobresale y dos tartas dentro — las mismas que viajan por las cintas. */
  const sill = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.1, 0.5), m.madera);
  sill.position.set(0, SILL_Y - 0.05, 0.85);
  g.add(sill);
  const vitrinaBase = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.24, 0.3), m.maderaOscura);
  vitrinaBase.position.set(-0.55, SILL_Y + 0.12, 0.85);
  g.add(vitrinaBase);
  const vitrinaFondo = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.26, 0.05), m.madera);
  vitrinaFondo.position.set(-0.55, SILL_Y + 0.37, 0.75);
  g.add(vitrinaFondo);
  const vitrinaTecho = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.05, 0.35), m.maderaOscura);
  vitrinaTecho.position.set(-0.55, SILL_Y + 0.55, 0.85);
  g.add(vitrinaTecho);
  for (const s of [-1, 1]) {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.33, 0.05), m.maderaOscura);
    col.position.set(-0.55 + s * 0.45, SILL_Y + 0.41, 0.85);
    g.add(col);
  }
  for (const x of [-0.2, 0.2]) {
    const t = tarta();
    t.position.set(-0.55 + x, SILL_Y + 0.24, 0.88);
    g.add(t);
  }

  /* Toldo a rayas rosas con el borde festoneado: la firma de la repostería. */
  const awning = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.06, 0.6), m.toldo);
  awning.position.set(0, 1.42, 0.82);
  awning.rotation.x = -0.12;
  g.add(awning);
  for (const x of [-0.5, 0, 0.5]) {
    const tab = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.1, 0.05), m.toldo);
    tab.position.set(x, 1.36, 1.1);
    g.add(tab);
  }

  /* Los dos pasteleros: uno en el mostrador (el ciclo de decorar la tarta con
     la manga) y otro entre el horno y el mostrador (el ciclo de andar).
     Posiciones y fases salen de la semilla del cuadro: la misma pastelería
     sale idéntica en cada partida. Los sprites miran a la fachada (frente +z),
     no a la cámara: dentro de un edificio, girar hacia el jugador rompería la
     ilusión desde atrás. */
  g.userData.pasteleros = [];
  const frames = pasteleroFrames();
  const puestos = [
    { loop: 'decorar', x: 0.32, z: 0.1, fps: 3 },
    { loop: 'paso', x: 0.62, z: -0.3, fps: 5 },
  ];
  for (const def of puestos) {
    const sprite = buildPasteleroSprite({ height: GNOME_H, frames });
    sprite.group.position.set(def.x + (rng() - 0.5) * 0.12, 0, def.z + (rng() - 0.5) * 0.12);
    g.add(sprite.group);
    g.userData.pasteleros.push({
      group: sprite.group, material: sprite.material, frames,
      loop: def.loop, fps: def.fps, fase: rng() * 6,
    });
  }
  return g;
}

/* El refresco por cuadro: los duendes ciclan su bucle mientras la máquina
   hornea y se quedan en el cuadro de descanso cuando para. Un vaivén suave
   para que nunca parezcan congelados; el parpadeo del horno lo hace la luz. */
export function updatePasteleria(rec, clock) {
  const u = rec.mesh.userData;
  if (!u.pasteleros) return;
  const activo = rec.working;
  for (const p of u.pasteleros) {
    const frames = activo ? p.frames[p.loop] : p.frames.descanso;
    const frame = frames[Math.floor((clock * p.fps + p.fase) % frames.length)];
    if (p.material.map !== frame) { p.material.map = frame; p.material.needsUpdate = true; }
    p.group.position.y = Math.sin(clock * 2 + p.fase) * 0.02;
  }
}