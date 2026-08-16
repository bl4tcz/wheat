import * as THREE from 'three';
import { STYLE } from '../style/settings.js';
import { PALETTE } from '../style/palette.js';
import { toonMaterial } from '../materials/toon-material.js';

const POST_SIZE = 0.16;
const FLAME_SIZE = 0.22;

/* Antorcha: poste low-poly + llama emisiva (unlit, la recoge el bloom) +
   point light saturada con parpadeo. No proyecta sombra a propósito. */
export function createTorch(scene, x, z, seed) {
  const group = new THREE.Group();
  group.position.set(x, 0, z);

  const post = new THREE.Mesh(
    new THREE.BoxGeometry(POST_SIZE, STYLE.torch.height, POST_SIZE),
    toonMaterial({ color: PALETTE.woodDark }),
  );
  post.position.y = STYLE.torch.height / 2;
  post.castShadow = true;
  group.add(post);

  const flame = new THREE.Mesh(
    new THREE.OctahedronGeometry(FLAME_SIZE, 0),
    new THREE.MeshBasicMaterial({ color: PALETTE.flameCore, fog: false }),
  );
  flame.position.y = STYLE.torch.height + FLAME_SIZE;
  flame.scale.set(1, 1.7, 1);
  group.add(flame);

  const light = new THREE.PointLight(
    PALETTE.flame,
    STYLE.torch.intensity,
    STYLE.torch.distance,
    STYLE.torch.decay,
  );
  light.position.y = STYLE.torch.height + FLAME_SIZE;
  group.add(light);
  scene.add(group);

  return {
    group,
    update(time) {
      const wave = Math.sin(time * STYLE.torch.flickerSpeed + seed)
        * Math.sin(time * STYLE.torch.flickerSpeed * 0.37 + seed * 2);
      light.intensity = STYLE.torch.intensity * (1 + wave * STYLE.torch.flicker);
      flame.scale.y = 1.7 + wave * 0.3;
      flame.rotation.y = time * 2 + seed;
    },
  };
}
