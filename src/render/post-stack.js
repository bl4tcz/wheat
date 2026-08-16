import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { GammaCorrectionShader } from 'three/examples/jsm/shaders/GammaCorrectionShader.js';
import { ColorGradeShader } from './color-grade.js';
import { STYLE } from '../style/settings.js';
import { pixelSize } from './pixel-size.js';

/* Cadena de posprocesado, toda a resolución interna baja (barata):
   escena -> bloom sobre emisores -> grading -> corrección gamma a pantalla.
   El pase de gamma es obligatorio: el composer trabaja en lineal y sólo el
   último pase escribe en sRGB. */
export function createPostStack(renderer, scene, camera) {
  const { w, h } = pixelSize();
  const composer = new EffectComposer(renderer);
  composer.setSize(w, h);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(
    new THREE.Vector2(w, h),
    STYLE.bloom.strength,
    STYLE.bloom.radius,
    STYLE.bloom.threshold,
  );
  composer.addPass(bloom);
  composer.addPass(new ShaderPass(ColorGradeShader));
  const gamma = new ShaderPass(GammaCorrectionShader);
  gamma.renderToScreen = true;
  composer.addPass(gamma);
  return composer;
}
