import * as THREE from 'three';
import { CFG, CRITTER_REACH } from '../config.js';
import { PALETTE } from '../style/palette.js';
import { MACHINE_INFO, SOIL_NAMES } from './definitions.js';
import { canTill, tillCost, sweepRadius } from './rates.js';
import { worldXZ } from '../world/farm.js';
import { coinTag } from '../ui/icons.js';
import { setPrompt, setCursor, toolPill, hideToolPill, showInspect, hideInspect } from '../ui/hud.js';

/* Qué está mirando el jugador y qué le cuenta el HUD por ello. Un rayo desde el
   centro de la pantalla cada cuadro; lo que devuelve decide el cursor, el texto
   de acción, la herramienta en la mano y los cuadros resaltados. */

export function createAiming({ camera, farm, machines, critters, marks, vm }) {
  const raycaster = new THREE.Raycaster();
  const center = { x: 0, y: 0 };
  const cast = (objects) => { raycaster.setFromCamera(center, camera); return raycaster.intersectObjects(objects); };
  const tileMeshes = () => farm.tiles.map((t) => t.mesh);

  function showCoverage(list) {
    let k = 0;
    for (; k < list.length && k < marks.quads.length; k++) {
      const quad = marks.quads[k];
      const [x, z] = worldXZ(list[k].i, list[k].j);
      quad.position.set(x, 0.15, z);
      quad.material.color.setHex(list[k].c);
      quad.visible = true;
    }
    for (; k < marks.quads.length; k++) marks.quads[k].visible = false;
  }
  const hideCoverage = () => { for (const quad of marks.quads) quad.visible = false; };

  /* Cuadros que caerían de un solo clic con el brazo actual. */
  function sweepCoverage(tile, state, up) {
    const list = [];
    const r = sweepRadius(up);
    for (let di = -r; di <= r; di++) for (let dj = -r; dj <= r; dj++) {
      const n = farm.tileAt(tile.i + di, tile.j + dj);
      if (n && n.state === state && !machines.at(n.i, n.j)) {
        list.push({ i: n.i, j: n.j, c: state === 'ripe' ? PALETTE.previewWarm : PALETTE.preview });
      }
    }
    return list;
  }

  function promptFor(tile, up, kingTool, coins) {
    if (machines.at(tile.i, tile.j)) return '';
    if (tile.state === 'ripe') return 'Mantén clic: recoger el trigo';
    if (tile.state === 'tilled') return 'Mantén clic: sembrar trigo';
    if (tile.state === 'growing') return 'Creciendo… espera a que esté dorado';
    if (tile.state !== 'untreated') return '';
    const name = SOIL_NAMES[tile.hardness];
    if (!canTill(tile, up, kingTool)) return `${name} — te hace falta una herramienta mejor`;
    const cost = tillCost(kingTool);
    if (cost && coins < cost) return `Arar ${name} cuesta ${coinTag(cost)} y no te alcanza`;
    return `Clic: arar ${name}${cost ? ` · ${coinTag(cost)}` : ' · gratis'}`;
  }

  /* Previsualización mientras se coloca una máquina. */
  function aimPlacing(hits, { placing, ghost, placeRot }) {
    const hit = hits.find((h) => h.distance <= CFG.reach && h.object.userData.tile);
    if (hit) {
      const tile = hit.object.userData.tile;
      const [x, z] = worldXZ(tile.i, tile.j);
      ghost.position.set(x, 0, z);
      ghost.rotation.y = placeRot;
      ghost.visible = true;
      const ok = machines.canPlace(placing, tile);
      ghost.traverse((o) => { if (o.isMesh) o.material.color.setHex(ok ? PALETTE.place : PALETTE.reject); });
      showCoverage(machines.coverage(placing, tile));
      setPrompt(ok ? 'Clic: poner aquí · rueda: girar · clic derecho: cancelar'
        : (placing === 'bakery' ? 'La panadería tiene que ir pegada a un molino' : 'Sólo cabe en tierra arada y libre'));
    } else {
      ghost.visible = false;
      hideCoverage();
      setPrompt('Busca dónde ponerla · rueda: girar');
    }
    marks.highlight.visible = false;
    hideInspect();
    setCursor(null);
    hideToolPill();
  }

  function aimMachine(machine, up) {
    marks.highlight.visible = false;
    setPrompt(`Mantén clic derecho: desarmar y recuperar ${coinTag(Math.round(CFG.mach[machine.type] * CFG.refund))}`
      + '   ·   clic de rueda: comprar otra igual');
    setCursor('trash-2', 'red');
    hideToolPill();
    const info = MACHINE_INFO[machine.type];
    const rate = machines.rate(machine, up);
    showInspect({ name: info.n, description: info.d, rate: rate.n, unit: rate.unit, working: machine.working });
  }

  function aimTile(tile, { up, kingTool, coins }) {
    const [x, z] = worldXZ(tile.i, tile.j);
    marks.highlight.position.set(x, 0.13, z);
    marks.highlight.visible = true;
    setPrompt(promptFor(tile, up, kingTool, coins));
    if (tile.state === 'ripe') {
      setCursor('hand', 'gold'); vm.setTool('scythe'); toolPill('hand', 'Recoger');
      showCoverage(sweepCoverage(tile, 'ripe', up));
    } else if (tile.state === 'tilled') {
      setCursor('sprout', 'gold'); vm.setTool('pouch'); toolPill('sprout', 'Sembrar');
      showCoverage(sweepCoverage(tile, 'tilled', up));
    } else if (tile.state === 'untreated') {
      const ok = canTill(tile, up, kingTool) && coins >= tillCost(kingTool);
      setCursor('shovel', ok ? 'gold' : 'grey'); vm.setTool('hoe'); toolPill('shovel', 'Arar');
      hideCoverage();
    } else {
      setCursor('hourglass', 'grey'); hideToolPill(); hideCoverage();
    }
  }

  return {
    hideCoverage,
    machineUnderCrosshair() {
      const hit = cast(machines.meshes).find((h) => h.distance <= CFG.reach);
      return hit ? hit.object.userData.machine : null;
    },
    tileUnderCrosshair() {
      const hit = cast(tileMeshes()).find((h) => h.distance <= CFG.reach);
      return hit ? hit.object.userData.tile : null;
    },
    /* Devuelve qué hay bajo el punto de mira; el HUD ya queda actualizado. */
    update(state) {
      const hits = cast(tileMeshes().concat(machines.meshes));
      const hit = hits.find((h) => h.distance <= CFG.reach);
      if (state.placing) { aimPlacing(hits, state); return { target: null, machine: null }; }
      hideCoverage();
      // los bichos con nombre ganan si están más cerca que la parcela apuntada
      const critter = cast(critters.meshes).find((h) => h.distance <= CRITTER_REACH);
      if (critter && (!hit || critter.distance < hit.distance)) {
        marks.highlight.visible = false;
        hideInspect();
        setPrompt(critter.object.userData.critter, 'name');
        setCursor('hand', 'gold');
        hideToolPill();
        return { target: null, machine: null };
      }
      if (hit && hit.object.userData.machine) {
        aimMachine(hit.object.userData.machine, state.up);
        return { target: null, machine: hit.object.userData.machine };
      }
      hideInspect();
      if (hit && hit.object.userData.tile) {
        aimTile(hit.object.userData.tile, state);
        return { target: hit.object.userData.tile, machine: null };
      }
      marks.highlight.visible = false;
      setPrompt('');
      setCursor(null);
      hideToolPill();
      return { target: null, machine: null };
    },
  };
}
