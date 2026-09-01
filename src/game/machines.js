import * as THREE from 'three';
import { CFG, MACHINE_RADIUS } from '../config.js';
import { STYLE } from '../style/settings.js';
import { makeMachineMesh } from '../world/machine-mesh.js';
import { worldXZ, worldXYZ } from '../world/farm.js';
import { harvestYield, machineRate } from './rates.js';
import { vaciar as vaciarRec } from './vaciar.js';
import { createBeltEngine, DIR_DELTA, dirFromRot, PIEZAS_CINTA } from './cintas.js';
import { acomodarCintas } from './acomodar.js';
import { RECETAS, CROP, CONVERGENCIA, producir } from './produccion.js';
import { coverage as coberturaDe } from './cobertura.js';
import { VIVOS, criar, estadoVivo } from './vivos.js';
import { updateCorral } from '../world/corral-mesh.js';
import { updateBakery } from '../world/bakery-mesh.js';
import { updatePasteleria } from '../world/pasteleria-mesh.js';
import { colocarFx } from './fx-maquina.js';
import { createPilas } from './pilas.js';
import { createPilaField } from '../world/pila-mesh.js';
import { createCintaItems } from '../world/cinta-objetos.js';
import { refrescarZonaCintas, animarFlechas } from '../world/cinta-mesh.js';

/* Las máquinas puestas en la granja: colocarlas, quitarlas y hacerlas
   trabajar. Ya no hay depósito común: los objetos entran por la cinta del
   puerto de entrada, se transforman dentro y salen por la del puerto de
   salida. Un atasco se ve: humo apagado y ficha en «Atascada». */

export { PIEZAS_CINTA };

export function createMachines({ scene, farm, obstacles, smoke, burst, camera }) {
  const list = [];
  const meshes = [];
  let forgeLights = 0;
  /* El motor de cintas vive con las máquinas porque las historias 02–05 del
     rework los conectan aquí; nace ya con dueño para que nadie le invente otro. */
  const cinta = createBeltEngine();
  /* Las pilas en el suelo ya no las usan las cosechadoras: quedan para lo
     que el jugador suelta de más (arrancar una mata, desarmar una máquina
     con las manos llenas). El dibujo (pilaField) sólo refleja lo que la
     simulación dice; scene puede faltar en los tests. */
  const pilas = createPilas();
  const pilaField = scene ? createPilaField(scene, pilas.capacity) : null;
  const cintaField = scene ? createCintaItems(scene, camera, cinta) : null;

  const at = (i, j) => list.find((m) => m.i === i && m.j === j);

  /* Las bocas de entrada de una máquina, en coordenadas de rejilla: los
     cuadros que come. La carreta come por los cuatro lados; las demás por lo
     que declaran en `in` (transformadoras y granero) o `entradas` (corrales
     y pastelería). La cosechadora no come y la cinta no tiene bocas. */
  function bocasDe(rec) {
    if (rec.type === 'carreta') return [[rec.i + 1, rec.j], [rec.i - 1, rec.j], [rec.i, rec.j + 1], [rec.i, rec.j - 1]];
    const dirs = rec.entradas ? Object.values(rec.entradas) : (rec.in ? [rec.in] : []);
    return dirs.map(([di, dj]) => [rec.i + di, rec.j + dj]);
  }

  /* Bocas que deben existir ahora mismo: las de cada máquina que come cuando
     su cuadro de boca está libre. Una cinta encima la alimenta (no hay boca);
     una máquina encima se la quita a la vecina. Lo que esperaba en una boca
     que se retira cae en pila: la conservación manda. */
  /* Historia 24, en curso: place() y remove() la llamarán cuando las bocas
     aterricen. Se declara antes de engancharse; el lint lo sabe. */
  // eslint-disable-next-line no-unused-vars
  function sincronizarBocas() {
    const deseadas = new Set();
    for (const m of list) for (const [bi, bj] of bocasDe(m)) {
      if (at(bi, bj)) continue;                   // otra máquina ocupa el cuadro
      const cell = cinta.beltAt(bi, bj);
      if (cell && cell.kind !== 'boca') continue; // una cinta ya la alimenta
      deseadas.add(`${bi},${bj}`);
    }
    for (const { i, j } of cinta.bocas()) {
      if (deseadas.has(`${i},${j}`)) continue;
      const item = cinta.removeBoca(i, j);
      if (item) pilas.add(pilas.ensure(i, j), 1);
    }
    for (const clave of deseadas) {
      const [i, j] = clave.split(',').map(Number);
      if (!cinta.beltAt(i, j)) cinta.addBoca(i, j);
    }
  }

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

  /* Los cuadros que va a trabajar la máquina, dichos con suelo antes de
     soltarla; las reglas viven en game/cobertura.js. */
  const coverage = (type, tile, rot) => coberturaDe(farm, at, type, tile, rot);

  function canPlace(type, tile) {
    if (at(tile.i, tile.j)) return false;
    // sobre una pila con trigo no se construye: se perdería en silencio
    const pila = pilas.at(tile.i, tile.j);
    if (pila && pila.n > 0) return false;
    // las piezas de cinta van en suelo libre, arado o no; sobre trigo en pie, jamás
    if (PIEZAS_CINTA.has(type)) return !cinta.beltAt(tile.i, tile.j) && (tile.state === 'untreated' || tile.state === 'tilled');
    // las cosechadoras de campo (cosechadora y huerto) van en tierra arada; el
    // resto de construcciones, en cualquier cuadro sin cultivo en pie
    if (!CROP[type]) return tile.state !== 'growing' && tile.state !== 'ripe';
    return tile.state === 'tilled' || tile.state === 'growing' || tile.state === 'ripe';
  }

  function place(type, tile, rotation) {
    // la semilla del cuadro: el mismo corral sale idéntico en cada partida
    const mesh = makeMachineMesh(type, tile.i * 31 + tile.j * 137 + 5);
    const [x, z] = worldXZ(tile.i, tile.j);
    mesh.position.set(x, 0, z);
    mesh.rotation.y = rotation;
    scene.add(mesh);
    /* rot se guarda en el registro: el guardado de partida lo necesita para
       volver a colocar la máquina igual (historia 25). */
    const rec = { type, i: tile.i, j: tile.j, rot: rotation, mesh, working: false, smoke: null };
    list.push(rec);
    if (PIEZAS_CINTA.has(type)) cinta.addBelt(tile.i, tile.j, dirFromRot(rotation), type);
    else obstacles.add(x, z, MACHINE_RADIUS[type], rec);   // las piezas de cinta se pisan
    mesh.traverse((o) => { if (o.isMesh) { o.userData.machine = rec; meshes.push(o); } });
    colocarFx(rec, mesh, smoke, addForgeLight);   // el humo y la luz de forja, según el modelo
    if (RECETAS[type]) {
      /* Transformadoras: la salida mira hacia donde se giró; la entrada es el
         lado contrario. Dentro caben pocas piezas (transformCap); trabajo es
         el reloj de conversión en segundos (60/ritmo por pieza). */
      rec.out = DIR_DELTA[dirFromRot(rotation)];
      rec.in = [-rec.out[0], -rec.out[1]];
      rec.dentro = 0; rec.fuera = 0; rec.trabajo = 0; rec.estado = 'sinMaterial';
    }
    if (type === 'granero') {
      rec.out = DIR_DELTA[dirFromRot(rotation)];
      rec.in = [-rec.out[0], -rec.out[1]];
      rec.cola = [];   // mezclado y en orden de llegada, sin filtros
    }
    if (VIVOS.has(type)) {
      // sin vapor: ni humo ni luz de horno; sólo comedero, nido y su ritmo.
      // La rotación fija la salida; el trigo entra por los otros tres lados.
      rec.out = DIR_DELTA[dirFromRot(rotation)];
      const [oi, oj] = rec.out;
      rec.entradas = { atras: [-oi, -oj], izquierda: [oj, -oi], derecha: [-oj, oi] };
      rec.comedero = 0; rec.nido = 0; rec.ciclo = 0; rec.anim = 0; rec.estado = 'sinMaterial';
    }
    if (CONVERGENCIA[type]) {
      /* Máquina de convergencia (pastelería, mesa del Rey): tres bocas que
         reciben por cualquier lado (atrás, izquierda, derecha) y el producto
         sale por delante. Retiene cada insumo hasta su tope. */
      rec.out = DIR_DELTA[dirFromRot(rotation)];
      const [oi, oj] = rec.out;
      rec.entradas = { atras: [-oi, -oj], izquierda: [oj, -oi], derecha: [-oj, oi] };
      rec.tiene = {};
      for (const k of CONVERGENCIA[type].insumos) rec.tiene[k] = 0;
      rec.fuera = 0; rec.horno = 0; rec.estado = 'sinMaterial';
    }
    if (CROP[type]) {
      /* Cosechadora y huerto: el lado de salida lo fija la rotación al
         colocarla; con una cinta pegada ahí empuja el cultivo, sin hueco lo
         guarda dentro. Nada cae al suelo. */
      rec.out = DIR_DELTA[dirFromRot(rotation)];
      rec.deposito = 0;
    }
    if (type === 'carreta') {
      /* El muelle: lo que llega por cinta espera aquí a que un duende lo
         lleve al puesto del mercado. Lo que se vende en mano no pasa por
         esta cola. */
      rec.colaVenta = [];
      rec.estado = 'espera';
    }
    /* El acomodo va al final: las bocas (in, entradas) ya están declaradas.
       Después se funden las uniones de la zona y de cada cinta girada. */
    for (const g of acomodarCintas(at, cinta, tile.i, tile.j)) refrescarZonaCintas(at, cinta.beltAt, g.i, g.j);
    refrescarZonaCintas(at, cinta.beltAt, tile.i, tile.j);
    return rec;
  }

  /* Devuelve el oro que hay que reembolsar; el marcador lo lleva game.js. */
  function remove(rec) {
    scene.remove(rec.mesh);
    if (rec.light) forgeLights--;
    if (PIEZAS_CINTA.has(rec.type)) cinta.removeBelt(rec.i, rec.j);   // lo retenido lo rescató ya trabajo.recuperar
    else obstacles.remove(rec);
    burst.spawn(...worldXYZ(rec.i, rec.j, 1), 'ember', 1.4);
    for (let k = meshes.length - 1; k >= 0; k--) if (meshes[k].userData.machine === rec) meshes.splice(k, 1);
    list.splice(list.indexOf(rec), 1);
    smoke.remove(rec.smoke);
    /* Con el hueco ya hecho: las vecinas se acomodan y recuperan sus bordes. */
    for (const g of acomodarCintas(at, cinta, rec.i, rec.j)) refrescarZonaCintas(at, cinta.beltAt, g.i, g.j);
    refrescarZonaCintas(at, cinta.beltAt, rec.i, rec.j);
    return Math.round(CFG.mach[rec.type] * CFG.refund);
  }

  /* El vaciado vive en game/vaciar.js; aquí sólo se le presta el motor. */
  const vaciar = (rec) => vaciarRec(rec, cinta);

  /* Lo guardado en un granero (o en todos), por clase: para la ficha y el HUD. */
  function contenido(rec) {
    const total = {};
    for (const m of rec ? [rec] : list) {
      if (m.type !== 'granero') continue;
      for (const kind of m.cola) total[kind] = (total[kind] || 0) + 1;
    }
    return total;
  }

  /* Cuadros que atiende una cosechadora: el suyo y los 8 de alrededor, salvo
     los que ya tengan otra máquina encima. Ya no hay cuadro de pila que
     excluir: la cosechadora guarda lo que recoge dentro de sí. */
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

  /* Un tic de simulación: las cosechadoras recogen y siembran, los molinos
     muelen, las panaderías hornean y las carretas encolan lo que les llega.
     Todo viaja por cintas: el depósito común murió con la historia 05. */
  function tick() {
    const entregado = {};
    for (const machine of list) {
      machine.working = false;
      if (!CROP[machine.type]) continue;
      /* La salida es la cinta pegada a su lado con hueco; sin hueco en cinta,
         el trigo se guarda dentro de la cosechadora hasta que una cinta lo
         saque. Nada cae al suelo: el atascado se diagnostica igual, humo
         apagado y ficha. */
      const cupo = machine.type === 'huerto' ? CFG.huerto : CFG.cosechadora;
      const outCell = () => machine.out ? cinta.beltAt(machine.i + machine.out[0], machine.j + machine.out[1]) : null;
      const espacio = () => (outCell() && !outCell().item ? 1 : 0) + (cupo - machine.deposito);
      if (espacio() <= 0) { machine.estado = 'atascada'; continue; }   // guardado lleno y salida bloqueada
      for (const tile of servedTiles(machine)) {
        if (tile.state === 'ripe') {
          // la mata entra entera (a la cinta o al guardado) o se queda madura: nada se pierde
          if (espacio() < harvestYield) break;
          for (let u = 0; u < harvestYield; u++) {
            const c = outCell();
            if (c && !c.item) cinta.push(c.i, c.j, CROP[machine.type]);
            else machine.deposito++;
          }
          farm.setState(tile, 'growing'); machine.working = true;
        } else if (tile.state === 'tilled') { farm.setState(tile, 'growing'); machine.working = true; }
      }
      machine.estado = machine.working ? 'trabaja' : 'espera';
    }
    /* Transformar, guardar y vender viven en game/produccion.js. */
    Object.assign(entregado, producir(list, cinta));
    /* Las cintas avanzan al mismo compás que las máquinas. Su "trabajando"
       es llevar algo encima, pero no cuentan para el sonido de vapor. */
    cinta.tick();
    for (const m of list) if (PIEZAS_CINTA.has(m.type)) m.working = Boolean(cinta.beltAt(m.i, m.j).item);
    return { working: list.some((m) => m.working && !PIEZAS_CINTA.has(m.type)), entregado };
  }

  /* Lo que se mueve mientras trabajan: aspas, brazos y el brillo del horno.
     Las pilas también se refrescan aquí: son parte de lo que se ve trabajar. */
  function animate(dt, clock) {
    if (pilaField) pilaField.update(pilas.list());
    if (cintaField) cintaField.update(dt);
    animarFlechas(list.filter((m) => m.type === 'cinta'), clock);
    /* Los vivos crían en segundos de reloj, ajenos al tic del vapor. */
    for (const m of list) {
      if (!VIVOS.has(m.type)) continue;
      if (criar(m, dt)) m.anim = 0.6;   // la agachada que cuenta que nació algo
      if (m.anim > 0) m.anim -= dt;
      m.estado = estadoVivo(m);
      updateCorral(m, clock, camera);
    }
    for (const m of list) {
      const tramos = m.mesh && m.mesh.userData.tramos;
      if (!tramos) continue;
      const encendidos = Math.ceil((m.cola.length / CFG.granero) * tramos.length);
      for (let k = 0; k < tramos.length; k++) tramos[k].visible = k < encendidos;
    }
    for (const m of list) {
      if (m.type === 'bakery') updateBakery(m, clock);
      if (m.type === 'pasteleria') updatePasteleria(m, clock);
      const spin = m.mesh.userData.spin;
      if (spin && m.working) spin.rotation[m.mesh.userData.spinAxis] += dt * (m.type === 'harvester' ? 4 : 2.2);
      if (m.light) m.light.intensity = m.working
        ? STYLE.forge.intensity * (1 + Math.sin(clock * 14 + m.i) * 0.15)
        : STYLE.forge.idle;
    }
  }

  return { list, meshes, cinta, pilas, at, coverage, canPlace, place, remove, vaciar, contenido, rate: machineRate, tick, animate,
    count: (type) => list.filter((m) => m.type === type).length };
}
