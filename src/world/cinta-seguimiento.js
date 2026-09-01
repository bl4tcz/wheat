/* Seguimiento de los objetos que viajan por las cintas: convierte el salto
   discreto del motor (un cuadro por tic) en un deslizamiento a velocidad
   constante. Módulo puro a propósito —ni three ni DOM— para que el contrato
   demuestre la fluidez sin navegador: dado el objetivo de cada objeto por
   cuadro y el `dt`, las posiciones avanzan linealmente, reinician tramo al
   cambiar de cuadro y se clavan en el centro al llegar. */

/* `tick` es la duración de un tic del motor en segundos: el objeto cruza un
   cuadro entero en ese tiempo, así el deslizamiento acaba justo cuando el tic
   siguiente lo empuja al próximo cuadro y el viaje se ve continuo. */
export function createSeguimiento(tick) {
  let estados = new Map();   // objeto del motor → { x, z, fromX, fromZ, tx, tz, t }

  /* `objetivos`: [{ item, kind, x, z }], el centro del cuadro donde el motor
     tiene cada objeto ahora. Devuelve [{ item, kind, x, z }] con la posición
     interpolada. Los objetos que ya no llegan se olvidan solos. */
  function avanzar(objetivos, dt) {
    const vistos = new Map();
    const dibujar = [];
    const paso = tick > 0 ? dt / tick : 1;
    for (const o of objetivos) {
      let s = estados.get(o.item);
      if (!s) {
        // recién nacido en su cuadro: aparece centrado, sin viaje fantasma
        s = { x: o.x, z: o.z, fromX: o.x, fromZ: o.z, tx: o.x, tz: o.z, t: 1 };
      } else if (o.x !== s.tx || o.z !== s.tz) {
        // cambió de cuadro: nuevo tramo desde donde se estaba dibujando
        s.fromX = s.x; s.fromZ = s.z; s.tx = o.x; s.tz = o.z; s.t = 0;
      }
      s.t = Math.min(1, s.t + paso);
      s.x = s.fromX + (s.tx - s.fromX) * s.t;
      s.z = s.fromZ + (s.tz - s.fromZ) * s.t;
      vistos.set(o.item, s);
      dibujar.push({ item: o.item, kind: o.kind, x: s.x, z: s.z });
    }
    estados = vistos;
    return dibujar;
  }

  return { avanzar };
}
