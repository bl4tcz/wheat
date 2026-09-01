import { CFG } from '../config.js';

/* Lo que el viejo lleva encima. Sustituye al depósito invisible en todo lo
   manual: si no te cabe, no lo recoges, y eso es lo que hace desear las
   cintas. Módulo puro: los contratos de tests/acarreo.test.mjs lo exprimen
   sin arrancar el juego. */

export function createAcarreo(limit = CFG.manos) {
  const items = new Map();   // clase de objeto → cuántas unidades

  const total = () => [...items.values()].reduce((a, b) => a + b, 0);
  const space = () => limit - total();
  const get = (kind) => items.get(kind) || 0;

  /* Mete hasta n unidades y devuelve cuántas cupieron: quien llama decide qué
     hacer con el resto (dejarlo donde estaba, avisar…). Nunca se pierde nada
     en silencio. */
  function add(kind, n = 1) {
    const accepted = Math.max(0, Math.min(n, space()));
    if (accepted > 0) items.set(kind, get(kind) + accepted);
    return accepted;
  }

  /* Saca una unidad de lo primero que haya: es el gesto de echar a una cinta,
     que no pregunta qué llevas. El orden de inserción manda, y es estable. */
  function takeOne() {
    for (const [kind, n] of items) {
      if (n <= 0) continue;
      if (n === 1) items.delete(kind); else items.set(kind, n - 1);
      return kind;
    }
    return null;
  }

  /* Saca hasta n unidades de una clase concreta: alimentar quiere trigo,
     lleve el viejo lo que lleve encima además. */
  function takeKind(kind, n = 1) {
    const have = get(kind);
    const taken = Math.min(n, have);
    if (taken > 0) { if (have === taken) items.delete(kind); else items.set(kind, have - taken); }
    return taken;
  }

  /* Vacía las manos y devuelve el contenido: es el gesto de vender. */
  function takeAll() {
    const out = Object.fromEntries(items);
    items.clear();
    return out;
  }

  const list = () => [...items.entries()];

  return { limit, total, space, get, add, takeOne, takeKind, takeAll, list };
}
