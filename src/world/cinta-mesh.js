import * as THREE from 'three';
import { CFG } from '../config.js';
import { STYLE } from '../style/settings.js';
import { PALETTE } from '../style/palette.js';
import { toonMaterial } from '../materials/toon-material.js';
import { planks } from '../art/material-art.js';
import { conexionesDe } from '../game/cintas.js';

/* Dibujo de las piezas de cinta. La verdad vive en game/cintas.js: aquí sólo
   se pinta lo que el motor dice. Las cintas unidas se funden — sin rodillos
   en la costura, banda continua, codo en las curvas — y sus flechas fluyen en
   el sentido de la marcha, para que una línea se lea como un solo camino y no
   como tarimas sueltas. */

const LARGO = CFG.tile * 0.99;   // casi el cuadro entero: la costura no se ve
const MITAD = LARGO / 2;
const BANDA = 0.9;               // ancho de la banda de la cinta
const ALTO_FLECHA = 0.32;

let mats = null;
function cintaMaterials() {
  if (mats) return mats;
  mats = {
    base: toonMaterial({ map: planks(1), color: PALETTE.woodDark, flatShading: true }),
    top: toonMaterial({ color: PALETTE.woodCold, flatShading: true }),
    roller: toonMaterial({ color: PALETTE.brass, flatShading: true }),
    /* La flecha es lo único que brilla: es la información que el jugador
       necesita leer de noche y de lejos. */
    arrow: new THREE.MeshBasicMaterial({ color: PALETTE.wheatRipe }),
  };
  return mats;
}

/* Un chevrón suelto apuntando a -z, con el vértice por delante: se orienta
   con rotation.y para llevarlo por el camino de la cinta. */
function makeChevron() {
  const { arrow } = cintaMaterials();
  const g = new THREE.Group();
  for (const lado of [-1, 1]) {
    const trazo = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.03, 0.09), arrow);
    trazo.position.set(lado * 0.12, 0, -0.03);
    trazo.rotation.y = -lado * Math.PI / 4;
    g.add(trazo);
  }
  return g;
}

function chevron(g, x, z, hacia) {
  const ch = makeChevron();
  ch.position.set(x, ALTO_FLECHA, z);
  ch.rotation.y = hacia;
  g.add(ch);
}

/* Base del repartidor: tablón bajo con banda y rodillos, a cuadro completo. */
function tarima(g, ancho = 1.1, largo = LARGO) {
  const { base, top, roller } = cintaMaterials();
  const cuerpo = new THREE.Mesh(new THREE.BoxGeometry(ancho, 0.14, largo), base);
  cuerpo.position.y = 0.19;
  g.add(cuerpo);
  const banda = new THREE.Mesh(new THREE.BoxGeometry(ancho - 0.2, 0.05, largo), top);
  banda.position.y = 0.28;
  g.add(banda);
  for (const lado of [-1, 1]) {
    const rodillo = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, ancho - 0.1, 6), roller);
    rodillo.rotation.z = Math.PI / 2;
    rodillo.position.set(0, 0.22, lado * largo / 2);
    g.add(rodillo);
  }
}

/* La cinta en reposo apunta al norte (-z); place() la gira con placeRot.
   Se monta por piezas apagables: refrescarCinta() decide cuáles se ven según
   las uniones con las vecinas. Los ramales laterales paran donde empieza la
   pieza central para no pisarse (dos cajas coplanarias parpadean). */
export function makeCintaMesh() {
  const { base, top, roller } = cintaMaterials();
  const g = new THREE.Group();
  const caja = (mat, w, l, x, y, z) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, mat === base ? 0.14 : 0.05, l), mat);
    m.position.set(x, y, z);
    g.add(m);
    return m;
  };
  const piezas = {
    baseLarga: caja(base, 1.1, LARGO, 0, 0.19, 0),
    baseFrente: caja(base, 1.1, MITAD + 0.55, 0, 0.19, -(MITAD - 0.55) / 2),
    baseIzq: caja(base, MITAD - 0.55, 1.1, -(0.55 + MITAD) / 2, 0.19, 0),
    baseDer: caja(base, MITAD - 0.55, 1.1, (0.55 + MITAD) / 2, 0.19, 0),
    bandaLarga: caja(top, BANDA, LARGO, 0, 0.28, 0),
    bandaFrente: caja(top, BANDA, MITAD + BANDA / 2, 0, 0.28, -(MITAD - BANDA / 2) / 2),
    bandaIzq: caja(top, MITAD - BANDA / 2, BANDA, -(BANDA / 2 + MITAD) / 2, 0.28, 0),
    bandaDer: caja(top, MITAD - BANDA / 2, BANDA, (BANDA / 2 + MITAD) / 2, 0.28, 0),
    flechas: Array.from({ length: STYLE.cinta.flechas }, () => {
      const ch = makeChevron();
      g.add(ch);
      return ch;
    }),
  };
  for (const lado of [-1, 1]) {
    const rodillo = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 1.0, 6), roller);
    rodillo.rotation.z = Math.PI / 2;
    rodillo.position.set(0, 0.22, lado * MITAD);
    g.add(rodillo);
    piezas[lado === 1 ? 'rodilloAtras' : 'rodilloFrente'] = rodillo;
  }
  g.userData.piezas = piezas;
  refrescarCinta(g, null);   // suelta por defecto: también el fantasma
  return g;
}

/* Enciende las piezas que tocan según las uniones y deja escrito el camino
   que recorren las flechas (tramos en coordenadas locales, frente = -z). */
export function refrescarCinta(mesh, conex) {
  const p = mesh.userData.piezas;
  if (!p) return;
  const c = conex || { frente: false, atras: false, izquierda: false, derecha: false, curva: false };
  /* En codo, la mitad trasera desaparece entera (tarima, banda y rodillo):
     la pieza dibuja sólo la ele, costado → centro → frente. */
  p.rodilloAtras.visible = !c.atras && !c.curva;
  p.rodilloFrente.visible = !c.frente;
  p.baseLarga.visible = !c.curva;
  p.baseFrente.visible = c.curva;
  p.bandaLarga.visible = !c.curva;
  p.bandaFrente.visible = c.curva;
  p.bandaIzq.visible = c.izquierda;
  p.bandaDer.visible = c.derecha;
  p.baseIzq.visible = c.izquierda;
  p.baseDer.visible = c.derecha;
  const tramo = (x0, z0, x1, z1, rot) => ({ x0, z0, x1, z1, rot, len: Math.abs(x1 - x0) + Math.abs(z1 - z0) });
  mesh.userData.camino = c.curva
    ? (c.izquierda
      ? [tramo(-MITAD, 0, 0, 0, -Math.PI / 2), tramo(0, 0, 0, -MITAD, 0)]
      : [tramo(MITAD, 0, 0, 0, Math.PI / 2), tramo(0, 0, 0, -MITAD, 0)])
    : [tramo(0, MITAD, 0, -MITAD, 0)];
  colocarFlechas(p.flechas, mesh.userData.camino, 0);
}

/* Reparte los chevrones a lo largo del camino, corridos `avance` unidades
   (con avance 0 quedan equiespaciados: el aspecto del fantasma). */
function colocarFlechas(flechas, camino, avance) {
  const total = camino.reduce((suma, seg) => suma + seg.len, 0);
  for (let k = 0; k < flechas.length; k++) {
    let d = (avance + (k * total) / flechas.length) % total;
    for (const seg of camino) {
      if (d > seg.len) { d -= seg.len; continue; }
      const f = d / seg.len;
      flechas[k].position.set(seg.x0 + (seg.x1 - seg.x0) * f, ALTO_FLECHA, seg.z0 + (seg.z1 - seg.z0) * f);
      flechas[k].rotation.y = seg.rot;
      break;
    }
  }
}

/* Al poner o quitar una pieza, la cinta afectada y sus cuatro vecinas
   recalculan uniones y camino: nadie más redibuja cintas. */
export function refrescarZonaCintas(at, beltAt, i, j) {
  for (const [di, dj] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const rec = at(i + di, j + dj);
    if (rec && rec.type === 'cinta') refrescarCinta(rec.mesh, conexionesDe(beltAt, rec.i, rec.j));
  }
}

/* Las flechas fluyen por el camino de cada cinta, siempre en marcha: son la
   señal de vida de la línea y el sentido se lee aunque no viaje nada. */
export function animarFlechas(cintas, clock) {
  for (const rec of cintas) {
    const p = rec.mesh.userData.piezas;
    if (!p || !rec.mesh.userData.camino) continue;
    colocarFlechas(p.flechas, rec.mesh.userData.camino, clock * STYLE.cinta.velocidad);
  }
}

/* Repartidor: come por detrás (+z en reposo) y saca por sus dos lados y por
   delante. */
export function makeRepartidorMesh() {
  const g = new THREE.Group();
  tarima(g, LARGO, LARGO);
  chevron(g, 0, 0.6, 0);                       // la entrada, marcada hacia dentro
  chevron(g, -0.55, 0, Math.PI / 2);           // salida oeste
  chevron(g, 0.55, 0, -Math.PI / 2);           // salida este
  chevron(g, 0, -0.55, 0);                     // salida frente
  return g;
}
