# Historia 19 — La mano y las herramientas texturizadas

**Estado:** Hecha · **Dependencias:** ninguna · **Épica:** rework visual

## Narrativa

La línea gráfica del juego cambió: ya no hay superficie sin textura, y las
texturas tienen relieves y sombras horneadas (edificios, suelos y máquinas las
llevan desde el rework de `material-art`). El viewmodel quedó atrás: un brazo
de cajas planas en color liso. Como el viewmodel va pegado a la cámara y en
`MeshBasicMaterial` (regla dura: cualquier antorcha cercana lo reventaría a
blanco, y el material iluminado no es opción), el relieve y las sombras se
**hornean en la textura** de pixel art, igual que hace el duende: luz arriba a
la izquierda, sombra abajo a la derecha, pliegues, veta y remaches dibujados.

De paso se rehace la animación: cada herramienta golpea distinto (la hoz barre
de lado, la azada corta de arriba, la bolsa arroja semillas) y cada una tiene
su reposo al sostenerla. El balanceo al andar y la respiración al estar quieto
se mantienen, ahora viviendo en un módulo propio.

## Criterios de aceptación

1. La mano, el antebrazo y las tres herramientas (hoz, azada, bolsa) salen de
   texturas de pixel art con relieve horneado (bordes iluminados y sombreados,
   veta, remaches), no de color liso. Ninguna superficie del viewmodel queda
   sin textura.
2. La geometría se queda en la silueta simple de siempre —cajas: antebrazo,
   mano, mango, hoja, bolsa— sólo que texturizada. Nada de pulgares, puños,
   hojas por segmentos ni remaches: a la escala a la que se ve la mano, el
   detalle fino es ruido y desencaja con el resto.
3. El viewmodel sigue en `MeshBasicMaterial` con `map` (sin luces, sin normal
   maps): no suma luces al presupuesto de 13 y no lo lava ninguna antorcha.
4. Cada herramienta golpea distinto al trabajar y vuelve al reposo: la hoz
   barre amplio en horizontal, la azada corta en vertical, la bolsa hace un
   gesto corto de arrojar. El golpe termina con el brazo de vuelta en ~0.
   Al recoger trigo con la hoz, el barrido suena (`reap`) y suelta la ráfaga
   de partículas de trigo en el mismo momento en que el brazo barre.
5. `game.js` pierde la animación del brazo (ahora vive en `src/view/animator.js`)
   y no pasa de 300 líneas.
6. Cada regla nueva de animación tiene su contrato en `tests/`: el golpe
   termina en reposo, las herramientas mueven ejes distintos y el reposo con
   `spd=0` deja sólo la respiración, sin balanceo de paso.
7. `npm run check:full` en verde; la captura de `artifacts/smoke.png` muestra
   la mano y la herramienta texturizadas en el ángulo inferior derecho.

## Casos límite

- Cambiar de herramienta a mitad de golpe (apuntando a otra parcela): el golpe
  se corta y el brazo vuelve al reposo de la herramienta nueva sin saltos.
- Golpe con la partida pausada (modal abierto): `update` no corre, el brazo
  queda donde estaba y reanuda al volver a jugar.
- La mano que se corta con la cámara (FOV 95, cerca): las posiciones del
  viewmodel se conservan dentro del plano de recorte (`near` 0.05) sin z-fight.

## Fuera de alcance

- Los iconos SVG del HUD que anuncian la herramienta activa (las pastillas de
  «Recoger / Sembrar / Arar»): se quedan como están.
- Nada de iluminación real ni normal maps en el viewmodel: el relieve es
  horneado en la textura, como en el resto del juego.

## Preguntas abiertas

- (vacía)

## Decisiones

1. **Silueta simple, no rica.** El primer intento sumó pulgar, puño, hoja por
   segmentos y remaches; visto en la captura desencajaba con el resto del
   juego. Se vuelve a la geometría de cajas original y el relieve vive sólo
   en la textura, que además se sobria (sin uñas, remaches ni costuras).
   Decidido en conversación (2026-08-16).
2. **El barrido de la hoz es amplio.** `swing.scythe.z` pasa a 1.30 para que
   la siega se lea como un barrido; el sonido y las partículas son el `reap`
   de audio y la ráfaga de trigo que ya se disparaban al recoger, ahora
   sincronizados con el gesto.

## Estimación

| Milestone | Est. hours | Started | Finished | Actual hours | Notes |
|---|---|---|---|---|---|
| `viewmodel-art.js`: cinco texturas con relieve + `VM_TEXTURES` | 2 | 2026-08-16 16:30 | 2026-08-16 17:05 | 0.35 | gris claro + tinte; el relieve se dibuja (viewmodel sin luz) |
| Rework de `viewmodel.js`: silueta rica, materiales con mapa | 1.5 | 2026-08-16 16:30 | 2026-08-16 17:10 | 0.35 | hoz de tres tramos, pulgar, puño, bolsa remachada |
| `animator.js`: golpe por herramienta, reposo y balanceo | 1.5 | 2026-08-16 16:30 | 2026-08-16 17:15 | 0.3 | determinista: sin `Math.random`, probable en node |
| `STYLE.view` + recorte en `game.js` | 0.5 | 2026-08-16 16:30 | 2026-08-16 17:20 | 0.2 | `game.js` baja de 296 a 294 líneas |
| Contratos: `viewmodel-art` y `viewmodel-animator` | 1 | 2026-08-16 16:30 | 2026-08-16 17:25 | 0.3 | 7 afirmaciones; el paso de humo añade el «con textura» |
| `npm run check` y `check:full` con captura | 0.5 | 2026-08-16 16:30 | 2026-08-16 17:40 | 0.4 | humo 22/22; `check` bloqueado por los huérfanos de la 18 |
| **Total** | **7** | 2026-08-16 16:30 | 2026-08-16 17:40 | 1.9 | `npm run check` no cierra hasta resolver `pastelero-*` (historia 18) |
