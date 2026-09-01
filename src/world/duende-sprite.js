import * as THREE from 'three';
import { duendeCanvas, duendeAspect, DUENDE_FRAMES } from '../art/duende-art.js';
import { spriteTexture } from '../art/sprite-texture.js';
import { toonMaterial } from '../materials/toon-material.js';
import { uprightQuad } from './upright-quad.js';
import { groundShadow } from './ground-shadow.js';

/* El montaje del sprite del duende: las texturas de las tres variantes se
   construyen una sola vez (`duendeFrames`) y los seis duendes comparten el
   mismo juego de mapas; cada sprite sólo monta su quad, su sombra y el ancla
   `manos` donde cuelga el producto 3D que lleva cuando va cargado. */

const ANCLA = { x: 0.09, y: 0.51, z: 0.09 };

function textura(variante, cuadro) {
  return spriteTexture(duendeCanvas(variante, cuadro));
}

export function duendeFrames({ height }) {
  const n = DUENDE_FRAMES;
  const cuadros = (n) => Array.from({ length: n }, (_, i) => i);
  return {
    paso: cuadros(n.paso).map((i) => textura('paso', i)),
    descanso: cuadros(n.descanso).map((i) => textura('descanso', i)),
    carga: cuadros(n.carga).map((i) => textura('carga', i)),
  };
}

export function buildDuendeSprite({ frames, height }) {
  const width = height * duendeAspect();
  const material = toonMaterial({ map: frames.paso[0], alphaTest: 0.5, side: THREE.DoubleSide });
  const mesh = new THREE.Mesh(uprightQuad(width, height), material);

  /* El producto va colgado del quad, no del grupo: así gira con el cartel,
     se voltea con el duende y siempre queda delante de él. */
  const manos = new THREE.Object3D();
  manos.position.set(ANCLA.x, ANCLA.y, ANCLA.z);
  mesh.add(manos);

  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(width * 0.8, width * 0.42), groundShadow());
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.03;

  const group = new THREE.Group();
  group.add(mesh);
  group.add(shadow);
  return { group, mesh, material, frames, manos };
}