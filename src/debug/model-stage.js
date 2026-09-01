import * as THREE from 'three';
import { STYLE } from '../style/settings.js';
import { PALETTE } from '../style/palette.js';
import { createPixelRenderer } from '../render/pixel-renderer.js';
import { createPostStack } from '../render/post-stack.js';
import { pixelSize } from '../render/pixel-size.js';

/* Escena del visor de /dev/models: el mismo render retro que el juego (baja
   resolución, bloom, grading y gamma al final) sobre un fondo neutro y una
   rejilla tenue para leer la escala de cada modelo. Sin sombras: basta un
   hemi con una direccional que modele los escalones del toon. */

const HEMI = { cielo: 0x9ab0ff, suelo: 0x181018, fuerza: 0.85 };
const KEY = { color: 0xfff1d4, fuerza: 1.05, pos: [4, 8, 6] };
const REJILLA = { size: 60, divisiones: 30 };

export function createModelStage(container) {
  const renderer = createPixelRenderer();
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(PALETTE.night);
  scene.add(new THREE.HemisphereLight(HEMI.cielo, HEMI.suelo, HEMI.fuerza));
  const key = new THREE.DirectionalLight(KEY.color, KEY.fuerza);
  key.position.set(...KEY.pos);
  scene.add(key);

  const rejilla = new THREE.GridHelper(
    REJILLA.size, REJILLA.divisiones, PALETTE.skyMid, PALETTE.stoneDark,
  );
  scene.add(rejilla);

  const camera = new THREE.PerspectiveCamera(
    STYLE.visor.fov, innerWidth / innerHeight, STYLE.visor.near, STYLE.visor.far,
  );
  camera.position.set(0, 4, 10);
  camera.lookAt(0, 0, 0);

  const composer = createPostStack(renderer, scene, camera);

  function resize() {
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    const { w, h } = pixelSize();
    renderer.setSize(w, h, false);
    composer.setSize(w, h);
  }
  addEventListener('resize', resize);

  return {
    renderer,
    scene,
    camera,
    composer,
    dispose() {
      removeEventListener('resize', resize);
      container.removeChild(renderer.domElement);
      renderer.dispose();
    },
  };
}