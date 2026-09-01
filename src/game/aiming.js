import * as THREE from 'three';
import { CFG, CRITTER_REACH } from '../config.js';
import { PALETTE } from '../style/palette.js';
import { MACHINE_INFO, SOIL_NAMES } from './definitions.js';
import { canTill, tillCost, sweepRadius } from './rates.js';
import { worldXZ } from '../world/farm.js';
import { bocas } from './cobertura.js';
import { consumo } from './produccion.js';
import { avisoBoca } from './aviso-boca.js';
import { createBocaArrows } from '../world/flechas-boca.js';
import { coinTag } from '../ui/icons.js';
import { setPrompt, setCursor, toolPill, hideToolPill, showInspect, hideInspect } from '../ui/hud.js';

/* Qué está mirando el jugador y qué le cuenta el HUD por ello. Un rayo desde el
   centro de la pantalla cada cuadro; lo que devuelve decide el cursor, el texto
   de acción, la herramienta en la mano y los cuadros resaltados. */

export function createAiming({ camera, scene, farm, machines, critters, marks, vm, mercado }) {
  const raycaster = new THREE.Raycaster();
  const center = { x: 0, y: 0 };
  const cast = (objects) => { raycaster.setFromCamera(center, camera); return raycaster.intersectObjects(objects); };
  /* El suelo se apunta contra sus InstancedMesh; la parcela sale del instanceId
     (farm.tileFromHit), no de una malla por cuadro (historia 36). */
  const tileMeshes = () => farm.pickMeshes;
  const flechas = scene ? createBocaArrows(scene) : null;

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
  const hideCoverage = () => { for (const quad of marks.quads) quad.visible = false; if (flechas) flechas.hide(); };

  /* Cuadros que caerían de un solo clic. */
  function sweepCoverage(tile, state) {
    const list = [];
    const r = sweepRadius;
    for (let di = -r; di <= r; di++) for (let dj = -r; dj <= r; dj++) {
      const n = farm.tileAt(tile.i + di, tile.j + dj);
      if (n && n.state === state && !machines.at(n.i, n.j)) {
        list.push({ i: n.i, j: n.j, c: state === 'ripe' ? PALETTE.previewWarm : PALETTE.preview });
      }
    }
    return list;
  }

  function promptFor(tile, kingTool, coins) {
    if (machines.at(tile.i, tile.j)) return '';
    if (tile.state === 'ripe') return 'Mantén clic: recoger el trigo · clic derecho: arrancar la mata';
    if (tile.state === 'tilled') return 'Mantén clic: sembrar trigo · clic derecho: tierra sin arar';
    if (tile.state === 'growing') return 'Creciendo… espera a que esté dorado · clic derecho: arrancar la mata';
    if (tile.state !== 'untreated') return '';
    const name = SOIL_NAMES[tile.hardness];
    if (!canTill(tile, kingTool)) return `${name} — te hace falta una herramienta mejor`;
    const cost = tillCost(kingTool);
    if (cost && coins < cost) return `Arar ${name} cuesta ${coinTag(cost)} y no te alcanza`;
    return `Clic: arar ${name}${cost ? ` · ${coinTag(cost)}` : ' · gratis'}`;
  }

  /* Previsualización mientras se coloca una máquina. Devuelve el cuadro
     mirado para que el trazo en cadena sepa hacia dónde va la mira. */
  function aimPlacing(hits, { placing, ghost, placeRot }) {
    const hit = hits.find((h) => h.distance <= CFG.reach && farm.tileFromHit(h));
    if (hit) {
      const tile = farm.tileFromHit(hit);
      const [x, z] = worldXZ(tile.i, tile.j);
      ghost.position.set(x, 0, z);
      ghost.rotation.y = placeRot;
      ghost.visible = true;
      const ok = machines.canPlace(placing, tile);
      const hex = ok ? PALETTE.place : PALETTE.reject;
      /* Un mesh puede llevar un arreglo de materiales (las tartas y hogazas
         del escaparate) y alguno puede no tener color. */
      ghost.traverse((o) => {
        if (!o.isMesh) return;
        for (const mat of [].concat(o.material)) if (mat.color) mat.color.setHex(hex);
      });
      showCoverage(machines.coverage(placing, tile, placeRot));
      /* Cada boca con su flecha: dorada entrando, verde saliendo. */
      if (flechas) flechas.show(bocas(placing, placeRot).map(({ d: [di, dj], out }) => {
        const [bx, bz] = worldXZ(tile.i + di, tile.j + dj);
        const [vi, vj] = out ? [di, dj] : [-di, -dj];
        return { x: bx, z: bz, ang: Math.atan2(-vi, -vj), out };
      }));
      setPrompt(ok ? (placing === 'cinta' ? 'Clic: poner y seguir el trazo · rueda: girar · clic derecho: soltar'
        : 'Clic: poner aquí · rueda: girar · clic derecho: cancelar')
        : (placing === 'cinta' ? 'La cinta va en un cuadro libre, sin trigo creciendo'
          : placing === 'harvester' ? 'La cosechadora sólo cabe en tierra arada y libre' : 'Aquí no se puede'));
    } else {
      ghost.visible = false;
      hideCoverage();
      setPrompt('Busca dónde ponerla · rueda: girar');
    }
    marks.highlight.visible = false;
    hideInspect();
    setCursor(null);
    hideToolPill();
    return hit ? farm.tileFromHit(hit) : null;
  }

  function aimMachine(machine) {
    marks.highlight.visible = false;
    const back = coinTag(Math.round(CFG.mach[machine.type] * CFG.refund));
    /* Las piezas de cinta y la carreta responden al clic izquierdo; el resto no. */
    if (machine.type === 'cinta' || machine.type === 'repartidor') {
      setPrompt(`Clic: echar o recoger   ·   mantén clic derecho: desarmar y recuperar ${back}`);
      setCursor('hand', 'gold');
    } else if (machine.type === 'carreta') {
      setPrompt(`Clic: entregar lo que llevas   ·   mantén clic derecho: desarmar y recuperar ${back}`);
      setCursor('hand', 'gold');
    } else if (machine.type === 'granero') {
      setPrompt(`Clic: guardar lo que llevas, o sacar con las manos vacías   ·   mantén clic derecho: desarmar y recuperar ${back}`);
      setCursor('hand', 'gold');
    } else if (machine.type === 'gallinero' || machine.type === 'establo') {
      setPrompt(`Clic: echar trigo al comedero o recoger   ·   mantén clic derecho: desarmar y recuperar ${back}`);
      setCursor('hand', 'gold');
    } else {
      setPrompt(`Mantén clic derecho: desarmar y recuperar ${back}   ·   clic de rueda: comprar otra igual`);
      setCursor('trash-2', 'red');
    }
    hideToolPill();
    const info = MACHINE_INFO[machine.type];
    const rate = machines.rate(machine);
    /* El granero cuenta lo que tiene, y la pastelería qué le falta: la ficha
       dice siempre lo que el jugador necesita saber para actuar. */
    let description = info.d;
    if (machine.type === 'granero') {
      const partes = Object.entries(machines.contenido(machine)).map(([kind, n]) => `${n} de ${kind}`);
      description = partes.length ? `Dentro: ${partes.join(' · ')}.` : 'Ahora mismo está vacío.';
    }
    if (machine.type === 'harvester') {
      /* El guardado sigue en la ficha: es lo que diagnostica el atasco lleno,
         aunque la línea de ritmo ya diga cuánto trigo recoge al minuto. */
      description = `Guarda ${machine.deposito} de ${CFG.cosechadora} trigo. ${info.d}`;
    }
    if (machine.type === 'pasteleria') {
      const falta = Object.keys(machine.tiene).filter((kind) => machine.tiene[kind] === 0);
      if (falta.length) description = `${info.d} Ahora le falta: ${falta.join(' y ')}.`;
    }
    /* Lo que la máquina no come nunca se delata con nombres: una línea
       enchufada a la máquina equivocada se descubre mirando, no probando. */
    const atasco = avisoBoca(machine, machines.cinta.beltAt);
    if (atasco) description = `${description} ${atasco}`;
    /* El granero no tiene ritmo de salida: machines.rate devuelve null y la
       ficha deja esa fila en blanco — lo que guarda ya lo dice la descripción. */
    showInspect({ name: info.n, description, rate: rate && rate.n, unit: rate && rate.unit,
      come: consumo(machine),
      estado: machine.estado || (machine.working ? 'trabaja' : 'espera') });
  }

  function aimTile(tile, { kingTool, coins, manos }) {
    const [x, z] = worldXZ(tile.i, tile.j);
    marks.highlight.position.set(x, 0.13, z);
    marks.highlight.visible = true;
    /* Una pila con trigo manda sobre el estado del cuadro: recoger va antes
       que sembrar o arar debajo de ella. */
    const pila = machines.pilas.at(tile.i, tile.j);
    if (pila && pila.n > 0) {
      setPrompt(manos.space() > 0 ? `Clic: recoger de la pila · ${pila.n} de trigo` : 'Tienes las manos llenas · véndelo con la E');
      setCursor('hand', 'gold'); vm.setTool('scythe'); toolPill('hand', 'Recoger');
      hideCoverage();
      return;
    }
    setPrompt(promptFor(tile, kingTool, coins));
    if (tile.state === 'ripe') {
      setCursor('hand', 'gold'); vm.setTool('scythe'); toolPill('hand', 'Recoger');
      showCoverage(sweepCoverage(tile, 'ripe'));
    } else if (tile.state === 'tilled') {
      setCursor('sprout', 'gold'); vm.setTool('pouch'); toolPill('sprout', 'Sembrar');
      showCoverage(sweepCoverage(tile, 'tilled'));
    } else if (tile.state === 'untreated') {
      const ok = canTill(tile, kingTool) && coins >= tillCost(kingTool);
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
      return hit ? farm.tileFromHit(hit) : null;
    },
    /* Devuelve qué hay bajo el punto de mira; el HUD ya queda actualizado. */
    update(state) {
      const hits = cast(tileMeshes().concat(machines.meshes, mercado ? mercado.meshes : []));
      const hit = hits.find((h) => h.distance <= CFG.reach);
      if (state.placing) return { target: aimPlacing(hits, state), machine: null };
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
      /* Los puestos del mercado se miran y se leen, pero no responden al
         clic: no son máquinas ni tienen acciones. */
      if (hit && hit.object.userData.venta) {
        marks.highlight.visible = false;
        hideInspect();
        const v = hit.object.userData.venta;
        setPrompt(`Puesto ${v.n}: aquí dejan su carga los duendes de la granja`);
        setCursor(null);
        hideToolPill();
        return { target: null, machine: null };
      }
      if (hit && hit.object.userData.machine) {
        aimMachine(hit.object.userData.machine);
        return { target: null, machine: hit.object.userData.machine };
      }
      hideInspect();
      const tile = hit && farm.tileFromHit(hit);
      if (tile) {
        aimTile(tile, state);
        return { target: tile, machine: null };
      }
      marks.highlight.visible = false;
      setPrompt('');
      setCursor(null);
      hideToolPill();
      return { target: null, machine: null };
    },
  };
}
