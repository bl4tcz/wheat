import * as THREE from 'three';
import { PALETTE } from '../style/palette.js';
import { STYLE } from '../style/settings.js';

const vertexShader = `
attribute float aPhase;
uniform float uTime;
uniform float uDrift;
varying float vGlow;
void main(){
  vec3 p = position;
  p.x += sin(uTime * 0.6 + aPhase) * uDrift;
  p.y += sin(uTime * 0.9 + aPhase * 1.7) * 0.4;
  p.z += cos(uTime * 0.5 + aPhase * 1.3) * uDrift;
  vGlow = pow(max(0.0, sin(uTime * 1.6 + aPhase * 2.3)), 4.0);
  gl_PointSize = 3.0;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}`;

const fragmentShader = `
uniform vec3 uColor;
varying float vGlow;
void main(){
  if (vGlow < 0.04) discard;
  gl_FragColor = vec4(uColor, vGlow);
}`;

/* Luciérnagas: puntos aditivos que se encienden y apagan y vagan despacio.
   Sin luz real, sólo emisión — el bloom hace el resto. */
export function createFireflySwarm(scene, { count, minR, maxR, blocked, groundY }) {
  const positions = [];
  const phases = [];
  for (let i = 0; i < count * 4 && positions.length < count * 3; i++) {
    const angle = Math.random() * Math.PI * 2;
    const radius = minR + Math.random() * (maxR - minR);
    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius;
    if (blocked(x, z)) continue;
    positions.push(x, groundY(x, z) + 0.5 + Math.random() * 1.8, z);
    phases.push(Math.random() * 6.28);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('aPhase', new THREE.Float32BufferAttribute(phases, 1));
  const uniforms = {
    uTime: { value: 0 },
    uDrift: { value: STYLE.fireflies.drift },
    uColor: { value: new THREE.Color(PALETTE.firefly) },
  };
  const material = new THREE.ShaderMaterial({
    uniforms, vertexShader, fragmentShader,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false,
  });
  const points = new THREE.Points(geometry, material);
  scene.add(points);
  return { points, update(seconds) { uniforms.uTime.value = seconds; } };
}
