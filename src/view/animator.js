import { STYLE } from '../style/settings.js';

/* La animación del viewmodel: el golpe que da cada herramienta, el reposo
   distinto al sostenerla y el balanceo/respiración que vivían en game.js.
   Determinista a propósito — sin Math.random, sólo dt y reloj — para que los
   contratos puedan afirmar la curva sin abrir el navegador.

   Cada herramienta golpea distinto: la hoz barre de lado (eje z), la azada
   corta de arriba (eje x), la bolsa hace un gesto corto de arrojar. El golpe
   se captura con la herramienta que estaba en mano al empezar, así que
   cambiar de herramienta a mitad no produce saltos: el arco termina y el brazo
   va al reposo de la herramienta nueva. */

export function createViewAnimator(vm) {
  const v = STYLE.view;
  const baseX = vm.root.position.x;
  const baseY = vm.root.position.y;
  let bob = 0;
  let swingT = 0;
  let swingTool = null;

  function curve(tool, t) {
    const cfg = v.swing[tool] || v.swing.scythe;
    const arc = Math.sin(t * Math.PI);
    return { x: arc * cfg.x, z: arc * cfg.z };
  }

  return {
    /* Arranca un golpe con la herramienta que está en mano ahora mismo. */
    swing() {
      swingT = v.swingTime;
      swingTool = vm.cur;
    },

    /* Avanza la animación y devuelve el balanceo vertical que la cámara debe
       sumar a CFG.eye. `spd` es 1 si el jugador pisa o 0 si está quieto. */
    update(dt, clock, spd) {
      if (swingT > 0) {
        swingT -= dt;
        const t = 1 - swingT / v.swingTime;
        const arc = curve(swingTool, t);
        vm.arm.rotation.x = arc.x;
        vm.arm.rotation.z = arc.z;
      } else {
        const rest = v.rest[vm.cur] || { x: 0, z: 0 };
        vm.arm.rotation.x += (rest.x - vm.arm.rotation.x) * v.swingRate;
        vm.arm.rotation.z += (rest.z - vm.arm.rotation.z) * v.swingRate;
      }
      bob += dt * v.bobSpeed * spd;
      const wave = Math.sin(bob) * spd;
      // quieto no significa congelado: el viejo respira y la mano sube y baja
      const breath = Math.sin(clock * v.breathSpeed) * (1 - spd);
      vm.root.position.y = baseY + wave * v.bobAmount + breath * v.breathAmount;
      vm.root.position.x = baseX + Math.cos(bob * 0.5) * v.swayAmount * spd;
      vm.root.rotation.z = breath * v.breathTilt;
      return wave * v.cameraBob + breath * v.breathAmount * 0.5;
    },
  };
}
