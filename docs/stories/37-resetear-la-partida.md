# Historia 37 — Resetear la partida (mantener pulsado 5 s)

**Estado:** hecha · **Dependencias:** 25 (guardado automático), 26 (la granja no se para en pausa) · **Épica:** 00-epica-produccion-fisica

> **Notas de ejecución (2026-08-23).** Botón `#gateReset` dentro del gate,
> visible sólo con `#gate.paused` (que `showGate(true)` activa). Modal `#reset`
> (veil, fuera de `#hud`) con el botón `#resetHold`: `pointerdown` añade
> `.holding` (barra roja que se llena en 5 s por CSS) y arranca un `setTimeout`
> de 5 s; `pointerup`/`pointerleave`/`pointercancel` lo cancelan. Al cumplirse,
> `onReset` → `guardado.apagar()` + `guardado.borrar()` + `location.reload()`.
> **Trampa que cazó el probe:** `location.reload()` dispara `pagehide`, que el
> autoguardado escuchaba y **re-guardaba el estado viejo deshaciendo el
> borrado**; se arregló con `apagar()` (flag `activo`) que silencia todo
> guardado antes de recargar. `#gateReset` lleva `stopPropagation` para no
> reanudar la partida al pulsarlo. Verificado en Chrome real: botón visible en
> pausa, modal, barra llenándose, soltar cancela (guardado intacto), 5 s
> recarga con el guardado borrado. `npm run check` 221/221; humo 25/25. Captura
> `artifacts/reset-holding.png`.

## Narrativa

Como jugador que quiere empezar de cero, quiero un botón para **resetear la
partida** cuando estoy en pausa, con una confirmación que me obligue a
**mantener pulsado 5 segundos** para que no borre mi progreso por un clic
accidental.

## Criterios de aceptación

1. En la pantalla de **pausa** (el gate con «En pausa») aparece un botón
   **«Resetear la partida»**. En la portada inicial (partida nueva, «Haz clic
   para empezar») **no** aparece: no hay nada que resetear.
2. Pulsar «Resetear la partida» abre un **modal de confirmación** por encima de
   la pausa, que explica que se borra todo el progreso (oro, máquinas, tierra y
   entregas) y que no se puede deshacer. Pulsar el botón de resetear **no**
   reanuda la partida (no se cuela el clic al gate de debajo).
3. El modal tiene un botón **«Mantén pulsado 5 s para resetear»**: sólo al
   mantenerlo pulsado **5 segundos seguidos** se resetea. Una barra roja se
   llena mientras se mantiene, como señal del progreso.
4. **Soltar antes de los 5 s cancela**: la barra vuelve a cero y no pasa nada.
   Sacar el puntero del botón mientras se mantiene también cancela.
5. Un botón **«Cancelar»** cierra el modal y vuelve a la pausa, sin tocar la
   partida.
6. Al completarse los 5 s se **borra el guardado** (`autoguardado.borrar`) y se
   recarga la página: arranca una partida nueva desde cero (portada, tutorial y
   primera carta del Rey), como el primer día.
7. El modal vive **fuera de `#hud`** (dentro de `#hud` no recibiría clics) y
   respeta la regla de un modal a la vez: mientras está abierto cuenta como
   ventana bloqueante. Sus ids y clases existen en `index.html`/`hud.css`
   (lo vigila `tests/dom-contract.test.mjs`).
8. `npm run check` en verde; `check:full` para verlo en un navegador real (abrir
   pausa, ver el botón, mantener y ver la barra llenarse, soltar y cancelar).

## Casos límite

- **Clic corto** en el botón de mantener: no resetea (no llegó a 5 s).
- **Soltar fuera del botón** (arrastrar y soltar): cuenta como soltar, cancela.
- **La pestaña se oculta** con el modal abierto: al no mantenerse el puntero, el
  mantener se cancela; el guardado automático de la 25 sigue su curso hasta que
  se confirme el reseteo.
- **Reset sin guardado previo** (partida nunca guardada): `borrar` no falla si no
  hay nada, y la recarga arranca limpio igual.

## Fuera de alcance

- Resetear sin recargar (reconstruir el mundo en caliente): recargar es lo más
  simple y robusto, y ya reproduce exactamente el arranque nuevo.
- Un reseteo con opciones (conservar oro, etc.): es borrar todo o nada.

## Preguntas abiertas

- (ninguna)

## Estimación

| Milestone | Est. hours | Started | Finished | Actual hours | Notes |
|---|---|---|---|---|---|
| Botón en la pausa + modal `#reset` (HTML/CSS) | 1 | 2026-08-23 | 2026-08-23 | 0.2 | fuera de `#hud`, barra roja al estilo `#holdbar` |
| Mantener-para-confirmar (5 s) + cancelar + reset en panels/game | 1.5 | 2026-08-23 | 2026-08-23 | 0.3 | `onReset`; `apagar()` para que `pagehide` no re-guarde |
| `check:full` y captura | 0.5 | 2026-08-23 | 2026-08-23 | 0.2 | 221/221; humo 25/25; probe Chrome real |
| **Total** | **3** | 2026-08-23 | 2026-08-23 | **0.7** | implementado por agente; horas reales = tiempo de pared |
