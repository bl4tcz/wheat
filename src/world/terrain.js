import * as THREE from 'three';
import { toonMaterial } from '../materials/toon-material.js';

/* Tres capas de ruido: la ancha da las lomas, las finas el grano del suelo. */
const OCTAVES = [
  { scale: 52, amp: 1.0 },
  { scale: 21, amp: 0.4 },
  { scale: 9, amp: 0.16 },
];
const FAR_BLEND = 70;

function hash(x, y) {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return n - Math.floor(n);
}

function valueNoise(x, y) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  return hash(xi, yi) * (1 - u) * (1 - v)
    + hash(xi + 1, yi) * u * (1 - v)
    + hash(xi, yi + 1) * (1 - u) * v
    + hash(xi + 1, yi + 1) * u * v;
}

function ridges(x, z) {
  let total = 0;
  for (const o of OCTAVES) total += (valueNoise(x / o.scale, z / o.scale) - 0.5) * 2 * o.amp;
  return total;
}

/* El relieve crece con la distancia: la granja y el camino quedan llanos y
   las lomas sólo aparecen donde el jugador no pisa. `flatness` (0..1) es lo
   que aplana las zonas construidas sin dejar un corte visible. */
export function createTerrain(scene, { size, segments, amplitude, farAmplitude, farStart, flatness, carve, map, color }) {
  const heightAt = (x, z) => {
    const flat = flatness(x, z);
    if (flat >= 1) return 0;
    const distance = Math.hypot(x, z);
    const far = THREE.MathUtils.smoothstep(distance, farStart, farStart + FAR_BLEND);
    let height = ridges(x, z) * (amplitude + far * farAmplitude) * (1 - flat);
    for (const basin of carve) {
      const d = Math.hypot(x - basin.x, z - basin.z);
      height -= basin.depth * (1 - THREE.MathUtils.smoothstep(d, basin.radius * 0.3, basin.radius * 1.5));
    }
    return height;
  };

  const geometry = new THREE.PlaneGeometry(size, size, segments, segments);
  geometry.rotateX(-Math.PI / 2);
  const position = geometry.attributes.position;
  for (let i = 0; i < position.count; i++) {
    position.setY(i, heightAt(position.getX(i), position.getZ(i)));
  }
  position.needsUpdate = true;
  geometry.computeVertexNormals();

  const mesh = new THREE.Mesh(geometry, toonMaterial({ map, color, flatShading: true }));
  mesh.position.y = -0.14;
  scene.add(mesh);
  return { mesh, heightAt };
}
