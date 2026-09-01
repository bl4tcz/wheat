# Historia 01 — Motor de cintas: las reglas del movimiento, verificables

**Estado:** hecha · **Dependencias:** ninguna · **Épica:** 00-epica-produccion-fisica

## Narrativa

Como equipo del proyecto, quiero que las reglas de cómo se mueven los objetos
por las cintas existan como módulo puro y verificable antes de dibujar nada,
para que cada historia posterior se apoye en un comportamiento demostrado por
contrato y no en lo que parezca en pantalla.

Esta historia no cambia nada visible: el juego queda exactamente igual de
jugable que antes. Su entregable es el comportamiento, demostrado con
`node --test`.

## Comportamiento que define (y que los contratos deben demostrar)

El motor vive en un módulo nuevo dentro de `src/game/` (por ejemplo
`src/game/cintas.js`), sin importar `three` ni tocar `window`/`document`.
Modela la rejilla de la granja (`CFG.grid`) y sobre ella:

- **Cinta:** ocupa un cuadro, tiene una de 4 orientaciones (norte, sur, este,
  oeste). Cada cuadro de cinta lleva como mucho **un objeto**.
- **Ritmo fijo:** en cada tic de simulación, cada objeto avanza un cuadro en la
  dirección de su cinta **si el cuadro destino está libre**; si no, se queda.
- **Bloqueo hacia atrás:** cuando el frente se para, la cola se para detrás,
  cuadro a cuadro, sin huecos fantasma ni adelantamientos.
- **Bordes:** una cinta cuyo destino no es otra cinta ni una boca de entrada
  retiene su objeto (no lo tira al suelo ni lo destruye).
- **Bocas:** el motor expone la operación de empujar un objeto a un cuadro
  (entra si está libre, se rechaza si no) y de retirar el objeto de un cuadro.
  Con eso se conectarán máquinas, carreta y manos del jugador en historias
  posteriores.

## Criterios de aceptación

1. Existe un contrato nuevo `tests/cintas.test.mjs` que pasa con `npm test` y
   demuestra: avance de un cuadro por tic, respeto de las 4 orientaciones,
   giro correcto al encadenar cintas de distinta orientación, y rechazo de
   empuje sobre cuadro ocupado.
2. El contrato demuestra **conservación**: tras cualquier secuencia de tics,
   la cantidad de objetos en el sistema es exactamente la empujada menos la
   retirada. Nada se duplica, nada desaparece.
3. El contrato demuestra **bloqueo**: con una fila de cintas llena y el frente
   bloqueado, ningún objeto avanza; al liberar el frente, avanzan de uno en
   uno por tic, en orden.
4. El contrato demuestra **determinismo**: dos simulaciones con el mismo
   estado inicial y la misma secuencia de operaciones terminan en estados
   idénticos. Si el motor necesitara azar, usa `makeRng(semilla)`; el diseño
   actual no lo necesita (la alternancia del repartidor será por contador).
5. El módulo no importa `three` ni referencia `window`, `document` o el reloj
   del sistema; el propio contrato lo comprueba (importable y ejecutable en
   Node pelado).
6. El módulo respeta el techo de 260 líneas (`tests/structure.test.mjs` sigue
   en verde) y `src/game.js` no crece ni una línea.
7. `npm run check` en verde. No hace falta `check:full`: nada visible cambia.

## Casos límite

- Cinta que apunta a un cuadro fuera de la rejilla: retiene el objeto.
- Dos cintas que apuntan al mismo cuadro destino: sólo entra un objeto por
  tic; el otro espera. El orden de resolución es fijo y documentado en el
  módulo (por qué, no qué), para que sea reproducible.
- Anillo cerrado de cintas completamente lleno: los objetos no avanzan (no hay
  hueco), y no se corrompe nada.
- Quitar una cinta que tiene un objeto encima: el motor devuelve el objeto al
  que quita (lo recogerá la mano del jugador o se reembolsará; decisión en la
  historia 02).

## Fuera de alcance

- Dibujo de cintas y objetos (historia 02). Tienda, precios, HUD.
- Repartidor, embudo, granero (historias 06 y 07) — pero la API de empujar y
  retirar debe bastarles sin rediseño.
- Tocar `src/world/belt.js` (la cinta decorativa sigue como está hasta la 05).

## Preguntas abiertas

Ninguna: el diseño aprobado cubre todo lo que esta historia decide.

## Estimación

| Milestone | Est. hours | Started | Finished | Actual hours | Notes |
|---|---|---|---|---|---|
| Contratos escritos primero (`tests/cintas.test.mjs`) | 2 | 2026-08-15 23:12 | 2026-08-15 23:18 | 0.1 | 12 contratos: avance, giro, bloqueo, contención, anillo, conservación, determinismo, pureza |
| Módulo puro de simulación en `src/game/` | 2.5 | 2026-08-15 23:18 | 2026-08-15 23:24 | 0.1 | `src/game/cintas.js` (99 líneas); dueño: `createMachines` expone `cinta` |
| Verificación (`npm run check`) y comentarios de porqués | 0.5 | 2026-08-15 23:24 | 2026-08-15 23:29 | 0.1 | check en verde con los 12 contratos nuevos pasando |
| **Total** | **5** | 2026-08-15 23:12 | 2026-08-15 23:29 | 0.3 | implementado por agente; las horas reales son tiempo de pared |
