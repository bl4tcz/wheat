import * as THREE from 'three';
import { PALETTE } from '../style/palette.js';

/* Las flechas de bocas de la vista previa: doradas las que entran (el
   material que le llevas), verdes las que salen (lo que la máquina te da).
   Un charco pequeño de flechas reutilizadas, como las marcas de suelo —
   ninguna pieza tiene más de cuatro bocas. */

const POOL = 6;

export function createBocaArrows(scene) {
  const mats = {
    entrada: new THREE.MeshBasicMaterial({ color: PALETTE.wheatRipe }),
    salida: new THREE.MeshBasicMaterial({ color: PALETTE.place }),
  };
  const arrows = [];
  for (let k = 0; k < POOL; k++) {
    const g = new THREE.Group();
    // astil y chevrón: se lee como flecha desde la altura del jugador
    const astil = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.05, 0.95), mats.entrada);
    astil.position.z = 0.28;
    g.add(astil);
    for (const lado of [-1, 1]) {
      const trazo = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.05, 0.16), mats.entrada);
      trazo.position.set(lado * 0.19, 0, -0.32);
      trazo.rotation.y = lado * Math.PI / 4;
      g.add(trazo);
    }
    g.visible = false;
    scene.add(g);
    arrows.push(g);
  }

  /* list: [{x, z, ang, out}] — la punta mira hacia ang (0 = norte). */
  function show(list) {
    for (let k = 0; k < arrows.length; k++) {
      const arrow = arrows[k];
      const boca = list[k];
      arrow.visible = Boolean(boca);
      if (!boca) continue;
      arrow.position.set(boca.x, 0.45, boca.z);
      arrow.rotation.y = boca.ang;
      arrow.traverse((o) => { if (o.isMesh) o.material = boca.out ? mats.salida : mats.entrada; });
    }
  }

  const hide = () => { for (const arrow of arrows) arrow.visible = false; };

  return { show, hide };
}
