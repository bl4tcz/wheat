import * as THREE from 'three';
import { STYLE } from '../style/settings.js';
import { PALETTE } from '../style/palette.js';
import { toonMaterial } from '../materials/toon-material.js';
import { crossQuadGeometry } from './cross-quad.js';
import { wheatCanvas } from '../art/plant-art.js';
import { spriteTexture } from '../art/sprite-texture.js';
import { worldXZ } from './farm.js';
import { makeRng } from './rng.js';

/* Dibujo de las pilas de trigo cortado. La cantidad se lee a golpe de vista:
   más matas cuanto más trigo hay, hasta el tope de STYLE.limits.pilaSprites —
   la cantidad real vive en la simulación (game/pilas.js), esto es sólo su
   sombra visible. Sprites 2D, como todo lo vegetal. */

const QUAD = [0.85, 0.6];   // matas cortas: es trigo cortado, no en pie

export function createPilaField(scene, capacity) {
  const geo = crossQuadGeometry(...QUAD);
  const mat = toonMaterial({
    map: spriteTexture(wheatCanvas(true)), alphaTest: 0.5, side: THREE.DoubleSide,
    emissive: PALETTE.wheatRipe, emissiveIntensity: 0.22,
  });
  const groups = new Map();   // "i,j" → matas de esa pila

  /* Las matas de cada pila se colocan con la semilla del cuadro: la misma
     pila sale igual en cada partida, que es lo que exige el determinismo. */
  function ensure(pila) {
    const id = `${pila.i},${pila.j}`;
    let quads = groups.get(id);
    if (quads) return quads;
    const rng = makeRng(pila.i * 73 + pila.j * 151 + 7);
    const [x, z] = worldXZ(pila.i, pila.j);
    quads = [];
    for (let k = 0; k < STYLE.limits.pilaSprites; k++) {
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(x + (rng() - 0.5) * 1.1, 0.1 + k * 0.02, z + (rng() - 0.5) * 1.1);
      mesh.rotation.y = rng() * Math.PI;
      mesh.visible = false;
      scene.add(mesh);
      quads.push(mesh);
    }
    groups.set(id, quads);
    return quads;
  }

  /* Se llama cada cuadro con la lista viva de pilas: enseña tantas matas como
     proporción de pila llena, y ninguna cuando se vacía. */
  function update(pilas) {
    for (const pila of pilas) {
      const quads = ensure(pila);
      const visible = Math.ceil((pila.n / capacity) * quads.length);
      for (let k = 0; k < quads.length; k++) quads[k].visible = k < visible;
    }
  }

  return { update };
}
