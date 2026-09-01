import { CFG } from '../config.js';

/* Motor de cintas: la rejilla lógica por la que viajan los objetos físicos
   (trigo, harina, pan…). Es un módulo puro a propósito: ni render, ni DOM, ni
   reloj — sólo reglas. Así los contratos de tests/cintas.test.mjs pueden
   demostrar conservación y determinismo sin arrancar el juego, y el dibujo
   (historia 02) es una consecuencia de este estado, nunca una fuente. */

/* Direcciones en coordenadas de rejilla (i crece al este, j crece al sur,
   como en world/farm.js). Son el vocabulario de todo el sistema de cintas:
   se exportan para que máquinas y producción hablen la misma lengua. */
export const DIR_DELTA = { este: [1, 0], oeste: [-1, 0], sur: [0, 1], norte: [0, -1] };
const DIRS = DIR_DELTA;

/* La rotación de la vista previa (múltiplos de π/2 sobre Y) vuelta dirección
   de rejilla. Con rotación 0 se apunta al norte (-z, j decreciente); girar en
   sentido positivo lleva al oeste, el mismo sentido en que gira la escena. */
const ROT_DIR = ['norte', 'oeste', 'sur', 'este'];
export const dirFromRot = (rot) => ROT_DIR[((Math.round(rot / (Math.PI / 2)) % 4) + 4) % 4];

/* Los dos lados de una pieza, mirando en su dirección: izquierda y derecha.
   El repartidor saca por ellos y por delante. */
const lados = ([di, dj]) => [[dj, -di], [-dj, di]];

/* Las piezas que viven dentro del motor (se pisan, sin colisión). El embudo
   se retiró en la historia 17: juntar líneas es empujar de costado a una
   cinta normal. */
export const PIEZAS_CINTA = new Set(['cinta', 'repartidor']);
const KINDS = PIEZAS_CINTA;

/* ¿La pieza `vecina` saca objetos hacia el cuadro (i,j)? Las cintas empujan
   por su frente; el repartidor saca por sus dos lados y por delante. Las
   bocas jamás empujan: son sumideros. */
function empujaHacia(vecina, i, j) {
  if (vecina.kind === 'boca') return false;
  if (vecina.kind === 'repartidor') {
    const [izq, der] = lados(DIRS[vecina.dir]);
    const [di, dj] = DIRS[vecina.dir];
    return (vecina.i + izq[0] === i && vecina.j + izq[1] === j) ||
      (vecina.i + der[0] === i && vecina.j + der[1] === j) ||
      (vecina.i + di === i && vecina.j + dj === j);
  }
  const [di, dj] = DIRS[vecina.dir];
  return vecina.i + di === i && vecina.j + dj === j;
}

/* Cómo se une una pieza con sus vecinas, dicho en su propio marco (frente,
   atrás, izquierda y derecha respecto a su dir). El dibujo lo usa para fundir
   piezas contiguas y trazar el camino de las flechas; es puro para poder
   demostrar las uniones sin navegador. `curva`: entra por un solo costado y
   no por atrás — la banda dibuja el codo. */
export function conexionesDe(beltAt, i, j) {
  const cell = beltAt(i, j);
  if (!cell || cell.kind === 'boca') return null;
  const [di, dj] = DIRS[cell.dir];
  const [izq, der] = lados(DIRS[cell.dir]);
  const frente = beltAt(i + di, j + dj);
  const atras = beltAt(i - di, j - dj);
  const ladoIzq = beltAt(i + izq[0], j + izq[1]);
  const ladoDer = beltAt(i + der[0], j + der[1]);
  /* Las bocas no son piezas: no se funden con nada, sólo reciben. */
  const esPieza = (c) => Boolean(c) && c.kind !== 'boca';
  const conex = {
    /* Al frente se une con quien puede recibir lo empujado: cualquier pieza. */
    frente: Boolean(frente) && esPieza(frente),
    atras: esPieza(atras) && empujaHacia(atras, i, j),
    izquierda: esPieza(ladoIzq) && empujaHacia(ladoIzq, i, j),
    derecha: esPieza(ladoDer) && empujaHacia(ladoDer, i, j),
  };
  conex.curva = !conex.atras && conex.izquierda !== conex.derecha;
  return conex;
}

export function createBeltEngine(grid = CFG.grid) {
  /* clave "i,j" → { i, j, dir, item }; item es { kind } o null. El objeto
     item conserva su identidad al moverse, para que el dibujo pueda seguirlo
     de un cuadro a otro e interpolar. */
  const cells = new Map();
  const key = (i, j) => `${i},${j}`;
  const inside = (i, j) => i >= 0 && i < grid && j >= 0 && j < grid;
  let itemCount = 0;

  /* kind: 'cinta' empuja hacia dir; 'repartidor' come por detrás y saca
     alternando por sus dos lados y por delante. La alternancia es un contador
     (turno), nunca azar. */
  function addBelt(i, j, dir, kind = 'cinta') {
    if (!inside(i, j) || cells.has(key(i, j)) || !DIRS[dir] || !KINDS.has(kind)) return false;
    cells.set(key(i, j), { i, j, dir, kind, item: null, turno: 0 });
    return true;
  }

  /* Una boca de máquina: cuadro que recibe lo que le empujan las cintas y el
     repartidor y lo retiene hasta que la máquina lo come. No es una pieza: no
     se pisa, no empuja, no dibuja uniones. La máquina la crea al colocarse y
     la retira al desarmarse (machines.js). */
  function addBoca(i, j) {
    if (!inside(i, j) || cells.has(key(i, j))) return false;
    cells.set(key(i, j), { i, j, dir: 'norte', kind: 'boca', item: null });
    return true;
  }

  /* Retira una boca y devuelve lo que retuviera: quien la quita se queda con
     el objeto (o lo echa a la cinta que la sustituye), nunca se pierde. */
  function removeBoca(i, j) {
    const cell = cells.get(key(i, j));
    if (!cell || cell.kind !== 'boca') return null;
    cells.delete(key(i, j));
    if (cell.item) itemCount--;
    return cell.item;
  }

  /* Las bocas vivas, para que machines.js sincronice y el dibujo las pinte. */
  const bocas = () => [...cells.values()]
    .filter((c) => c.kind === 'boca')
    .sort((a, b) => a.j - b.j || a.i - b.i)
    .map((c) => ({ i: c.i, j: c.j }));

  /* Devuelve el objeto que hubiera encima: quien quita la cinta se queda con
     él (la mano del jugador decide qué hacer, historia 02). Perderlo en
     silencio rompería la conservación. */
  function removeBelt(i, j) {
    const cell = cells.get(key(i, j));
    if (!cell) return null;
    cells.delete(key(i, j));
    if (cell.item) itemCount--;
    return cell.item;
  }

  const beltAt = (i, j) => cells.get(key(i, j)) || null;

  /* Girar una cinta ya puesta sin tocar lo que lleve encima: lo usa el
     acomodo automático hacia bocas de máquina (historia 14). */
  function girar(i, j, dir) {
    const cell = cells.get(key(i, j));
    if (!cell || !DIRS[dir]) return false;
    cell.dir = dir;
    return true;
  }

  /* Boca de entrada: entra si el cuadro tiene cinta y está libre. Es la única
     puerta por la que máquinas, carreta y manos meterán objetos. */
  function push(i, j, kind) {
    const cell = cells.get(key(i, j));
    if (!cell || cell.item) return false;
    cell.item = { kind };
    itemCount++;
    return true;
  }

  /* Boca de salida: retira y devuelve el objeto del cuadro, si lo hay. */
  function take(i, j) {
    const cell = cells.get(key(i, j));
    if (!cell || !cell.item) return null;
    const item = cell.item;
    cell.item = null;
    itemCount--;
    return item;
  }

  /* Destinos posibles de una celda con objeto, en orden de preferencia. El
     repartidor alterna entre sus dos lados y por delante: izquierda, derecha,
     frente. Con uno tapado, salta al siguiente libre. Las bocas no van a
     ninguna parte: son el final de la línea. */
  function destinosDe(cell) {
    if (cell.kind === 'boca') return [];
    if (cell.kind === 'repartidor') {
      const [izq, der] = lados(DIRS[cell.dir]);
      const [fi, fj] = DIRS[cell.dir];
      const orden = [[izq[0], izq[1]], [der[0], der[1]], [fi, fj]];
      const k = cell.turno % 3;
      const rotado = [...orden.slice(k), ...orden.slice(0, k)];
      return rotado.map(([di, dj]) => cells.get(key(cell.i + di, cell.j + dj)));
    }
    const [di, dj] = DIRS[cell.dir];
    return [cells.get(key(cell.i + di, cell.j + dj))];
  }

  /* Un tic: cada objeto avanza como mucho un cuadro, sólo hacia una celda
     libre. Se pasa la lista en orden fijo (j y luego i) repetidas veces hasta
     que nadie más puede moverse: así una fila que se libera por delante corre
     entera en el mismo tic, sin huecos fantasma, y cuando dos celdas disputan
     el mismo destino gana siempre la misma — el orden de lectura — para que
     cualquier atasco sea reproducible. */
  function tick() {
    const order = [...cells.values()].sort((a, b) => a.j - b.j || a.i - b.i);
    const moved = new Set();
    let progress = true;
    while (progress) {
      progress = false;
      for (const cell of order) {
        if (!cell.item || moved.has(cell.item)) continue;
        for (const dest of destinosDe(cell)) {
          if (!dest || dest.item) continue;
          dest.item = cell.item;
          cell.item = null;
          moved.add(dest.item);
          if (cell.kind === 'repartidor') cell.turno++;
          progress = true;
          break;
        }
      }
    }
  }

  /* Foto del estado en orden fijo: para comparar partidas en los contratos y
     para que el dibujo recorra las cintas sin tocar el Map interno. */
  const list = () => [...cells.values()]
    .sort((a, b) => a.j - b.j || a.i - b.i)
    .map((c) => ({ i: c.i, j: c.j, dir: c.dir, kind: c.kind, item: c.item ? c.item.kind : null }));

  const count = () => itemCount;

  /* Toda celda que tenga un objeto encima, sea cinta, repartidor o boca de
     máquina: el dibujo la recorre para deslizar cada objeto sin perder de
     vista los que entran en una boca (que no son piezas de la lista de
     máquinas). Orden fijo, como todo lo que sale del motor. */
  const conItems = () => [...cells.values()]
    .filter((c) => c.item)
    .sort((a, b) => a.j - b.j || a.i - b.i);

  return { addBelt, removeBelt, addBoca, removeBoca, bocas, beltAt, girar, push, take, tick, list, count, conItems };
}
