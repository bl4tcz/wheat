import * as THREE from 'three';
import { CFG } from '../config.js';
import { PALETTE } from '../style/palette.js';
import { toonMaterial } from '../materials/toon-material.js';
import { timberBeam } from '../art/building-art.js';
import { buildAnimalSprite } from './animal-sprite.js';
import { makeRng } from './rng.js';

/* El corral de los transformadores vivos: valla al estilo de la granja,
   comedero al frente y animales como sprites 2D que miran a cámara. La
   colocación de cada animal sale de la semilla del cuadro: el mismo corral
   sale idéntico en cada partida. Sin vapor: aquí no hay ni humo ni luces. */

const POST = 0.14, ALTO = 0.9, LISTONES = [0.38, 0.7];

let mats = null;
function corralMats() {
  if (mats) return mats;
  mats = {
    madera: toonMaterial({ map: timberBeam(1, 2) }),
    oscuro: toonMaterial({ color: PALETTE.woodDark, flatShading: true }),
    grano: toonMaterial({ color: PALETTE.wheatRipe, emissive: PALETTE.wheatRipe, emissiveIntensity: 0.2 }),
    huevo: toonMaterial({ color: PALETTE.flour, emissive: PALETTE.flour, emissiveIntensity: 0.25 }),
    leche: toonMaterial({ color: PALETTE.flour, flatShading: true }),
  };
  return mats;
}

export function makeCorralMesh(type, seed = 1) {
  const g = new THREE.Group();
  const { madera, oscuro, grano, huevo, leche } = corralMats();
  const rng = makeRng(seed);
  const half = CFG.tile * 0.46;

  /* Valla perimetral con hueco al frente (sur), donde vive el comedero. */
  for (const [x, z] of [[-half, -half], [half, -half], [-half, half], [half, half], [0, -half]]) {
    const poste = new THREE.Mesh(new THREE.BoxGeometry(POST, ALTO, POST), madera);
    poste.position.set(x, ALTO / 2, z);
    poste.castShadow = true;
    g.add(poste);
  }
  for (const y of LISTONES) {
    for (const [x, z, rot, len] of [[0, -half, 0, half * 2], [-half, 0, Math.PI / 2, half * 2], [half, 0, Math.PI / 2, half * 2],
      [-half * 0.7, half, 0, half * 0.6], [half * 0.7, half, 0, half * 0.6]]) {
      const liston = new THREE.Mesh(new THREE.BoxGeometry(len, 0.08, 0.06), madera);
      liston.position.set(x, y, z);
      liston.rotation.y = rot;
      g.add(liston);
    }
  }

  /* El comedero: caja al frente con el grano a la vista; su relleno escala
     con lo que quede (userData.grano). */
  const comedero = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.3, 0.4), oscuro);
  comedero.position.set(0, 0.18, half - 0.28);
  g.add(comedero);
  const nivel = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.14, 0.3), grano);
  nivel.position.set(0, 0.3, half - 0.28);
  g.add(nivel);
  g.userData.grano = nivel;

  /* Los animales: gallinas o una vaca, sprites con sus cuadros de andar. */
  const def = type === 'gallinero' ? { name: 'hen', height: 0.5, n: 3 } : { name: 'cow', height: 1.5, n: 1 };
  g.userData.animales = [];
  for (let k = 0; k < def.n; k++) {
    const sprite = buildAnimalSprite({ name: def.name, height: def.height });
    /* El quad ya nace con la base en el origen (uprightQuad): subirlo aquí lo
       dejaría flotando media altura — la vaca, un palmo en el aire. */
    sprite.group.position.set((rng() - 0.5) * half * 1.2, 0, (rng() - 0.6) * half * 1.0);
    g.add(sprite.group);
    g.userData.animales.push({ ...sprite, fase: rng() * 6 });
  }

  /* El punto de recogida: huevos o cubos de leche que van apareciendo en el
     rincón oeste; visibles tantos como haya sin recoger (userData.nido). */
  g.userData.nido = [];
  for (let k = 0; k < CFG.nido; k++) {
    const producto = type === 'gallinero'
      ? new THREE.Mesh(new THREE.SphereGeometry(0.09, 6, 5), huevo)
      : new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.24, 7), leche);
    producto.position.set(-half + 0.28 + (k % 4) * 0.19, type === 'gallinero' ? 0.1 : 0.14, half - 0.6 - Math.floor(k / 4) * 0.22);
    producto.visible = false;
    g.add(producto);
    g.userData.nido.push(producto);
  }
  return g;
}

/* El refresco por cuadro: nivel del comedero, productos a la vista y el baile
   de los animales — quietos sin trigo, agachada breve cuando producen. Los
   sprites giran a cámara, como todo lo vivo del juego. */
export function updateCorral(rec, clock, camera) {
  const u = rec.mesh.userData;
  u.grano.scale.y = Math.max(0.04, rec.comedero / CFG.comedero);
  u.grano.visible = rec.comedero > 0;
  for (let k = 0; k < u.nido.length; k++) u.nido[k].visible = k < rec.nido;
  const activo = rec.comedero > 0 && rec.nido < CFG.nido;
  for (const animal of u.animales) {
    /* El sprite es hijo del corral, que ya está girado: al yaw de mundo hacia
       la cámara hay que restarle esa rotación, o el cartel queda de canto. */
    animal.group.rotation.y = Math.atan2(camera.position.x - rec.mesh.position.x, camera.position.z - rec.mesh.position.z)
      - rec.mesh.rotation.y;
    const brinco = activo ? Math.abs(Math.sin(clock * 2.6 + animal.fase)) * 0.07 : 0;
    const agachada = rec.anim > 0 ? -Math.sin((0.6 - rec.anim) / 0.6 * Math.PI) * 0.1 : 0;
    animal.group.position.y = brinco + agachada;
    if (activo) animal.material.map = animal.frames[Math.floor((clock * 4 + animal.fase) % animal.frames.length)];
  }
}
