import * as THREE from 'three';

const CORNERS = [[0, 0], [1, 0], [1, 1], [0, 1]];
const TRIANGLES = [0, 1, 2, 0, 2, 3];

/* Dos planos cruzados en X: la planta se ve desde cualquier ángulo sin tener
   que reorientarla cada cuadro. Las normales apuntan arriba a propósito, así
   la hoja recibe la luna igual que el suelo y no se oscurece de perfil. */
export function crossQuadGeometry(width, height) {
  const positions = [];
  const uvs = [];
  const normals = [];

  for (const axis of [0, 1]) {
    for (const index of TRIANGLES) {
      const [u, v] = CORNERS[index];
      const offset = (u - 0.5) * width;
      positions.push(
        axis === 0 ? offset : 0,
        v * height,
        axis === 0 ? 0 : offset,
      );
      uvs.push(u, v);
      normals.push(0, 1, 0);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geometry.computeBoundingSphere();
  return geometry;
}
