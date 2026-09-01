import { CFG } from '../config.js';
import { worldXYZ } from '../world/farm.js';
import { makeMachineMesh } from '../world/machine-mesh.js';
import { MACHINE_NAMES } from './definitions.js';
import { sfx } from '../audio.js';
import { flash } from '../ui/hud.js';
import { coinTag } from '../ui/icons.js';

/* Colocar piezas: el fantasma, su rotación, la compra — y para las cintas el
   trazo en cadena al estilo de arrastrar en las fábricas de verdad: pones
   una, la siguiente queda en tu mano y el fantasma se orienta solo desde la
   última hacia donde mires. La rueda manda si giras a mano; el clic derecho
   suelta la herramienta. */

const ROT_POR_DELTA = { '0,-1': 0, '-1,0': Math.PI / 2, '0,1': Math.PI, '1,0': Math.PI * 1.5 };

/* La rotación con la que una cinta continuaría el trazo en este cuadro:
   desde la última colocada hacia aquí; sin cadena, siguiendo a la vecina que
   ya empuja hacia este cuadro. Sin pistas, ninguna (se respeta la rueda). */
export function sugerirRot(cinta, tile, ultima) {
  if (ultima) {
    const di = tile.i - ultima.i, dj = tile.j - ultima.j;
    if (Math.abs(di) + Math.abs(dj) === 1) return ROT_POR_DELTA[`${di},${dj}`];
  }
  for (const [di, dj] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) {
    const vecina = cinta.beltAt(tile.i + di, tile.j + dj);
    if (!vecina) continue;
    const [vi, vj] = { norte: [0, -1], sur: [0, 1], este: [1, 0], oeste: [-1, 0] }[vecina.dir];
    if (vecina.i + vi === tile.i && vecina.j + vj === tile.j) return ROT_POR_DELTA[`${-di + 0},${-dj + 0}`];
  }
  return null;
}

export function createColocar({ scene, machines, aiming, burst, onColocada }) {
  let placing = null, rot = 0, ghost = null;
  let ultima = null;      // la última cinta puesta: el ancla del trazo
  let manual = false;     // giraste con la rueda: se respeta hasta cambiar de cuadro
  let cuadroClave = '';

  function buildGhost(type) {
    if (ghost) scene.remove(ghost);
    ghost = makeMachineMesh(type);
    /* Se clona cada material para no teñir los compartidos; las hogazas y
       tartas del escaparate llevan un arreglo de materiales por mesh. */
    const traslucido = (m) => { const c = m.clone(); c.transparent = true; c.opacity = .5; return c; };
    ghost.traverse((o) => {
      if (o.isMesh) {
        if (Array.isArray(o.material)) o.material = o.material.map(traslucido);
        else if (o.material) o.material = traslucido(o.material);
        o.castShadow = false; o.userData.machine = undefined;
      }
    });
    ghost.visible = false;
    scene.add(ghost);
  }

  function start(type) { placing = type; ultima = null; manual = false; buildGhost(type); ghost.rotation.y = rot; }

  function cancel() { placing = null; if (ghost) ghost.visible = false; aiming.hideCoverage(); }

  function girar(paso) { if (!placing) return; rot += paso * Math.PI / 2; manual = true; if (ghost) ghost.rotation.y = rot; }

  /* Cada cuadro, con el tile bajo la mira: ajusta el trazo de la cadena. */
  function apuntar(tile) {
    if (!placing || !tile) return;
    const clave = `${tile.i},${tile.j}`;
    if (clave !== cuadroClave) { cuadroClave = clave; manual = false; }
    if (manual || placing !== 'cinta') return;
    const sugerida = sugerirRot(machines.cinta, tile, ultima);
    if (sugerida != null) rot = sugerida;
  }

  /* El clic de colocar. Devuelve el oro gastado (0 si no se pudo poner). */
  function poner(coins) {
    const tile = aiming.tileUnderCrosshair();
    if (!tile) return 0;
    if (!machines.canPlace(placing, tile)) { flash('Aquí no se puede', .8); sfx('low'); return 0; }
    const cost = CFG.mach[placing];
    if (coins < cost) { flash('No te alcanza el oro', .7); sfx('low'); return 0; }
    machines.place(placing, tile, rot);
    sfx('build');
    burst.spawn(...worldXYZ(tile.i, tile.j, 1), 'ember', 1.5);
    onColocada(placing);
    /* La cinta se queda en la mano: el trazo sigue hasta el clic derecho. */
    if (placing === 'cinta') ultima = { i: tile.i, j: tile.j };
    else cancel();
    return cost;
  }

  /* El clic de rueda sobre una máquina: comprar otra igual. */
  function repetir(machine, coins) {
    start(machine.type);
    const nombre = MACHINE_NAMES[machine.type], precio = CFG.mach[machine.type];
    if (coins < precio) flash(`Te falta para la ${nombre} · ${coinTag(precio)}`, 1.4);
    else flash(`Coloca la nueva ${nombre}`, 1.1);
    sfx('open');
  }

  return { start, cancel, girar, apuntar, poner, repetir,
    activa: () => Boolean(placing),
    estado: () => ({ placing, ghost, placeRot: rot }) };
}
