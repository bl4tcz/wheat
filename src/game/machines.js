import * as THREE from 'three';
import { CFG, MACHINE_RADIUS } from '../config.js';
import { STYLE } from '../style/settings.js';
import { PALETTE } from '../style/palette.js';
import { makeMachineMesh } from '../world/machine-mesh.js';
import { worldXZ, worldXYZ } from '../world/farm.js';
import { growTime, tickLen, millRate, bakeRate, harvestYield } from './rates.js';

/* Las máquinas puestas en la granja: colocarlas, quitarlas y hacerlas
   trabajar. Todas sacan y dejan en el mismo depósito (stock), así que no hay
   que conectar nada entre ellas: la cinta del molino a la panadería es
   decoración. */

const NEIGHBOURS = [[1, 0], [-1, 0], [0, 1], [0, -1]];

export function createMachines({ scene, farm, obstacles, smoke, belts, burst }) {
  const list = [];
  const meshes = [];
  let forgeLights = 0;

  const at = (i, j) => list.find((m) => m.i === i && m.j === j);
  const orthoMill = (i, j) => {
    for (const [di, dj] of NEIGHBOURS) {
      const m = at(i + di, j + dj);
      if (m && m.type === 'mill') return m;
    }
    return null;
  };

  /* Luz cálida saturada del horno/caldera, dentro del presupuesto de luces:
     pasado el límite la máquina se queda con su material emisivo, que a esta
     resolución casi no se distingue. */
  function addForgeLight(rec, color, y, z) {
    if (forgeLights >= STYLE.limits.machineLights) return;
    forgeLights++;
    const light = new THREE.PointLight(color, STYLE.forge.idle, STYLE.forge.distance, STYLE.torch.decay);
    light.position.set(0, y, z);
    rec.mesh.add(light);
    rec.light = light;
  }

  /* Los cuadros que va a trabajar la máquina, para enseñarlos antes de soltarla. */
  function coverage(type, tile) {
    if (type === 'harvester') {
      const list9 = [];
      for (let di = -1; di <= 1; di++) for (let dj = -1; dj <= 1; dj++) {
        const n = farm.tileAt(tile.i + di, tile.j + dj);
        if (n) list9.push({ i: n.i, j: n.j, c: PALETTE.preview });
      }
      return list9;
    }
    if (type === 'bakery') {
      const mills = [];
      for (const [di, dj] of NEIGHBOURS) {
        const m = at(tile.i + di, tile.j + dj);
        if (m && m.type === 'mill') mills.push({ i: tile.i + di, j: tile.j + dj, c: PALETTE.oven });
      }
      return mills;
    }
    return [];
  }

  function canPlace(type, tile) {
    if (at(tile.i, tile.j)) return false;
    // la panadería recibe del molino de al lado; no necesita tierra arada debajo
    if (type === 'bakery') return Boolean(orthoMill(tile.i, tile.j));
    return tile.state === 'tilled' || tile.state === 'growing' || tile.state === 'ripe';
  }

  function place(type, tile, rotation) {
    const mesh = makeMachineMesh(type);
    const [x, z] = worldXZ(tile.i, tile.j);
    mesh.position.set(x, 0, z);
    mesh.rotation.y = rotation;
    scene.add(mesh);
    const rec = { type, i: tile.i, j: tile.j, mesh, working: false, smoke: null };
    list.push(rec);
    obstacles.add(x, z, MACHINE_RADIUS[type], rec);
    mesh.traverse((o) => { if (o.isMesh) { o.userData.machine = rec; meshes.push(o); } });
    if (type === 'bakery') {
      rec.smoke = smoke.add(x + 0.55, 3.3, z, 1.4, () => rec.working);
      addForgeLight(rec, PALETTE.oven, 0.8, 0.9);
      const mill = orthoMill(tile.i, tile.j);
      if (mill) belts.add(mill, rec);
    }
    if (type === 'harvester') {
      rec.smoke = smoke.add(x - 0.3, 2.5, z, 1.1, () => rec.working);
      addForgeLight(rec, PALETTE.ember, 0.6, 0.8);
    }
    return rec;
  }

  /* Devuelve el oro que hay que reembolsar; el marcador lo lleva game.js. */
  function remove(rec) {
    scene.remove(rec.mesh);
    if (rec.light) forgeLights--;
    obstacles.remove(rec);
    burst.spawn(...worldXYZ(rec.i, rec.j, 1), 'ember', 1.4);
    for (let k = meshes.length - 1; k >= 0; k--) if (meshes[k].userData.machine === rec) meshes.splice(k, 1);
    list.splice(list.indexOf(rec), 1);
    smoke.remove(rec.smoke);
    belts.removeFor(rec);
    return Math.round(CFG.mach[rec.type] * CFG.refund);
  }

  /* Cuadros que atiende una cosechadora: el suyo y los 8 de alrededor, salvo
     los que ya tengan otra máquina encima. */
  function servedTiles(machine) {
    const served = [];
    for (let di = -1; di <= 1; di++) for (let dj = -1; dj <= 1; dj++) {
      const tile = farm.tileAt(machine.i + di, machine.j + dj);
      if (!tile) continue;
      if (at(tile.i, tile.j) && !(di === 0 && dj === 0)) continue;
      served.push(tile);
    }
    return served;
  }

  /* Rendimiento de la máquina apuntada. La cosechadora está limitada por lo
     que tarda el trigo en madurar; molino y panadería dan su capacidad máxima. */
  function rate(machine, up) {
    if (machine.type === 'harvester') {
      const n = servedTiles(machine).length;
      return { n: Math.round(n * harvestYield(up) * 60 / growTime(up)), unit: 'trigo/min' };
    }
    if (machine.type === 'mill') return { n: Math.round(millRate(up) * 60 / tickLen(up)), unit: 'harina/min máx' };
    return { n: Math.round(bakeRate(up) * 60 / tickLen(up)), unit: 'pan/min máx' };
  }

  /* Un tic de simulación: las cosechadoras recogen y siembran, los molinos
     muelen lo que haya y las panaderías hornean lo que los molinos dejaron. */
  function tick(stock, up) {
    for (const machine of list) {
      machine.working = false;
      if (machine.type !== 'harvester') continue;
      for (const tile of servedTiles(machine)) {
        if (tile.state === 'ripe') { stock.wheat += harvestYield(up); farm.setState(tile, 'growing'); machine.working = true; }
        else if (tile.state === 'tilled') { farm.setState(tile, 'growing'); machine.working = true; }
      }
    }
    const mills = list.filter((m) => m.type === 'mill');
    const bakeries = list.filter((m) => m.type === 'bakery');
    const toFlour = Math.min(stock.wheat, mills.length * millRate(up));
    stock.wheat -= toFlour; stock.flour += toFlour;
    if (toFlour > 0) for (const m of mills) m.working = true;
    const toBread = Math.min(stock.flour, bakeries.length * bakeRate(up));
    stock.flour -= toBread; stock.bread += toBread;
    if (toBread > 0) for (const m of bakeries) m.working = true;
    return list.some((m) => m.working);
  }

  /* Lo que se mueve mientras trabajan: aspas, brazos y el brillo del horno. */
  function animate(dt, clock) {
    for (const m of list) {
      const spin = m.mesh.userData.spin;
      if (spin && m.working) spin.rotation[m.mesh.userData.spinAxis] += dt * (m.type === 'harvester' ? 4 : 2.2);
      if (m.light) m.light.intensity = m.working
        ? STYLE.forge.intensity * (1 + Math.sin(clock * 14 + m.i) * 0.15)
        : STYLE.forge.idle;
    }
  }

  return { list, meshes, at, orthoMill, coverage, canPlace, place, remove, rate, tick, animate,
    count: (type) => list.filter((m) => m.type === type).length };
}
