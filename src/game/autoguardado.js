import { CFG } from '../config.js';
import { foto, restaurar, restaurable } from './guardado.js';
import { PIEZAS_CINTA } from './cintas.js';
import { refrescarZonaCintas } from '../world/cinta-mesh.js';

/* Quién guarda y cuándo: cada CFG.autoguardado segundos mientras se juega y
   al ocultarse o cerrarse la pestaña. La foto y su restauración (puras) viven
   en game/guardado.js; aquí sólo el reloj y localStorage. */

const CLAVE = 'legado-del-viejo';

export function createAutoguardado({ farm, machines, venta, manos, leer, escribir }) {
  let reloj = 0;
  /* Con el guardado apagado, ningún disparador vuelve a escribir: lo pide el
     reseteo (historia 37), que borra y recarga — y `pagehide`, al recargar,
     re-guardaría el estado viejo y desharía el borrado si no fuera por esto. */
  let activo = true;

  function guardarAhora() {
    if (!activo) return;
    const datos = foto({ partida: leer(), farm, machines, venta, manos });
    /* localStorage puede negarse (modo privado, cuota llena): entonces se
       juega igual, sólo que sin guardar. Es de las pocas excepciones de
       try/catch permitidas (AGENTS.md §7.1). */
    try { localStorage.setItem(CLAVE, JSON.stringify(datos)); } catch (e) { /* sin guardado */ }
  }

  /* Restaura la partida guardada, si la hay y es de esta versión. Se valida
     ANTES de vaciar el mundo: un guardado roto no puede dejarnos sin la
     carreta inicial. Devuelve si hubo restauración. */
  function cargar() {
    let datos = null;
    try { datos = JSON.parse(localStorage.getItem(CLAVE)); } catch (e) { return false; }
    if (!restaurable(datos)) return false;
    while (machines.list.length) machines.remove(machines.list[0]);
    const partida = restaurar(datos, { farm, machines, manos,
      poner: (type, i, j, rot) => { const tile = farm.tileAt(i, j); return tile ? machines.place(type, tile, rot) : null; } });
    /* El acomodo de colocación pudo girar cintas: el dibujo se rehace con la
       dirección que la restauración acaba de imponer. */
    for (const m of machines.list) if (PIEZAS_CINTA.has(m.type)) refrescarZonaCintas(machines.at, machines.cinta.beltAt, m.i, m.j);
    escribir(partida);
    return true;
  }

  function update(dt) {
    reloj += dt;
    if (reloj < CFG.autoguardado) return;
    reloj = 0;
    guardarAhora();
  }

  /* La pestaña se oculta o se cierra: el último estado no se pierde. El
     evento vive en document, no en window. */
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') guardarAhora(); });
  addEventListener('pagehide', guardarAhora);

  const borrar = () => { try { localStorage.removeItem(CLAVE); } catch (e) { /* no había nada */ } };
  const hay = () => { try { return Boolean(localStorage.getItem(CLAVE)); } catch (e) { return false; } };
  const apagar = () => { activo = false; };

  return { cargar, guardarAhora, update, borrar, hay, apagar };
}
