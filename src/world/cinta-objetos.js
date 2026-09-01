import * as THREE from 'three';
import { CFG } from '../config.js';
import { STYLE } from '../style/settings.js';
import { makeCintaModelo, KIND_LIST } from './cinta-modelos.js';
import { worldXZ } from './farm.js';
import { createSeguimiento } from './cinta-seguimiento.js';

/* Los objetos que viajan sobre las cintas. La verdad vive en game/cintas.js:
   aquí sólo se pinta lo que el motor dice. El salto discreto del tic (un cuadro
   por `CFG.tick`) se vuelve un deslizamiento a velocidad constante en
   cinta-seguimiento.js; aquí sólo se leen las celdas con objeto y se colocan
   las instancias. Cada clase lleva su modelo 3D (cinta-modelos.js): un huevo se
   ve como huevo, un cartón de leche como cartón, un manojo de trigo como
   trigo. */

/* Un InstancedMesh por clase de producto, con el tope global de
   STYLE.limits.cintaItems. Pasado el tope se dejan de dibujar los más lejanos
   a la cámara; la simulación no cambia. */
export function createCintaItems(scene, camera, engine) {
  const cap = STYLE.limits.cintaItems;
  const alto = STYLE.cintaObjetos.alto;
  const dummy = new THREE.Object3D();
  const meshes = KIND_LIST.map((kind) => {
    const { geometry, materials } = makeCintaModelo(kind);
    const mesh = new THREE.InstancedMesh(geometry, materials, cap);
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    mesh.count = 0;
    scene.add(mesh);
    return { kind, mesh };
  });
  const seguimiento = createSeguimiento(CFG.tick);

  function update(dt) {
    /* El objetivo de cada objeto es el centro del cuadro donde el motor lo
       tiene ahora — piezas de cinta, repartidores y bocas por igual, para que
       nada parpadee al entrar en una máquina. */
    const objetivos = [];
    for (const cell of engine.conItems()) {
      const [x, z] = worldXZ(cell.i, cell.j);
      objetivos.push({ item: cell.item, kind: cell.item.kind, x, z });
    }
    const drawn = seguimiento.avanzar(objetivos, dt);
    if (drawn.length > cap) {
      const d2 = (p) => (p.x - camera.position.x) ** 2 + (p.z - camera.position.z) ** 2;
      drawn.sort((a, b) => d2(a) - d2(b));
      drawn.length = cap;
    }
    for (const { kind, mesh } of meshes) {
      let n = 0;
      for (const item of drawn) {
        if (item.kind !== kind) continue;
        dummy.position.set(item.x, alto, item.z);
        dummy.updateMatrix();
        mesh.setMatrixAt(n++, dummy.matrix);
      }
      mesh.count = n;
      mesh.instanceMatrix.needsUpdate = true;
    }
  }

  return { update };
}