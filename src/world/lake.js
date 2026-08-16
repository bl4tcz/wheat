import * as THREE from 'three';
import { PALETTE } from '../style/palette.js';

const SEGMENTS = 14;

const vertexShader = `
uniform float uTime;
varying vec2 vLocal;
#include <fog_pars_vertex>
void main(){
  vLocal = position.xy;
  vec3 p = position;
  p.z += sin(p.x * 1.7 + uTime * 1.2) * 0.05 + sin(p.y * 2.3 - uTime * 0.9) * 0.04;
  vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
  #include <fog_vertex>
  gl_Position = projectionMatrix * mvPosition;
}`;

/* Bandas duras en vez de degradado y destellos que aparecen y desaparecen:
   agua que se lee como pixel art animado, no como un espejo. */
const fragmentShader = `
uniform float uTime;
uniform float uRadius;
uniform vec3 uDeep;
uniform vec3 uMid;
uniform vec3 uGlint;
varying vec2 vLocal;
#include <fog_pars_fragment>
void main(){
  float d = length(vLocal);
  float shore = uRadius * (0.86 + 0.14 * sin(atan(vLocal.y, vLocal.x) * 3.0 + 1.1));
  if (d > shore) discard;
  float w = sin(vLocal.x * 1.5 + uTime * 1.1) * 0.5 + sin(vLocal.y * 2.0 - uTime * 0.8) * 0.5;
  float band = floor((w * 0.5 + 0.5) * 3.0) / 2.0;
  vec3 col = mix(uDeep, uMid, clamp(band, 0.0, 1.0));
  float glint = step(0.93, sin(vLocal.x * 6.0 + uTime * 1.7) * 0.5 + 0.5) * step(d, shore * 0.86);
  col = mix(col, uGlint, glint * 0.7);
  gl_FragColor = vec4(col, 1.0);
  #include <fog_fragment>
}`;

export function createLake(scene, { x, z, radius, y }) {
  const uniforms = THREE.UniformsUtils.merge([
    THREE.UniformsLib.fog,
    {
      uTime: { value: 0 },
      uRadius: { value: radius },
      uDeep: { value: new THREE.Color(PALETTE.waterDeep) },
      uMid: { value: new THREE.Color(PALETTE.waterMid) },
      uGlint: { value: new THREE.Color(PALETTE.waterGlint) },
    },
  ]);
  const material = new THREE.ShaderMaterial({ uniforms, vertexShader, fragmentShader, fog: true });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(radius * 2, radius * 2, SEGMENTS, SEGMENTS), material);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(x, y, z);
  scene.add(mesh);
  return { mesh, update(seconds) { uniforms.uTime.value = seconds; } };
}
