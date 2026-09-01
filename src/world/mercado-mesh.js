import * as THREE from 'three';
import { buildingMaterials } from './building-materials.js';
import { vestirPuesto } from './mercado-tema.js';

/* Los tres puestos del mercado junto a la aldea, fijos y decorativos. No son
   máquinas ni se compran: son el destino donde los duendes dejan lo que la
   granja vende sola. Los tres comparten el mismo esqueleto —postes, mostrador,
   cierre y tejado— y cada uno se viste con su toldo, su faldón y su mercancía
   (mercado-tema.js): un vistazo debe bastar para saber qué vende. El toldo y
   el faldón emiten apenas el acento para que la noche no los apague. */

/* Medidas del puesto. La boca da a la aldea (local -z): con la `rot` de
   MERCADO eso apunta al camino o al jugador, y el cierre de atrás queda del
   otro lado. postH y counter son comunes; el hueco de la plaza lo hace más
   pequeño al fondo (torta), que cierra la media plaza cruzando el camino sin
   bloquearlo: de 3.2 sólo ocupa 1.6 a cada lado del eje, y quedan pasillos. */
const STALL = { postH: 3.0, counter: 1.1 };
const TAM = {
  trigo: { width: 4.4, depth: 2.8 },
  harina: { width: 4.4, depth: 2.8 },
  torta: { width: 3.2, depth: 2.4 },
};

/* El radio del obstáculo se queda en 0.9 aunque el puesto sea más grande que
   la carreta: el mundo empuja a los duendes a 1.2 m del centro (0.9 + 0.3 del
   duende) y la tolerancia de llegada es 1.5 (ARRIVE en game/venta.js).
   Crecerlo rompería la entrega sin dar ningún error; lo vigila
   tests/venta.test.mjs. */
export function buildStall(mats, kind) {
  const dims = { ...STALL, ...TAM[kind] };
  const g = new THREE.Group();
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, dims.postH, 0.16), mats.timber);
      post.position.set((sx * dims.width) / 2, dims.postH / 2, (sz * dims.depth) / 2);
      post.castShadow = true;
      g.add(post);
    }
  }
  /* El mostrador de tablas: la superficie donde los duendes dejan su carga. */
  const counter = new THREE.Mesh(new THREE.BoxGeometry(dims.width, 0.16, dims.depth), mats.plank);
  counter.position.y = dims.counter;
  counter.castShadow = true;
  g.add(counter);
  /* Cierre trasero entramado del lado contrario a la boca (+z): así se lee
     hacia dónde mira el puesto, y el cliente queda de pie frente a él. */
  const back = new THREE.Mesh(new THREE.BoxGeometry(dims.width, 2.4, 0.12), mats.wall);
  back.position.set(0, 1.2, dims.depth / 2 + 0.06);
  back.castShadow = true;
  g.add(back);
  /* Tejadillo a dos aguas, como el resto del mercado del pueblo. */
  for (const s of [-1, 1]) {
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(dims.width + 0.5, 0.12, 1.5), mats.roof);
    canopy.position.set(0, dims.postH + 0.15, s * 0.6);
    canopy.rotation.x = s * 0.5;
    canopy.castShadow = true;
    g.add(canopy);
  }
  /* El vestido temático: toldo, faldón y mercancía. */
  vestirPuesto(g, mats, kind, dims);
  return g;
}

export function createMercado(scene, { mercado, groundY, obstacles }) {
  const meshes = [];
  const mats = buildingMaterials();

  for (const kind of Object.keys(mercado)) {
    const spot = mercado[kind];
    const g = buildStall(mats, kind);
    g.position.set(spot.x, groundY(spot.x, spot.z), spot.z);
    g.rotation.y = spot.rot || 0;
    scene.add(g);
    /* Se registran para que la mira las reconozca y enseñe su nombre. */
    g.traverse((o) => { if (o.isMesh) { o.userData.venta = { kind, n: spot.n }; meshes.push(o); } });
    obstacles.add(spot.x, spot.z, 0.9, 'mercado');
  }

  return { meshes };
}