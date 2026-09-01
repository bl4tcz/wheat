import { CFG } from '../config.js';
import { worldXZ } from '../world/farm.js';

/* La venta automatizada: los duendes sacan lo que las carretas móviles
   encolan y lo llevan al puesto del mercado de su producto. Módulo puro —
   el dibujo vive en world/duendes.js; aquí sólo las reglas, verificables sin
   navegador. Cada objeto se cobra exactamente una vez, cuando aterriza. */

const ARRIVE = 1.5;          // metros de tolerancia para dar por llegado
const PAUSA = 1.2;           // segundos de reposo entre viajes

/* ARRIVE no puede ser más corto que la colisión de las carretas: los duendes
   se empujan fuera de los sólidos (radio 1.1 de la móvil + 0.3 del duende =
   1.4; 0.9 de la del mercado + 0.3 = 1.2). Con una tolerancia menor jamás
   llegarían a "cargar" ni a "entregar": se quedarían rondando el borde del
   carro sin que el muelle se vacíe jamás. */

export function createVenta({ mercado, mapa, banda = CFG.ventaBanda, count = CFG.duendes, velocidad = CFG.duendeSpeed }) {
  /* Los duendes descansan junto a los puestos del mercado: un arco alrededor
     del centro del mercado, en orden fijo — nada de azar. */
  const claves = Object.keys(mercado);
  const centro = claves.reduce((a, k) => ({ x: a.x + mercado[k].x, z: a.z + mercado[k].z }), { x: 0, z: 0 });
  centro.x /= claves.length; centro.z /= claves.length;
  const duendes = [];
  for (let k = 0; k < count; k++) {
    const ang = (k / count) * Math.PI * 2;
    duendes.push({
      state: 'idle',
      x: centro.x + Math.cos(ang) * 1.6, z: centro.z + Math.sin(ang) * 1.6,
      target: null, rec: null, kind: null, n: 0, pausa: 0, phase: k * 1.3, dir: 1,
    });
  }

  const para = (kind) => mapa[kind];

  /* La carreta con más cola: la que más trabajo le da a los duendes. */
  function mejorCarreta(recs) {
    let best = null;
    for (const rec of recs) {
      if (rec.type !== 'carreta' || !rec.colaVenta || rec.colaVenta.length <= 0) continue;
      if (!best || rec.colaVenta.length > best.colaVenta.length) best = rec;
    }
    return best;
  }

  /* La clase más abundante de la cola, con empate por orden de llegada:
     estable y determinista. */
  function mejorClase(cola) {
    const cuenta = {};
    for (const kind of cola) cuenta[kind] = (cuenta[kind] || 0) + 1;
    let best = null;
    for (const kind of cola) if (!best || cuenta[kind] > cuenta[best]) best = kind;
    return best;
  }

  function avanza(recs, dt) {
    const entregado = {};
    for (const d of duendes) {
      if (d.pausa > 0) d.pausa -= dt;
      if (d.state === 'idle') {
        if (d.pausa > 0) continue;
        const rec = mejorCarreta(recs);
        if (!rec) continue;   // no hay nada que mover: se queda en la aldea
        const [x, z] = worldXZ(rec.i, rec.j);
        d.target = { x, z };
        d.rec = rec;
        d.state = 'aCargar';
      }
      const dx = d.target.x - d.x;
      const dz = d.target.z - d.z;
      const dist = Math.hypot(dx, dz);
      if (dist > ARRIVE) {
        const step = Math.min(1, (velocidad * dt) / dist);
        d.x += dx * step;
        d.z += dz * step;
        continue;
      }
      if (d.state === 'aCargar') {
        /* Al llegar al muelle carga hasta banda de lo más abundante; si la
           cola se vació esperándolo, se queda un momento y vuelve a mirar. */
        const kind = mejorClase(d.rec.colaVenta);
        const tomar = kind ? Math.min(banda, d.rec.colaVenta.filter((k) => k === kind).length) : 0;
        if (!tomar) {
          d.rec = null; d.target = null; d.state = 'idle'; d.pausa = PAUSA;
          continue;
        }
        let restantes = tomar;
        d.rec.colaVenta = d.rec.colaVenta.filter((k) => {
          if (k === kind && restantes > 0) { restantes--; return false; }
          return true;
        });
        const cart = mercado[para(kind)];
        d.kind = kind; d.n = tomar;
        d.target = { x: cart.x, z: cart.z };
        d.state = 'cargado';
        continue;
      }
      /* cargado y en el puesto del mercado: se cobra aquí, una sola vez. */
      entregado[d.kind] = (entregado[d.kind] || 0) + d.n;
      d.kind = null; d.n = 0; d.rec = null; d.target = null;
      d.state = 'idle'; d.pausa = PAUSA;
    }
    return entregado;
  }

  return { avanza, estado: () => duendes };
}