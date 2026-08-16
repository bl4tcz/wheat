import * as THREE from 'three';
import { STYLE } from '../style/settings.js';

const vertexShader = `
attribute float aPhase;
attribute float aBase;
uniform float uTime;
varying float vGlow;
void main(){
  float pulse = sin(uTime * 0.9 + aPhase) * 0.5 + 0.5;
  vGlow = 0.25 + 0.75 * pow(pulse, 1.6);
  gl_PointSize = aBase * (0.75 + 0.45 * vGlow);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

/* La estrella no es un píxel fijo: al brillar pasa de punto a cruz, que es
   como el pixel art representa el centelleo. */
const fragmentShader = `
varying float vGlow;
void main(){
  vec2 p = gl_PointCoord - 0.5;
  float box = step(max(abs(p.x), abs(p.y)), 0.24);
  float cross = step(min(abs(p.x), abs(p.y)), 0.13);
  float shape = mix(box, max(box, cross), step(0.78, vGlow));
  if (shape < 0.5) discard;
  gl_FragColor = vec4(vec3(1.0), vGlow);
}`;

export function createStarField() {
  const positions = [];
  const phases = [];
  const sizes = [];
  for (let i = 0; i < STYLE.stars.count; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(Math.random() * 0.9);
    const r = STYLE.stars.radius;
    positions.push(
      r * Math.sin(phi) * Math.cos(theta),
      r * Math.cos(phi),
      r * Math.sin(phi) * Math.sin(theta),
    );
    phases.push(Math.random() * 6.28);
    sizes.push(STYLE.stars.size * (0.7 + Math.random() * 1.1));
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('aPhase', new THREE.Float32BufferAttribute(phases, 1));
  geometry.setAttribute('aBase', new THREE.Float32BufferAttribute(sizes, 1));
  const uniforms = { uTime: { value: 0 } };
  const material = new THREE.ShaderMaterial({
    uniforms, vertexShader, fragmentShader, transparent: true, depthWrite: false, fog: false,
  });
  const points = new THREE.Points(geometry, material);
  points.frustumCulled = false;
  return { points, update(seconds) { uniforms.uTime.value = seconds; } };
}
