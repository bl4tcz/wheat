import * as THREE from 'three';
import { PALETTE } from '../style/palette.js';
import { toonMaterial } from '../materials/toon-material.js';
import { tilingTexture } from '../art/tiling.js';
import { toldoCanvas } from '../art/mercado-art.js';
import { makeCintaModelo } from './cinta-modelos.js';

/* El vestido que distingue a cada puesto del mercado: mismo esqueleto para los
   tres, y encima la colorway del toldo, el faldón en el acento y la mercancía
   a la vista sobre el mostrador. Que un vistazo baste para saber qué vende
   cada uno; el toldo y el faldón emiten apenas el acento para que la noche no
   los apague. */

export const PUESTO_TEMA = {
  trigo: { producto: 'trigo', acento: PALETTE.wheatRipe },
  harina: { producto: 'harina', acento: PALETTE.flour },
  torta: { producto: 'tarta', acento: PALETTE.cintaItems[5] },
};

/* Toldo listado que cuelga del alero, del lado de la boca: la franja de color
   que se ve de lejos. Emite apenas el acento para que la noche no lo apague. */
function toldo(mats, kind, { width, depth, postH }) {
  const tela = toonMaterial({
    map: tilingTexture(toldoCanvas(kind), 2, 1),
    emissive: PUESTO_TEMA[kind].acento,
    emissiveIntensity: 0.05,
  });
  const tablero = new THREE.Mesh(new THREE.BoxGeometry(width + 0.3, 0.55, 0.06), tela);
  tablero.position.set(0, postH - 0.45, -depth / 2 - 0.06);
  tablero.castShadow = true;
  return tablero;
}

/* Faldón bajo el mostrador en el acento del producto: otra franja de color
   que repite el toldo. */
function faldon(kind, { width, depth }) {
  const tela = toonMaterial({
    color: PUESTO_TEMA[kind].acento,
    emissive: PUESTO_TEMA[kind].acento,
    emissiveIntensity: 0.12,
  });
  const banda = new THREE.Mesh(new THREE.BoxGeometry(width, 0.18, 0.06), tela);
  banda.position.set(0, 0.42, -depth / 2 - 0.04);
  return banda;
}

/* La mercancía es el mismo modelo de las cintas (makeCintaModelo), compartido
   y cacheado: un mostrador cargado dice qué se vende. */
function mostrar(kind, escala) {
  const { geometry, materials } = makeCintaModelo(kind);
  const modelo = new THREE.Mesh(geometry, materials);
  modelo.scale.setScalar(escala);
  return modelo;
}

function mercancia(mats, kind, counter) {
  const g = new THREE.Group();
  if (kind === 'trigo') {
    const gavilla = mostrar('trigo', 2.2);
    gavilla.position.set(0, counter, -0.35);
    g.add(gavilla);
    for (const [dx, inclinacion] of [[-0.9, 0.4], [0.9, -0.4]]) {
      const apoyo = mostrar('trigo', 1.7);
      apoyo.position.set(dx, counter, 0.3);
      apoyo.rotation.z = inclinacion;
      g.add(apoyo);
    }
  } else if (kind === 'harina') {
    const tumbado = mostrar('harina', 2.0);
    tumbado.position.set(-0.7, counter + 0.42, -0.2);
    tumbado.rotation.x = Math.PI / 2;
    g.add(tumbado);
    for (const dx of [-0.7, 0.9]) {
      const saco = mostrar('harina', 1.6);
      saco.position.set(dx, counter, 0.25);
      g.add(saco);
    }
  } else {
    const repisa = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.34, 8), mats.plank);
    repisa.position.set(0, counter + 0.17, -0.3);
    g.add(repisa);
    const tarta = mostrar('tarta', 2.3);
    tarta.position.set(0, counter + 0.35, -0.3);
    g.add(tarta);
    const pequeña = mostrar('tarta', 1.4);
    pequeña.position.set(0.9, counter, 0.15);
    g.add(pequeña);
  }
  return g;
}

export function vestirPuesto(g, mats, kind, dims) {
  g.add(toldo(mats, kind, dims));
  g.add(faldon(kind, dims));
  g.add(mercancia(mats, kind, dims.counter));
}