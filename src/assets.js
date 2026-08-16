import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { TextureLoader } from 'three';

/* =====================================================================
   AssetManager
   Carga modelos GLTF y texturas desde /public/assets si existen.
   Si un archivo no está, deja el slot en null y el juego usa su
   respaldo procedural (así el proyecto corre aunque falten assets).

   Para usar un modelo real: exporta un .glb con el mismo nombre del
   slot y ponlo en public/assets/models/. El modelo debería estar
   centrado en el origen, mirar hacia -Z y medir ~2 unidades de ancho
   (1 unidad = 1 parcela = 2.2 m aprox.). Escala/ajusta en Blender.
   ===================================================================== */

const MODEL_PATHS = {
  harvester: '/assets/models/harvester.glb', // trilladora a vapor
  mill:      '/assets/models/mill.glb',      // molino
  bakery:    '/assets/models/bakery.glb',    // panadería
  house:     '/assets/models/house.glb',     // casa del aldeano (opcional)
  cart:      '/assets/models/cart.glb',      // carreta del Rey (opcional)
  wheat:     '/assets/models/wheat.glb',     // mata de trigo (opcional)
};

const store = {};

function loadModel(loader, key, url) {
  return new Promise((resolve) => {
    loader.load(
      url,
      (gltf) => {
        const root = gltf.scene || gltf.scenes?.[0] || null;
        if (root) root.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
        store[key] = root;
        resolve();
      },
      undefined,
      () => { store[key] = null; resolve(); } // no existe / error -> respaldo procedural
    );
  });
}

export const Assets = {
  /** Devuelve el THREE.Object3D del modelo (para clonar) o null si no hay. */
  model(key) { return store[key] || null; },

  /** Carga todos los modelos declarados. Resuelve siempre (aunque falten). */
  async load() {
    const loader = new GLTFLoader();
    await Promise.all(Object.entries(MODEL_PATHS).map(([k, url]) => loadModel(loader, k, url)));
    return store;
  },

  /**
   * Textura PBR opcional. Uso:
   *   const t = Assets.texture('/assets/textures/soil_hard/color.jpg', 4);
   * Devuelve null si no carga.
   */
  texture(url, repeat = 1) {
    return new Promise((resolve) => {
      new TextureLoader().load(
        url,
        (t) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat, repeat); t.anisotropy = 8; resolve(t); },
        undefined,
        () => resolve(null)
      );
    });
  },
};
