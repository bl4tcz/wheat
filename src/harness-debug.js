import * as THREE from 'three';
import { CFG } from './config.js';

/* Los atajos de prueba de window.__harness.debug, fuera de game.js para que
   el bucle no pase del techo de 300 líneas. Sólo existen con ?harness=1: la
   partida que juega la gente no lleva trampas. `sumaOro` y `setVista` son
   prestados por game.js, que es quien guarda el oro y la mirada. */

export function createHarnessDebug({ farm, machines, venta, scene, camera, vm, guardado, sumaOro, setVista }) {
  return {
    addCoins(n) { sumaOro(n); },
    /* La cinta de un cuadro, para que la prueba de humo afirme giros y
       acomodos sin leer píxeles. Devuelve también qué lleva encima. */
    cinta(i, j) { const c = machines.cinta.beltAt(i, j); return c ? { dir: c.dir, kind: c.kind, item: c.item ? c.item.kind : null } : null; },
    /* Echa un objeto a la cinta del cuadro: montar una línea alimentada de
       verdad (pan, leche, huevo…) tardaría media partida en la prueba. */
    echar(i, j, kind) { return machines.cinta.push(i, j, kind); },
    /* Y su gesto contrario: retirar lo que haya, para probar combinaciones. */
    sacar(i, j) { const item = machines.cinta.take(i, j); return item ? item.kind : null; },
    /* El interior de una máquina (trabaja, pan horneado, cuadro de cada
       duende): la prueba de humo afirma que la panadería hornea y que los
       duendes animan sin leer píxeles. */
    machina(i, j) {
      const m = machines.at(i, j);
      if (!m) return null;
      const u = m.mesh && m.mesh.userData || {};
      return { type: m.type, working: Boolean(m.working), estado: m.estado, fuera: m.fuera || 0,
        tiene: m.tiene && { ...m.tiene }, dentro: m.dentro, comedero: m.comedero,
        cuadro: (u.panaderos || u.pasteleros || []).map((p) => p.frames[p.loop].indexOf(p.material.map)) };
    },
    /* Madura el campo al instante: la pila tarda un ciclo de crecimiento en
       formarse y la prueba de humo no puede permitirse esperarlo. */
    ripen() { for (const t of farm.tiles) if (t.state === 'growing' || t.state === 'tilled') farm.setState(t, 'ripe'); },
    /* Dónde está cada duende según la simulación, para comparar con lo que
       dibuja la escena en duendesInfo. */
    duendes() { return venta.estado().map((d) => ({ s: d.state, x: d.x, z: d.z, kind: d.kind })); },
    duendesInfo() {
      const out = [];
      scene.traverse((o) => {
        if (!o.userData || !o.userData.duende) return;
        const p = new THREE.Vector3();
        o.getWorldPosition(p);
        out.push({ x: p.x, y: p.y, z: p.z, visible: o.visible });
      });
      return out;
    },
    /* Construye pasando por las reglas de colocación: la prueba de humo
       monta líneas en cuadros conocidos sin adivinar píxeles de ratón. */
    build(type, i, j, rot) {
      const t = farm.tileAt(i, j);
      if (!t) return false;
      if (t.state === 'untreated') farm.setState(t, 'tilled');
      if (!machines.canPlace(type, t)) return false;
      machines.place(type, t, rot || 0);
      return true;
    },
    /* Deja al viejo mirando una parcela blanda sin arar, que es donde
       empieza todo lo interesante: caminar hasta ahí a mano haría la
       prueba dependiente de la velocidad del paso. El desvío de yaw deja
       apuntar a los cuadros vecinos sin adivinar píxeles de ratón. */
    focusFarm(yawOff = 0, pitchOff = -0.55) {
      camera.position.set(0, CFG.eye, 9.4);
      setVista(yawOff, pitchOff);
      camera.rotation.set(pitchOff, yawOff, 0);
    },
    /* Encuadra un punto del mundo en metros: para la captura de una máquina. */
    focusWorld(wx, wz, dist = 7) {
      camera.position.set(wx, CFG.eye + 0.9, wz + dist);
      const dx = wx - camera.position.x, dz = wz - camera.position.z;
      const yaw = Math.atan2(-dx, -dz), pitch = Math.atan2(1.1 - camera.position.y, Math.hypot(dx, dz));
      setVista(yaw, pitch);
      camera.rotation.set(pitch, yaw, 0);
    },
    /* El viewmodel texturizado: qué herramientas hay y que toda malla del
       brazo lleva su textura. Sin esto, la mano volvería a color liso y la
       prueba de humo no se enteraría. */
    vmInfo() {
      const meshes = [];
      vm.root.traverse((o) => { if (o.isMesh) meshes.push(Boolean(o.material && o.material.map)); });
      return { tools: Object.keys(vm.tools), cur: vm.cur, meshes };
    },
    /* El guardado, a mano: la prueba de recarga no puede esperar al reloj. */
    guardar() { guardado.guardarAhora(); return true; },
    hayGuardado() { return guardado.hay(); },
    borrarGuardado() { guardado.borrar(); },
  };
}
