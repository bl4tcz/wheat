import * as THREE from 'three';
import { BufferGeometryUtils } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { PALETTE } from '../style/palette.js';
import { toonMaterial } from '../materials/toon-material.js';
import { spriteTexture } from '../art/sprite-texture.js';
import {
  cañaCanvas, espigaCanvas, sacoCanvas, cortezaCanvas,
  cascaraCanvas, cartonCanvas, tartaRosaCanvas, tartaCremaCanvas,
} from '../art/cinta-art.js';

/* Los modelos 3D de los objetos que viajan sobre las cintas: uno por clase,
   montado con cajas, cilindros, conos y esferas, cada pieza con su textura de
   pixel art y su relieve (espigas, cortes, cuello, pico, goteos). Al
   construirlos se funden en una sola geometría con un material por parte:
   así cada clase se dibuja con una única InstancedMesh. La base de cada
   modelo es su suelo: el dibujo (cinta-objetos.js) lo sienta sobre la banda. */

const BRILLO = 0.16;

/* El cuerpo lleva el color de la clase en la textura y emite su tono
   dominante de noche: sin luz puntual, como el resto del juego. */
function texturado(canvas, dominante, brillo = BRILLO) {
  return toonMaterial({ map: spriteTexture(canvas), emissive: dominante, emissiveIntensity: brillo });
}

/* Los acentos (nudo, cortes, franja, cereza) van sin textura: su color plano
   y su relieve bastan para que se lean sobre el cuerpo. */
function liso(color, brillo = 0) {
  return toonMaterial({ color, emissive: color, emissiveIntensity: brillo });
}

/* Un manojo de trigo: un abanico de espigas alargadas que nacen del atado y
   se abren hacia arriba, con las cañas asomando por abajo. Las espigas son
   esferas estiradas (la mazorca real es una columna de granos, no una baya)
   y el grano rayado de la textura remata la silueta: cinco cañas con bolas
   redondas arriba no parecían trigo, parecían cualquier otra cosa. */
function construirTrigo() {
  const g = new THREE.Group();
  const caña = texturado(cañaCanvas(), PALETTE.paja);
  const grano = texturado(espigaCanvas(), PALETTE.wheatRipe, 0.22);
  const atado = liso(PALETTE.woodDark);
  const radio = 0.06;
  for (let k = 0; k < 7; k++) {
    const ang = k * Math.PI * 2 / 7;
    const tallo = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.016, 0.3, 5), caña);
    tallo.position.set(Math.cos(ang) * radio, 0.06, Math.sin(ang) * radio);
    tallo.rotation.x = Math.sin(ang) * 0.2;
    tallo.rotation.z = -Math.cos(ang) * 0.2;
    g.add(tallo);
  }
  const espiga = (tamaño, altura, radioFila, inclinacion, cantidad, desfase = 0) => {
    for (let k = 0; k < cantidad; k++) {
      const ang = k * Math.PI * 2 / cantidad + desfase;
      const granito = new THREE.Mesh(new THREE.SphereGeometry(tamaño, 6, 5), grano);
      granito.scale.y = 2.6;
      granito.position.set(Math.cos(ang) * radioFila, altura, Math.sin(ang) * radioFila);
      granito.rotation.x = Math.sin(ang) * inclinacion;
      granito.rotation.z = -Math.cos(ang) * inclinacion;
      g.add(granito);
    }
  };
  espiga(0.05, 0.3, radio * 2.2, 0.3, 8);
  espiga(0.045, 0.36, radio * 1.3, 0.16, 5, 0.4);
  const centro = new THREE.Mesh(new THREE.SphereGeometry(0.045, 6, 5), grano);
  centro.scale.y = 2.5;
  centro.position.y = 0.38;
  g.add(centro);
  const cinta = new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.07, 0.27), atado);
  cinta.position.y = 0.17;
  g.add(cinta);
  return g;
}

/* Saco de harina con el cuello fruncido, el nudo y tres pliegues que rompen
   la silueta del cilindro; la etiqueta con la hogaza viaja en la textura. */
function construirHarina() {
  const g = new THREE.Group();
  const tela = texturado(sacoCanvas(), PALETTE.cintaItems[KIND_COLOR.harina]);
  const cuerda = liso(PALETTE.woodDark);
  const cuerpo = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.19, 0.34, 8), tela);
  cuerpo.position.y = 0.17;
  g.add(cuerpo);
  const cuello = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.13, 0.1, 8), tela);
  cuello.position.y = 0.37;
  g.add(cuello);
  const nudo = new THREE.Mesh(new THREE.SphereGeometry(0.06, 6, 5), cuerda);
  nudo.position.y = 0.45;
  g.add(nudo);
  for (const x of [-0.09, 0, 0.09]) {
    const pliegue = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.22, 0.045), tela);
    pliegue.position.set(x, 0.12, 0.185);
    g.add(pliegue);
  }
  return g;
}

/* Hogaza redonda con los cortes de la costra: cajas oscuras hundidas en la
   cima, que junto a la raya pintada de la textura forman el relieve. */
function construirPan() {
  const g = new THREE.Group();
  const masa = texturado(cortezaCanvas(), PALETTE.cintaItems[KIND_COLOR.pan]);
  const corte = liso(PALETTE.costra);
  const hogaza = new THREE.Mesh(new THREE.SphereGeometry(0.21, 8, 6), masa);
  hogaza.scale.y = 0.72;
  hogaza.position.y = 0.155;
  g.add(hogaza);
  for (const x of [-0.07, 0, 0.07]) {
    const raya = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.04, 0.05), corte);
    raya.position.set(x, 0.26, 0);
    raya.rotation.z = x === 0 ? 0 : x > 0 ? -0.3 : 0.3;
    g.add(raya);
  }
  return g;
}

/* El huevo es el objeto liso del juego a propósito: el volumen lo da el
   sombreado horneado de la textura, sin añadir ni una cara. */
function construirHuevo() {
  const g = new THREE.Group();
  const cascara = texturado(cascaraCanvas(), PALETTE.cintaItems[KIND_COLOR.huevo]);
  const huevo = new THREE.Mesh(new THREE.SphereGeometry(0.145, 8, 6), cascara);
  huevo.scale.y = 1.3;
  huevo.position.y = 0.19;
  g.add(huevo);
  return g;
}

/* Cartón de leche: caja impresa, pico piramidal y pitorro; la franja azul es
   una caja un poco mayor que sobresale — relieve real, no sólo color. */
function construirLeche() {
  const g = new THREE.Group();
  const carton = texturado(cartonCanvas(), PALETTE.cintaItems[KIND_COLOR.leche]);
  const banda = liso(PALETTE.lecheBanda);
  const pitorro = liso(PALETTE.cintaItems[KIND_COLOR.leche], 0.1);
  const caja = new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.3, 0.27), carton);
  caja.position.y = 0.15;
  g.add(caja);
  const franja = new THREE.Mesh(new THREE.BoxGeometry(0.285, 0.07, 0.285), banda);
  franja.position.y = 0.2;
  g.add(franja);
  const pico = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.14, 4), carton);
  pico.rotation.y = Math.PI / 4;
  pico.position.y = 0.33;
  g.add(pico);
  const salida = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.07, 0.07), pitorro);
  salida.position.y = 0.41;
  g.add(salida);
  return g;
}

/* Tarta de dos capas: rosa con remolino, crema con los goteos de cobertura
   y la cereza emitiendo en la cima. */
function construirTarta() {
  const g = new THREE.Group();
  const rosa = texturado(tartaRosaCanvas(), PALETTE.cintaItems[KIND_COLOR.tarta], 0.18);
  const crema = texturado(tartaCremaCanvas(), PALETTE.tartaCrema);
  const cereza = liso(PALETTE.tartaCereza, 0.25);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.14, 8), rosa);
  base.position.y = 0.07;
  g.add(base);
  const capa = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.1, 8), crema);
  capa.position.y = 0.19;
  g.add(capa);
  const fruta = new THREE.Mesh(new THREE.SphereGeometry(0.055, 6, 5), cereza);
  fruta.position.set(0, 0.27, 0);
  g.add(fruta);
  return g;
}

/* Segundo acto (historias 30–33): cuatro objetos montados con sólidos de
   color, sin textura — su forma y su tono los distinguen sobre la cinta. */

/* Fruta: una manzana con hoyuelo, rabito y una hoja. */
function construirFruta() {
  const g = new THREE.Group();
  const piel = liso(PALETTE.cintaItems[KIND_COLOR.fruta], BRILLO);
  const cuerpo = new THREE.Mesh(new THREE.SphereGeometry(0.17, 8, 7), piel);
  cuerpo.scale.y = 0.92; cuerpo.position.y = 0.17;
  g.add(cuerpo);
  const tallo = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.022, 0.1, 5), liso(PALETTE.woodDark));
  tallo.position.y = 0.32;
  g.add(tallo);
  const hoja = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.02, 0.05), liso(PALETTE.wheatGreen, 0.1));
  hoja.position.set(0.07, 0.33, 0); hoja.rotation.z = 0.4;
  g.add(hoja);
  return g;
}

/* Mermelada: tarro de cristal con tapa de hojalata y etiqueta de papel. */
function construirMermelada() {
  const g = new THREE.Group();
  const dulce = liso(PALETTE.cintaItems[KIND_COLOR.mermelada], 0.16);
  const tarro = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.3, 8), dulce);
  tarro.position.y = 0.16;
  g.add(tarro);
  const tapa = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.155, 0.08, 8), liso(PALETTE.metal));
  tapa.position.y = 0.35;
  g.add(tapa);
  const etiqueta = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.13, 0.02), liso(PALETTE.flour));
  etiqueta.position.set(0, 0.15, 0.15);
  g.add(etiqueta);
  return g;
}

/* Queso: una cuña con dos agujeros, sobre su corteza. */
function construirQueso() {
  const g = new THREE.Group();
  const pasta = liso(PALETTE.cintaItems[KIND_COLOR.queso], 0.12);
  const cuña = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.2, 10, 1, false, 0, Math.PI / 2.4), pasta);
  cuña.position.y = 0.11;
  g.add(cuña);
  for (const [x, z] of [[0.09, 0.05], [0.14, -0.03]]) {
    const hueco = new THREE.Mesh(new THREE.SphereGeometry(0.03, 5, 4), liso(PALETTE.woodDark));
    hueco.position.set(x, 0.13, z);
    g.add(hueco);
  }
  return g;
}

/* Festín: bandeja con cúpula dorada y pomo — lo más valioso, y por eso el que
   más emite de noche. */
function construirFestin() {
  const g = new THREE.Group();
  const dorado = liso(PALETTE.cintaItems[KIND_COLOR.festin], 0.28);
  const plato = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.05, 12), liso(PALETTE.metal, 0.05));
  plato.position.y = 0.03;
  g.add(plato);
  const domo = new THREE.Mesh(new THREE.SphereGeometry(0.19, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), dorado);
  domo.position.y = 0.05;
  g.add(domo);
  const pomo = new THREE.Mesh(new THREE.SphereGeometry(0.035, 6, 5), dorado);
  pomo.position.y = 0.25;
  g.add(pomo);
  return g;
}

const CONSTRUCTORES = {
  trigo: construirTrigo, harina: construirHarina, pan: construirPan,
  huevo: construirHuevo, leche: construirLeche, tarta: construirTarta,
  fruta: construirFruta, mermelada: construirMermelada, queso: construirQueso, festin: construirFestin,
};

/* La lista de clases la define aquí el dibujo; el motor la usa por su cuenta.
   KIND_COLOR es la clase → índice en PALETTE.cintaItems, el único sitio con
   el orden: lo comparten el dibujo y los productos que lleva el duende en las
   manos cuando va cargado. */
export const KIND_COLOR = { trigo: 0, harina: 1, pan: 2, huevo: 3, leche: 4, tarta: 5, fruta: 6, mermelada: 7, queso: 8, festin: 9 };
export const KIND_LIST = Object.keys(CONSTRUCTORES);

/* Se funde cada grupo en una geometría con un material por parte: el orden de
   los materiales debe seguir el orden de las geometrías que mergeBufferGeometries
   numeró en sus grupos, que es el orden en que se les pasa. */
function fundir(grupo) {
  const geos = [];
  const materials = [];
  grupo.traverse((o) => {
    if (!o.isMesh) return;
    o.updateMatrix();
    geos.push(o.geometry.clone().applyMatrix4(o.matrix));
    materials.push(o.material);
  });
  return { geometry: BufferGeometryUtils.mergeBufferGeometries(geos, true), materials };
}

const cache = new Map();
export function makeCintaModelo(kind) {
  if (!cache.has(kind)) cache.set(kind, fundir(CONSTRUCTORES[kind]()));
  return cache.get(kind);
}