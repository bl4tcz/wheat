import * as THREE from 'three';
import { PALETTE } from '../style/palette.js';
import { toonMaterial } from '../materials/toon-material.js';
import { buildingMaterials } from './building-materials.js';
import { timberBeam } from '../art/building-art.js';
import { awningStripes } from '../art/material-art.js';
import { makeCintaModelo } from './cinta-modelos.js';
import { makeRng } from './rng.js';
import { buildPanaderoSprite, panaderoFrames } from './panadero-sprite.js';

/* La mini panadería: un puesto de entramado al estilo de la aldea con la
   fachada abierta. Dentro, dos duendes panaderos de sprite trabajan delante
   del horno y del mostrador: se les ve por la ventana mientras la máquina
   hornea. Trabajan cuando la máquina trabaja y se quedan quietos cuando para,
   el mismo lenguaje que el humo apagado. */

const GNOME_H = 0.78;          // los duendes del interior, algo más bajos que el de la aldea
const SILL_Y = 0.69;           // cima del mostrador: esconde las piernas, no el tronco

/* Geometría del tejado a dos aguas. El alero descansa en el tope de los muros
   (1.95) y la cumbrera queda en z=0; los muros laterales son hastiales que
   suben hasta el plano del techo, así el tejado no flota sobre ellos. */
const SLAB_DEPTH = 1.24;       // 1.04 / cos(0.58): vuelo del alero en z≈±1.04
const SLAB_CY = 2.38;          // alero (bajo) en 1.95, cumbrera (alto) en ~2.72
const SLAB_CZ = 0.52;          // alero en z≈1.04, cumbrera en z=0
const RIDGE_UNDER = 2.63;      // bajo del techo en la cumbrera: el tope del hastial

/* Materiales propios del puesto (el entramado, la teja y la piedra son los de
   la aldea, compartidos en building-materials.js). Se cachean: makeBakeryMesh
   se llama en cada colocación y en cada previsualización. */
let bakeryMats = null;
function bakeryMaterials() {
  if (bakeryMats) return bakeryMats;
  bakeryMats = {
    madera: toonMaterial({ map: timberBeam(1, 2), color: PALETTE.woodCold }),
    maderaOscura: toonMaterial({ color: PALETTE.woodDark, flatShading: true }),
    toldo: toonMaterial({ map: awningStripes(2), flatShading: true }),
    horno: new THREE.MeshBasicMaterial({ color: PALETTE.oven }),
    brasa: new THREE.MeshBasicMaterial({ color: PALETTE.ember }),
  };
  return bakeryMats;
}

/* Una hogaza de las cintas, lista para el mostrador: comparte el modelo y los
   materiales del pan que viaja, así la vitrina enseña exactamente lo que la
   panadería hornea. */
function hogaza() {
  const pan = makeCintaModelo('pan');
  return new THREE.Mesh(pan.geometry, pan.materials);
}

function hastialMuro(bsWall) {
  /* El muro lateral del puesto, un pentágono en el plano z-y extruido a lo
     largo de x: su borde superior sigue el plano del techo (2.05 en los
     extremos, RIDGE_UNDER en el centro) para cerrar la cuña que dejaba el
     tejado flotando sobre el muro recto. */
  const shape = new THREE.Shape();
  shape.moveTo(-0.88, 0.3);
  shape.lineTo(0.88, 0.3);
  shape.lineTo(0.88, 2.05);
  shape.lineTo(0, RIDGE_UNDER);
  shape.lineTo(-0.88, 2.05);
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.12, bevelEnabled: false });
  geo.rotateY(Math.PI / 2);
  geo.translate(-0.06, 0, 0);
  return new THREE.Mesh(geo, bsWall);
}

export function makeBakeryMesh(seed = 1) {
  const g = new THREE.Group();
  const m = bakeryMaterials();
  const bs = buildingMaterials();
  const rng = makeRng(seed);

  /* Zócalo de piedra y muros de entramado: lados y fondo cerrados, fachada
     abierta. La puerta trasera es por donde sale el pan a la cinta. */
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.35, 1.95), bs.stone);
  plinth.position.y = 0.175; plinth.castShadow = true; plinth.receiveShadow = true;
  g.add(plinth);
  const back = new THREE.Mesh(new THREE.BoxGeometry(1.72, 1.65, 0.12), bs.wall);
  back.position.set(0, 1.125, -0.87); back.castShadow = true; back.receiveShadow = true;
  g.add(back);
  for (const s of [-1, 1]) {
    const wall = hastialMuro(bs.wall);
    wall.position.set(s * 0.86, 0, 0); wall.castShadow = true; wall.receiveShadow = true;
    g.add(wall);
  }
  for (const s of [-1, 1]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.65, 0.16), bs.timber);
    post.position.set(s * 0.86, 1.125, 0.9); post.castShadow = true;
    g.add(post);
  }
  const apron = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.24, 0.12), bs.wall);
  apron.position.set(0, 0.47, 0.88);
  g.add(apron);
  const lintel = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.18, 0.18), bs.timber);
  lintel.position.set(0, 1.62, 0.92); lintel.castShadow = true;
  g.add(lintel);
  const panel = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.4, 0.14), bs.wall);
  panel.position.set(0, 1.84, 0.9);
  g.add(panel);

  /* Tejado a dos aguas de teja y la chimenea: la columna de humo sale justo
     encima (fx-maquina.js la coloca en (0.5, 3.3, 0) del modelo). El alero
     descansa en el tope de los muros y el hastial de los laterales lo cierra. */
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
     ahí dentro (machines.js) y parpadea mientras trabaja. */
  const oven = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.8, 0.55), bs.stone);
  oven.position.set(0, 0.75, -0.68); oven.castShadow = true;
  g.add(oven);
  const mouth = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.4, 0.06), m.horno);
  mouth.position.set(0, 0.78, -0.38);
  g.add(mouth);
  const brasa = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.08, 0.04), m.brasa);
  brasa.position.set(0, 0.62, -0.4);
  g.add(brasa);

  /* Mostrador delantero con el pan a la venta: dos hogazas y un saco de
     harina, los mismos modelos que viajan por la cinta. */
  const sill = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.1, 0.55), m.madera);
  sill.position.set(0, SILL_Y - 0.05, 0.85);
  g.add(sill);
  for (const x of [-0.3, 0.1]) {
    const loaf = hogaza();
    loaf.position.set(x, SILL_Y, 0.9);
    g.add(loaf);
  }
  const harina = makeCintaModelo('harina');
  const sack = new THREE.Mesh(harina.geometry, harina.materials);
  sack.position.set(0.55, SILL_Y, 0.88);
  g.add(sack);

  /* Toldo a rayas con el borde festoneado: la firma de un puesto de pan. */
  const awning = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.06, 0.55), m.toldo);
  awning.position.set(0, 1.5, 0.82);
  awning.rotation.x = -0.12;
  g.add(awning);
  for (const x of [-0.4, 0, 0.4]) {
    const tab = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.1, 0.05), m.toldo);
    tab.position.set(x, 1.42, 1.06);
    g.add(tab);
  }

  /* Los dos panaderos: uno en el horno (el ciclo de meter y sacar el pan) y
     otro al mostrador (el ciclo de andar). Posiciones y fases salen de la
     semilla del cuadro: la misma panadería sale idéntica en cada partida. Los
     sprites miran a la ventana (frente +z), no a la cámara: dentro de un
     edificio, girar hacia el jugador rompería la ilusión desde atrás. */
  g.userData.panaderos = [];
  const frames = panaderoFrames();
  const puestos = [
    { loop: 'hornea', x: -0.18, z: -0.22, fps: 3 },
    { loop: 'paso', x: 0.2, z: 0.08, fps: 5 },
  ];
  for (const def of puestos) {
    const sprite = buildPanaderoSprite({ height: GNOME_H, frames });
    sprite.group.position.set(def.x + (rng() - 0.5) * 0.12, 0, def.z + (rng() - 0.5) * 0.12);
    g.add(sprite.group);
    g.userData.panaderos.push({
      group: sprite.group, material: sprite.material, frames,
      loop: def.loop, fps: def.fps, fase: rng() * 6,
    });
  }
  return g;
}

/* El refresco por cuadro: los duendes ciclan su bucle mientras la máquina
   hornea y se quedan en el cuadro de descanso cuando para. Un vaivén suave
   para que nunca parezcan congelados; el parpadeo del horno lo hace la luz. */
export function updateBakery(rec, clock) {
  const u = rec.mesh.userData;
  if (!u.panaderos) return;
  const activo = rec.working;
  for (const p of u.panaderos) {
    const frames = activo ? p.frames[p.loop] : p.frames.descanso;
    const frame = frames[Math.floor((clock * p.fps + p.fase) % frames.length)];
    if (p.material.map !== frame) { p.material.map = frame; p.material.needsUpdate = true; }
    p.group.position.y = Math.sin(clock * 2 + p.fase) * 0.02;
  }
}