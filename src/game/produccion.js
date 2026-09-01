import { CFG } from '../config.js';
import { DIR_DELTA } from './cintas.js';
import { millRate, bakeRate, tickLen, pasteleriaRate, feastRate, jamRate, cheeseRate, transformCap } from './rates.js';
import { VIVOS, PRODUCTO } from './vivos.js';

/* Lo que hacen las construcciones en cada tic: transformar, guardar y vender.
   Módulo puro sobre el motor de cintas — machines.js coloca y dibuja; aquí
   sólo viven las reglas de producción, verificables sin navegador.

   Las transformadoras y la pastelería trabajan a un ritmo propio en segundos
   (60/ritmo por pieza), acumulado como hacen los vivos: la cinta puede traer
   50 al minuto, pero un molino muele 20 y una panadería hornea 10. Ese ritmo
   es el que hace que una cosechadora dé para 3 molinos y un molino para 2
   panaderías. */

/* Qué come, qué hace y a qué ritmo cada transformadora de una entrada y una
   salida. Molino y panadería son la cadena del trigo; confitería y quesera, la
   del segundo acto (fruta→mermelada, leche→queso). El ritmo va en la receta
   para que el motor sea uno solo, sin ramas por tipo. */
export const RECETAS = {
  mill: { come: 'trigo', hace: 'harina', ritmo: millRate },
  bakery: { come: 'harina', hace: 'pan', ritmo: bakeRate },
  confiteria: { come: 'fruta', hace: 'mermelada', ritmo: jamRate },
  quesera: { come: 'leche', hace: 'queso', ritmo: cheeseRate },
};

/* Las cosechadoras de campo: siegan un cultivo del 3×3 y lo guardan dentro.
   La cosechadora da trigo; el huerto, fruta (historia 30). Mismo motor. */
export const CROP = { harvester: 'trigo', huerto: 'fruta' };

/* Las máquinas de convergencia: comen varios insumos por sus tres bocas (da
   igual cuál) y sirven uno cuando tienen todos. La pastelería junta
   pan+leche+huevo en tarta; la mesa del Rey, tarta+queso+mermelada en festín
   (historia 33). El tope por clase y el ritmo viven aquí. */
export const CONVERGENCIA = {
  pasteleria: { insumos: ['pan', 'leche', 'huevo'], hace: 'tarta', ritmo: pasteleriaRate, cap: CFG.pasteleria.cap },
  mesa: { insumos: ['tarta', 'queso', 'mermelada'], hace: 'festin', ritmo: feastRate, cap: CFG.mesa.cap },
};

const NEIGHBOURS = [[1, 0], [-1, 0], [0, 1], [0, -1]];

/* Un tic de transformadoras, graneros y carretas. Nada se consume si no se
   puede retener: la conservación es la regla madre del rework. La carreta ya
   no cobra aquí: sólo encola lo que llega por cinta; la venta la hace el
   duende al llegar a la aldea (game/venta.js). */
export function producir(list, cinta, dt = tickLen) {
  /* Transformadoras: primero empujan lo hecho, luego comen, luego muelen u
     hornean lo que tengan. */
  for (const m of list) {
    const receta = RECETAS[m.type];
    if (!receta) continue;
    const intervalo = 60 / receta.ritmo;
    const salida = cinta.beltAt(m.i + m.out[0], m.j + m.out[1]);
    if (m.fuera > 0 && salida && !salida.item) {
      cinta.push(salida.i, salida.j, receta.hace); m.fuera--; m.working = true;
    }
    const entrada = cinta.beltAt(m.i + m.in[0], m.j + m.in[1]);
    if (entrada && entrada.item && entrada.item.kind === receta.come && m.dentro + m.fuera < transformCap) {
      cinta.take(entrada.i, entrada.j); m.dentro++; m.working = true;
    }
    /* Convierte una pieza cada 60/ritmo segundos; el reloj se corta en lo que
       el almacén interno podría contener, para que un atasco largo no lo
       acumule sin sentido. Nada se esfuma: el material está dentro. */
    m.trabajo = (m.trabajo || 0) + dt;
    while (m.trabajo >= intervalo && m.dentro > 0 && m.fuera < transformCap) {
      m.trabajo -= intervalo; m.dentro--; m.fuera++; m.working = true;
    }
    m.trabajo = Math.min(m.trabajo, transformCap * intervalo);
    m.estado = m.working ? 'trabaja' : (m.fuera > 0 ? 'atascada' : 'sinMaterial');
  }

  /* Graneros: sacan primero (hueco mediante), guardan después, en orden de
     llegada. Lleno, la cinta de entrada se para sola: atasco visible. */
  for (const m of list) {
    if (m.type !== 'granero') continue;
    const salida = cinta.beltAt(m.i + m.out[0], m.j + m.out[1]);
    if (m.cola.length > 0 && salida && !salida.item) { cinta.push(salida.i, salida.j, m.cola.shift()); m.working = true; }
    const entrada = cinta.beltAt(m.i + m.in[0], m.j + m.in[1]);
    if (entrada && entrada.item && m.cola.length < CFG.granero) { m.cola.push(cinta.take(entrada.i, entrada.j).kind); m.working = true; }
    m.estado = m.working ? 'trabaja' : (m.cola.length >= CFG.granero ? 'atascada' : 'espera');
  }

  /* Máquinas de convergencia (pastelería y mesa del Rey): tres bocas y da
     igual cuál — sus insumos entran por cualquiera (historia 28), cada clase
     hasta su tope. Lo que no es insumo espera delante: ese atasco se ve y la
     ficha lo delata. Sin todos los insumos el reloj se resetea: no hay tarta
     ni festín a medias. */
  for (const m of list) {
    const conv = CONVERGENCIA[m.type];
    if (!conv) continue;
    const salida = cinta.beltAt(m.i + m.out[0], m.j + m.out[1]);
    if (m.fuera > 0 && salida && !salida.item) { cinta.push(salida.i, salida.j, conv.hace); m.fuera--; m.working = true; }
    for (const [di, dj] of Object.values(m.entradas)) {
      const boca = cinta.beltAt(m.i + di, m.j + dj);
      if (!boca || !boca.item) continue;
      const kind = boca.item.kind;
      if (m.tiene[kind] === undefined || m.tiene[kind] >= conv.cap) continue;
      cinta.take(boca.i, boca.j); m.tiene[kind]++; m.working = true;
    }
    const completo = () => conv.insumos.every((k) => m.tiene[k] > 0) && m.fuera < conv.cap;
    if (completo()) {
      m.horno = (m.horno || 0) + dt;
      const intervalo = 60 / conv.ritmo;
      while (m.horno >= intervalo && completo()) {
        m.horno -= intervalo; for (const k of conv.insumos) m.tiene[k]--; m.fuera++; m.working = true;
      }
      m.horno = Math.min(m.horno, conv.cap * intervalo);
    } else {
      m.horno = 0;
    }
    m.estado = m.working ? 'trabaja' : (m.fuera > 0 ? 'atascada' : 'sinMaterial');
  }

  /* Corrales conectados: la cinta de entrada rellena el comedero y la de
     salida se lleva lo puesto. Sólo mueve — el ritmo de cría vive en
     vivos.js, a reloj: la cinta quita acarreo, no acelera gallinas. */
  for (const m of list) {
    if (!VIVOS.has(m.type)) continue;
    const salida = cinta.beltAt(m.i + m.out[0], m.j + m.out[1]);
    if (m.nido > 0 && salida && !salida.item) { cinta.push(salida.i, salida.j, PRODUCTO[m.type]); m.nido--; }
    /* El trigo entra por cualquiera de sus tres lados (historia 15): una
       unidad por boca y tic, en orden fijo — atrás, izquierda, derecha. */
    for (const [di, dj] of Object.values(m.entradas)) {
      const boca = cinta.beltAt(m.i + di, m.j + dj);
      if (boca && boca.item && boca.item.kind === 'trigo' && m.comedero < CFG.comedero) {
        cinta.take(boca.i, boca.j);
        m.comedero++;
      }
    }
  }

  /* La carreta móvil es el muelle de carga: descarga las cintas que apuntan
     hacia ella — una unidad por cinta y tic — y lo encola esperando a que un
     duende lo lleve al puesto del mercado. Cola llena, no retira: la cinta
     se atasca detrás y eso se ve. Lo que se vende en mano no pasa por aquí. */
  for (const c of list) {
    if (c.type !== 'carreta') continue;
    for (const [di, dj] of NEIGHBOURS) {
      const cell = cinta.beltAt(c.i + di, c.j + dj);
      if (!cell || !cell.item) continue;
      const [oi, oj] = DIR_DELTA[cell.dir];
      if (cell.i + oi !== c.i || cell.j + oj !== c.j) continue;   // esa cinta no viene hacia aquí
      if (c.colaVenta.length >= CFG.carretaCola) continue;        // muelle lleno: la cinta se para
      const item = cinta.take(cell.i, cell.j);
      c.colaVenta.push(item.kind);
      c.working = true;
    }
  }

  return {};
}

/* Lo que la máquina come por minuto a tope de marcha, o null si no come
   (cinta, repartidor, cosechadora, granero, carreta). Es la fila "Recibe" de
   la ficha: con la salida y esto, el jugador compara líneas sin hacer cuentas.
   Sale de las mismas tarifas que la salida. */
export function consumo(machine) {
  const receta = RECETAS[machine.type];
  if (receta) return { n: receta.ritmo, unit: `${receta.come} por minuto` };
  const conv = CONVERGENCIA[machine.type];
  if (conv) return { n: conv.ritmo, unit: 'de cada boca por minuto' };
  if (VIVOS.has(machine.type)) {
    return { n: Math.round(60 / CFG.vivo[machine.type].tiempo * 10) / 10, unit: 'trigo por minuto' };
  }
  return null;
}
