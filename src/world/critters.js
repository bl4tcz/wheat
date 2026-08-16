import { buildAnimalSprite } from './animal-sprite.js';

/* Tres bichos con nombre escondidos por la granja. El gato nunca alcanza al
   ratón a propósito: corre un poco menos y el ratón huye en cuanto lo tiene
   encima, así la persecución no se acaba nunca. */
/* Algo más grandes de lo real: a tamaño natural el pollito son tres píxeles a
   veinte metros y no habría manera de dar con él. */
const MOUSE = { name: 'mouse', height: 0.42, speed: 3.4 };
const CAT = { name: 'cat', height: 0.8, speed: 3.0 };
const CHICK = { name: 'chick', height: 0.45, speed: 0.8 };
const NAMES = { mouse: "Nichel Nicol's", cat: 'Punch of cream', chick: 'Colson' };

const FLEE_DISTANCE = 2.6;
const ARRIVE = 0.5;
const CHICK_RADIUS = 3.2;
const CRITTER_RADIUS = 0.2;
const PECK_EVERY = 4;
const STEP_FPS = 9;

function spawn(scene, kind, x, z, groundY) {
  const built = buildAnimalSprite(kind);
  built.group.position.set(x, groundY(x, z), z);
  built.mesh.userData.critter = NAMES[kind.name];
  scene.add(built.group);
  return { ...built, speed: kind.speed, frame: 0, facing: 1, tx: x, tz: z, timer: 0 };
}

function showFrame(critter, index) {
  if (critter.frame === index) return;
  critter.frame = index;
  critter.material.map = critter.frames[index];
  critter.material.needsUpdate = true;
}

function faceCamera(critter, camera) {
  const p = critter.group.position;
  critter.mesh.rotation.y = Math.atan2(camera.position.x - p.x, camera.position.z - p.z);
}

function walk(critter, dt, time, groundY, obstacles) {
  const p = critter.group.position;
  const dx = critter.tx - p.x;
  const dz = critter.tz - p.z;
  const dist = Math.hypot(dx, dz);
  if (dist < ARRIVE) return false;
  const step = (critter.speed * dt) / dist;
  p.x += dx * step;
  p.z += dz * step;
  obstacles.push(p, CRITTER_RADIUS);
  p.y = groundY(p.x, p.z) + Math.abs(Math.sin(time * critter.speed * 5)) * 0.04;
  showFrame(critter, Math.floor(time * STEP_FPS) % 2);
  return true;
}

function sideways(critter, dx, dz, dist, camera) {
  const p = critter.group.position;
  const toCamX = camera.position.x - p.x;
  const toCamZ = camera.position.z - p.z;
  const across = (dx * toCamZ - dz * toCamX) / (dist * Math.hypot(toCamX, toCamZ) || 1);
  if (Math.abs(across) > 0.15) critter.facing = across > 0 ? 1 : -1;
  critter.mesh.scale.x = critter.facing;
}

export function createCritters(scene, { chaseX, chaseZ, chaseRadius, houseX, houseZ, groundY, rng, obstacles }) {
  const mouse = spawn(scene, MOUSE, chaseX, chaseZ, groundY);
  const cat = spawn(scene, CAT, chaseX - 3, chaseZ - 2, groundY);
  const chick = spawn(scene, CHICK, houseX, houseZ, groundY);

  const roam = (critter, cx, cz, radius) => {
    const angle = rng() * Math.PI * 2;
    const reach = radius * (0.4 + rng() * 0.6);
    critter.tx = cx + Math.cos(angle) * reach;
    critter.tz = cz + Math.sin(angle) * reach;
  };
  roam(mouse, chaseX, chaseZ, chaseRadius);
  roam(chick, houseX, houseZ, CHICK_RADIUS);

  return {
    meshes: [mouse.mesh, cat.mesh, chick.mesh],
    update(dt, time, camera) {
      for (const critter of [mouse, cat, chick]) faceCamera(critter, camera);

      // el ratón huye si el gato se le pega, y si no, corretea sin rumbo
      const gap = Math.hypot(cat.group.position.x - mouse.group.position.x,
        cat.group.position.z - mouse.group.position.z);
      if (gap < FLEE_DISTANCE || !walk(mouse, dt, time, groundY, obstacles)) roam(mouse, chaseX, chaseZ, chaseRadius);
      sideways(mouse, mouse.tx - mouse.group.position.x, mouse.tz - mouse.group.position.z, 1, camera);

      cat.tx = mouse.group.position.x;
      cat.tz = mouse.group.position.z;
      walk(cat, dt, time, groundY, obstacles);
      sideways(cat, cat.tx - cat.group.position.x, cat.tz - cat.group.position.z, 1, camera);

      chick.timer -= dt;
      if (chick.timer <= 0) { chick.timer = PECK_EVERY; roam(chick, houseX, houseZ, CHICK_RADIUS); }
      if (!walk(chick, dt, time, groundY, obstacles)) showFrame(chick, 2);
    },
  };
}
