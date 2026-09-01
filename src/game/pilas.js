import { CFG } from '../config.js';

/* Las pilas de trigo en el suelo: donde las cosechadoras sueltan lo que
   recogen hasta que alguien (el jugador, y más adelante una cinta) se lo
   lleva. Una pila pertenece a su cuadro, no a su máquina: si la cosechadora
   se desarma, el trigo se queda donde estaba. Módulo puro, sin render. */

/* Orden fijo de búsqueda del cuadro de pila: primero los cuatro de la cruz y
   luego las diagonales, siempre igual. No es estético — es lo que hace que
   cualquier atasco se pueda reproducir cuadro a cuadro. */
const ADJ = [[0, 1], [1, 0], [0, -1], [-1, 0], [1, 1], [1, -1], [-1, 1], [-1, -1]];

export function createPilas(capacity = CFG.pila) {
  const pilas = new Map();   // "i,j" → { i, j, n }
  const key = (i, j) => `${i},${j}`;

  const at = (i, j) => pilas.get(key(i, j)) || null;

  function ensure(i, j) {
    let p = at(i, j);
    if (!p) { p = { i, j, n: 0 }; pilas.set(key(i, j), p); }
    return p;
  }

  const space = (p) => capacity - p.n;

  /* Como en las manos: entra lo que cabe y se devuelve cuánto fue. */
  function add(p, n) {
    const accepted = Math.max(0, Math.min(n, space(p)));
    p.n += accepted;
    return accepted;
  }

  function take(p, max) {
    const taken = Math.max(0, Math.min(max, p.n));
    p.n -= taken;
    return taken;
  }

  /* El cuadro de pila de una máquina en (i,j): primero el lado preferido si
     lo hay (la boca de salida — donde la vista previa promete que sale el
     trigo), y si no vale, el primer adyacente válido en el orden fijo. */
  function spotFor(i, j, valid, prefer) {
    if (prefer && valid(i + prefer[0], j + prefer[1])) {
      return { i: i + prefer[0], j: j + prefer[1] };
    }
    for (const [di, dj] of ADJ) {
      if (valid(i + di, j + dj)) return { i: i + di, j: j + dj };
    }
    return null;
  }

  const list = () => [...pilas.values()];

  return { capacity, at, ensure, space, add, take, spotFor, list };
}
