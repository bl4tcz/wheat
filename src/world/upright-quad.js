import * as THREE from 'three';

/* Plano con la base en el origen y las normales hacia arriba. La normal
   vertical es lo que hace que un sprite que gira hacia la cámara no cambie de
   brillo al girar el jugador: se ilumina siempre como el suelo. */
export function uprightQuad(width, height) {
  const geometry = new THREE.PlaneGeometry(width, height);
  geometry.translate(0, height / 2, 0);
  const normals = geometry.getAttribute('normal');
  for (let i = 0; i < normals.count; i++) normals.setXYZ(i, 0, 1, 0);
  normals.needsUpdate = true;
  return geometry;
}
