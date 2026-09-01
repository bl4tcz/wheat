import { growTime } from './rates.js';

/* La partida vuelta un objeto plano, y el objeto plano vuelto partida. Módulo
   puro a propósito: ni localStorage, ni DOM, ni three — sólo la foto y su
   restauración, para que tests/guardado.test.mjs demuestre ida y vuelta y
   conservación sin arrancar el juego. Quién guarda y cuándo vive en
   game/autoguardado.js. */

export const VERSION_GUARDADO = 1;

/* Los campos sueltos que puede llevar el interior de una máquina. Los
   compuestos (cola, tiene, colaVenta) se copian aparte para no compartir
   arreglos con el estado vivo. */
const INTERIOR = ['dentro', 'fuera', 'trabajo', 'estado', 'deposito', 'comedero', 'nido', 'ciclo', 'horno'];

/* La carga que cada duende lleva en vuelo, plegada al muelle de su carreta:
   los duendes no se guardan a mitad de camino, pero lo que llevan no puede
   evaporarse. Devuelve rec → clases extra, sin mutar nada. */
function cargaEnVuelo(machines, venta) {
  const extra = new Map();
  if (!venta) return extra;
  for (const d of venta.estado()) {
    if (!d.n || !d.kind) continue;
    const rec = (d.rec && machines.list.includes(d.rec)) ? d.rec : machines.list.find((m) => m.type === 'carreta');
    if (!rec) continue;
    if (!extra.has(rec)) extra.set(rec, []);
    for (let k = 0; k < d.n; k++) extra.get(rec).push(d.kind);
  }
  return extra;
}

export function foto({ partida, farm, machines, venta, manos }) {
  const enVuelo = cargaEnVuelo(machines, venta);
  const maquinas = machines.list.map((m) => {
    const datos = { type: m.type, i: m.i, j: m.j, rot: m.rot || 0 };
    for (const campo of INTERIOR) if (m[campo] !== undefined) datos[campo] = m[campo];
    if (m.cola) datos.cola = [...m.cola];
    if (m.tiene) datos.tiene = { ...m.tiene };
    if (m.colaVenta) datos.colaVenta = [...m.colaVenta, ...(enVuelo.get(m) || [])];
    return datos;
  });
  const cintas = [];
  const bocas = [];
  for (const c of machines.cinta.list()) {
    if (c.kind === 'boca') {
      if (c.item) bocas.push({ i: c.i, j: c.j, item: c.item });
      continue;
    }
    /* La alternancia del repartidor (turno) vive en la celda y no sale en
       list(): sin ella el reparto no sería idéntico tras recargar. */
    const celda = machines.cinta.beltAt(c.i, c.j);
    cintas.push({ i: c.i, j: c.j, dir: c.dir, item: c.item, turno: celda.turno || 0 });
  }
  return {
    v: VERSION_GUARDADO,
    partida,
    manos: manos.list(),
    campo: farm.tiles.map((t) => ({ i: t.i, j: t.j, s: t.state, g: t.state === 'growing' ? Math.round(t.grow * 100) / 100 : 0 })),
    maquinas,
    cintas,
    bocas,
    pilas: machines.pilas.list().filter((p) => p.n > 0).map((p) => ({ i: p.i, j: p.j, n: p.n })),
  };
}

/* Un guardado de otra versión o roto se descarta entero: media partida
   restaurada es peor que una partida nueva. */
export const restaurable = (datos) => Boolean(datos) && datos.v === VERSION_GUARDADO
  && Boolean(datos.partida) && Array.isArray(datos.maquinas) && Array.isArray(datos.campo);

/* Aplica la foto sobre un mundo recién nacido y devuelve la parte de partida
   (oro, cuota…) para que game.js la escriba en sus variables. `poner` coloca
   una máquina y devuelve su registro: en el juego es machines.place; en los
   contratos, una fábrica de registros a mano. */
export function restaurar(datos, { farm, machines, manos, poner }) {
  if (!restaurable(datos)) return null;
  for (const c of datos.campo) {
    const tile = farm.tileAt(c.i, c.j);
    if (!tile) continue;
    farm.setState(tile, c.s);
    if (c.s === 'growing') { tile.grow = c.g || 0; farm.setGrow(tile, Math.min(1, tile.grow / growTime)); }
  }
  for (const m of datos.maquinas) {
    const rec = poner(m.type, m.i, m.j, m.rot);
    if (!rec) continue;
    for (const campo of INTERIOR) if (m[campo] !== undefined) rec[campo] = m[campo];
    if (m.cola) rec.cola = [...m.cola];
    if (m.tiene) rec.tiene = { ...m.tiene };
    if (m.colaVenta) rec.colaVenta = [...m.colaVenta];
  }
  /* La dirección y la alternancia guardadas mandan sobre lo que el acomodo
     decidió al recolocar; después suben los objetos, ya con todo quieto. */
  for (const c of datos.cintas || []) {
    machines.cinta.girar(c.i, c.j, c.dir);
    const celda = machines.cinta.beltAt(c.i, c.j);
    if (celda) celda.turno = c.turno || 0;
    if (c.item) machines.cinta.push(c.i, c.j, c.item);
  }
  /* Lo que esperaba en una boca: a su boca si renació; si no, a las manos, y
     con ellas llenas a una pila — nunca se pierde en silencio. */
  for (const b of datos.bocas || []) {
    if (machines.cinta.push(b.i, b.j, b.item)) continue;
    if (!manos.add(b.item, 1)) machines.pilas.add(machines.pilas.ensure(b.i, b.j), 1);
  }
  for (const p of datos.pilas || []) machines.pilas.add(machines.pilas.ensure(p.i, p.j), p.n);
  for (const [kind, n] of datos.manos || []) manos.add(kind, n);
  return datos.partida;
}
