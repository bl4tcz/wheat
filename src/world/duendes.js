import * as THREE from 'three';
import { DUENDE_RADIUS } from '../config.js';
import { duendeFrames, buildDuendeSprite } from './duende-sprite.js';
import { makeCintaModelo } from './cinta-modelos.js';

/* Los duendes granjeros: los sprites que llevan la venta de la granja a la
   aldea. La verdad —posiciones, viajes, cargas— vive en game/venta.js; aquí
   sólo se pinta lo que esa simulación dice: tres variantes de cuadro —paso,
   descanso y carga— y el modelo 3D del producto en las manos cuando va
   cargado. El producto es el mismo de las cintas (makeCintaModelo). */

const DUENDE_HEIGHT = 0.9;
const STEP_FPS = 7;
const BOB = 0.05;
const FLIP_DEADZONE = 0.15;
const CARGA_ESCALA = 0.6;

function showFrame(s, texture) {
  if (s.material.map === texture) return;
  s.material.map = texture;
  s.material.needsUpdate = true;
}

/* Cuelga del ancla `manos` el modelo del producto que lleva el duende. Los
   modelos de la cinta vienen cacheados y compartidos: aquí sólo se hace un
   Mesh nuevo que los referencia, y se suelta el anterior al cambiar de clase. */
function sincronizarCarga(s, kind) {
  if (s.kind === kind) return;
  s.kind = kind;
  if (s.cargado) {
    s.manos.remove(s.cargado);
    s.cargado = null;
  }
  if (!kind) return;
  const { geometry, materials } = makeCintaModelo(kind);
  const modelo = new THREE.Mesh(geometry, materials);
  modelo.scale.setScalar(CARGA_ESCALA);
  s.manos.add(modelo);
  s.cargado = modelo;
}

export function createDuendes(scene, { venta, groundY, obstacles, camera }) {
  const estado = venta.estado();
  const frames = duendeFrames({ height: DUENDE_HEIGHT });
  const sprites = estado.map((d) => {
    const built = buildDuendeSprite({ frames, height: DUENDE_HEIGHT });
    built.mesh.userData.duende = true;
    scene.add(built.group);
    /* La fase se copia en el sprite: el duende de la simulación la expone
       como `phase`, y el bulto, el balanceo y el paso la leen de aquí. */
    return { ...built, fase: d.phase, cargado: null, kind: null };
  });

  function update(dt, time, camera) {
    for (let i = 0; i < sprites.length; i++) {
      const d = estado[i];
      const s = sprites[i];
      const x = d.x, z = d.z;
      const pos = s.group.position;
      pos.x = x; pos.z = z;
      const moving = d.state !== 'idle';
      const bob = moving
        ? Math.abs(Math.sin(time * 6 + s.fase)) * BOB
        : Math.sin(time * 2 + s.fase) * BOB * 0.5;
      pos.y = groundY(x, z) + bob;
      /* El cartel mira al jugador, y el volteo decide hacia qué lado anda. */
      s.mesh.rotation.y = Math.atan2(camera.position.x - x, camera.position.z - z);
      const dx = d.target ? d.target.x - x : 0;
      const dz = d.target ? d.target.z - z : 0;
      const dist = Math.hypot(dx, dz) || 1;
      const toCamX = camera.position.x - x;
      const toCamZ = camera.position.z - z;
      const screenward = (dx * toCamZ - dz * toCamX) / (dist * Math.hypot(toCamX, toCamZ));
      if (Math.abs(screenward) > FLIP_DEADZONE) d.dir = screenward > 0 ? 1 : -1;
      s.mesh.scale.x = d.dir;
      /* Cargado va con los brazos alzados; andando, el paso de cuatro cuadros;
         quieto, el de descanso. */
      const variante = d.kind != null ? 'carga' : moving ? 'paso' : 'descanso';
      const cuadro = variante === 'descanso' ? 0 : Math.floor(time * STEP_FPS + s.fase) % 4;
      showFrame(s, s.frames[variante][cuadro]);
      sincronizarCarga(s, d.kind);
      if (moving) {
        const vivo = { x, z };
        obstacles.push(vivo, DUENDE_RADIUS);
        d.x = vivo.x; d.z = vivo.z;   // el empuje del mundo también corre en la simulación
      }
    }
  }

  return { update };
}