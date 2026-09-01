/* Ventana de diagnóstico para tools/smoke.mjs.

   No cambia nada de la partida: sólo publica en window.__harness lo que hace
   falta para comprobar desde fuera que la escena se está dibujando de verdad.
   Una captura de pantalla no distingue "todo negro porque es de noche" de
   "todo negro porque no se dibujó nada"; el contador de triángulos sí. */

/* El juego dibuja a través del EffectComposer, y cada pase de posprocesado
   pisa los contadores del anterior: al acabar el cuadro renderer.info sólo
   recuerda el último quad a pantalla. Por eso se envuelve render() y se anota
   únicamente la pasada que dibuja la escena real. */
export function watchRender(renderer, scene) {
  const drawn = { frames: 0, drawCalls: 0, triangles: 0 };
  const render = renderer.render.bind(renderer);
  renderer.render = (renderedScene, camera) => {
    render(renderedScene, camera);
    if (renderedScene !== scene) return;
    drawn.frames++;
    drawn.drawCalls = renderer.info.render.calls;
    drawn.triangles = renderer.info.render.triangles;
  };
  return drawn;
}

function sceneInfo(scene) {
  let objects = 0;
  let lights = 0;
  scene.traverse((object) => {
    objects++;
    if (object.isLight) lights++;
  });
  return { objects, lights };
}

export function exposeHarness({ renderer, scene, state, debug }) {
  const drawn = watchRender(renderer, scene);
  window.__harness = {
    version: 1,
    snapshot: () => ({ ...drawn, ...sceneInfo(scene), ...state() }),
    /* Atajos para que la prueba de humo llegue a partes del juego que, jugando
       de verdad, tardarían minutos (comprar la primera máquina, por ejemplo). */
    debug,
  };
}
