import * as THREE from 'three';
import { STYLE } from '../style/settings.js';
import { PALETTE } from '../style/palette.js';

/* Iluminación global fría y tenue: mantiene el mapa en penumbra constante
   para que sólo las point lights saturadas y los emisores destaquen.
   La única luz que proyecta sombra es la luna: sombra dura (BasicShadowMap)
   y mapa pequeño, para bordes escalonados y visibles. */
export function buildNightRig(scene) {
  const day = STYLE.night.dayMode;
  const hemi = new THREE.HemisphereLight(
    day ? 0xbfd8ff : PALETTE.moonlight,
    day ? 0x6e5a38 : PALETTE.night,
    day ? 0.55 : STYLE.night.hemi,
  );
  scene.add(hemi);

  const moon = new THREE.DirectionalLight(
    day ? 0xfff1d4 : PALETTE.moonlight,
    day ? 1.35 : STYLE.night.moon,
  );
  moon.position.set(...STYLE.night.moonAngle);
  moon.castShadow = true;
  moon.shadow.mapSize.set(STYLE.render.shadowMapSize, STYLE.render.shadowMapSize);
  moon.shadow.bias = STYLE.render.shadowBias;
  const cam = moon.shadow.camera;
  const extent = STYLE.render.shadowExtent;
  cam.left = -extent;
  cam.right = extent;
  cam.top = extent;
  cam.bottom = -extent;
  cam.near = 1;
  cam.far = 140;
  scene.add(moon);

  return { hemi, moon };
}
