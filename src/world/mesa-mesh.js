import * as THREE from 'three';
import { PALETTE } from '../style/palette.js';
import { toonMaterial } from '../materials/toon-material.js';
import { planks, rivetedPlate } from '../art/material-art.js';

/* La mesa del Rey: una mesa larga de banquete con una bandeja de cúpula dorada
   en el centro — el festín que sirve. No es una máquina de vapor con chimenea;
   su calor es la vela y el brillo del oro, que fx-maquina.js enciende. Las
   tres líneas (tarta, queso, mermelada) convergen en ella como en la
   pastelería, pero un piso más arriba (historia 33). */

let mesaMats = null;
function mesaMaterials() {
  if (mesaMats) return mesaMats;
  mesaMats = {
    madera: toonMaterial({ map: planks(2), color: PALETTE.woodCold, flatShading: true }),
    dark: toonMaterial({ color: PALETTE.woodDark, flatShading: true }),
    plata: toonMaterial({ map: rivetedPlate(1), color: PALETTE.metal, flatShading: true }),
  };
  return mesaMats;
}

export function makeMesaMesh() {
  const g = new THREE.Group();
  const { madera, dark, plata } = mesaMaterials();
  const glow = (c) => new THREE.MeshBasicMaterial({ color: c });
  const TOP_Y = 0.95;

  /* Tablero y cuatro patas: la mesa larga del salón. */
  const tablero = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.14, 1.15), madera);
  tablero.position.y = TOP_Y; tablero.castShadow = true; tablero.receiveShadow = true;
  g.add(tablero);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const pata = new THREE.Mesh(new THREE.BoxGeometry(0.16, TOP_Y, 0.16), dark);
    pata.position.set(sx * 0.9, TOP_Y / 2, sz * 0.45); pata.castShadow = true;
    g.add(pata);
  }
  /* Mantel que asoma por el borde delantero. */
  const mantel = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.28, 0.06), glow(PALETTE.flour));
  mantel.position.set(0, TOP_Y - 0.1, 0.6);
  g.add(mantel);

  /* La bandeja con la cúpula dorada: el festín servido, lo que más brilla. */
  const plato = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.54, 0.08, 16), plata);
  plato.position.y = TOP_Y + 0.11; plato.castShadow = true;
  g.add(plato);
  const domo = new THREE.Mesh(new THREE.SphereGeometry(0.42, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), glow(PALETTE.cintaItems[9]));
  domo.position.y = TOP_Y + 0.13;
  g.add(domo);
  const pomo = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), glow(PALETTE.cintaItems[9]));
  pomo.position.y = TOP_Y + 0.55;
  g.add(pomo);

  /* Dos candelabros de vela: el calor del banquete, sin gastar luz puntual. */
  for (const sx of [-1, 1]) {
    const palo = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.5, 6), plata);
    palo.position.set(sx * 0.82, TOP_Y + 0.32, -0.35); palo.castShadow = true;
    g.add(palo);
    const llama = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.16, 6), glow(PALETTE.flameCore));
    llama.position.set(sx * 0.82, TOP_Y + 0.65, -0.35);
    g.add(llama);
  }
  return g;
}
