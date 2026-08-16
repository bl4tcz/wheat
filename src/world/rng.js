const MULTIPLIER = 1664525;
const INCREMENT = 1013904223;
const RANGE = 4294967296;

/* Generador congruencial: el mundo (árboles, rocas, aldea) debe salir igual
   en cada partida, no cambiar en cada recarga como haría Math.random. */
export function makeRng(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state * MULTIPLIER + INCREMENT) >>> 0;
    return state / RANGE;
  };
}
