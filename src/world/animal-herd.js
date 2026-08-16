import { ANIMAL_KINDS } from './animal-kinds.js';
import { buildAnimalSprite } from './animal-sprite.js';
import { makeRng } from './rng.js';

const GRAZE_MIN = 5, GRAZE_SPAN = 9;
const WALK_MIN = 4, WALK_SPAN = 7;
const ARRIVE = 0.6;
const STEP_FPS = 6;
const GRAZE_FRAME = 2;
const BOB = 0.05;
const PLACE_TRIES = 12;
const FLIP_DEADZONE = 0.15;

function pickSpot(rng, blocked, minR, maxR) {
  for (let i = 0; i < PLACE_TRIES; i++) {
    const angle = rng() * Math.PI * 2;
    const radius = minR + rng() * (maxR - minR);
    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius;
    if (!blocked(x, z)) return { x, z };
  }
  return null;
}

function showFrame(animal, index) {
  if (animal.frame === index) return;
  animal.frame = index;
  animal.material.map = animal.frames[index];
  animal.material.needsUpdate = true;
}

/* Ganado suelto: camina hacia un punto, se para a pastar y vuelve a andar.
   El sprite gira siempre hacia la cámara y se voltea según ande a izquierda
   o derecha del jugador. */
export function createAnimalHerd(scene, { minR, maxR, seed, blocked, groundY, obstacles, radius }) {
  const rng = makeRng(seed);
  const herd = [];

  for (const kind of ANIMAL_KINDS) {
    for (let i = 0; i < kind.count; i++) {
      const spot = pickSpot(rng, blocked, minR, maxR);
      if (!spot) continue;
      const built = buildAnimalSprite(kind);
      built.group.position.set(spot.x, groundY(spot.x, spot.z), spot.z);
      scene.add(built.group);
      const target = pickSpot(rng, blocked, minR, maxR) || spot;
      herd.push({
        ...built,
        speed: kind.speed,
        phase: rng() * 6.28,
        frame: 0,
        facing: 1,
        grazing: rng() > 0.5,
        timer: GRAZE_MIN + rng() * GRAZE_SPAN,
        tx: target.x,
        tz: target.z,
      });
    }
  }

  const retarget = (animal) => {
    const spot = pickSpot(rng, blocked, minR, maxR);
    if (!spot) return;
    animal.tx = spot.x;
    animal.tz = spot.z;
  };

  return {
    update(dt, time, camera) {
      for (const a of herd) {
        const pos = a.group.position;
        a.mesh.rotation.y = Math.atan2(camera.position.x - pos.x, camera.position.z - pos.z);
        a.timer -= dt;

        if (a.grazing) {
          showFrame(a, GRAZE_FRAME);
          pos.y = groundY(pos.x, pos.z) + Math.sin(time * 3 + a.phase) * 0.015;
          if (a.timer <= 0) {
            a.grazing = false;
            a.timer = WALK_MIN + rng() * WALK_SPAN;
            retarget(a);
          }
          continue;
        }

        const dx = a.tx - pos.x;
        const dz = a.tz - pos.z;
        const dist = Math.hypot(dx, dz);
        if (dist < ARRIVE || a.timer <= 0) {
          a.grazing = true;
          a.timer = GRAZE_MIN + rng() * GRAZE_SPAN;
          continue;
        }
        const step = (a.speed * dt) / dist;
        pos.x += dx * step;
        pos.z += dz * step;
        obstacles.push(pos, radius);
        pos.y = groundY(pos.x, pos.z) + Math.abs(Math.sin(time * a.speed * 6 + a.phase)) * BOB;
        showFrame(a, Math.floor(time * STEP_FPS + a.phase) % 2);
        /* El sprite mira a la derecha. "Derecha de pantalla" es el producto
           escalar de la velocidad con el vector derecha de la cámara; con el
           signo invertido el animal caminaba de espaldas. El umbral evita que
           parpadee cuando anda casi hacia la cámara. */
        const toCamX = camera.position.x - pos.x;
        const toCamZ = camera.position.z - pos.z;
        const screenward = (dx * toCamZ - dz * toCamX) / (dist * Math.hypot(toCamX, toCamZ));
        if (Math.abs(screenward) > FLIP_DEADZONE) a.facing = screenward > 0 ? 1 : -1;
        a.mesh.scale.x = a.facing;
      }
    },
  };
}
