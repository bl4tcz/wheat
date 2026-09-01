# Historia 26 — La granja no se para con el juego en pausa

**Estado:** Hecha (2026-08-17) · **Dependencias:** 25 (el autoguardado late en la pausa) · **Épica:** 00-epica-produccion-fisica

## Narrativa

Como aldeano, cuando abro el taller, leo una carta o dejo el juego en pausa,
quiero que la granja siga trabajando de fondo — el trigo crece, las máquinas
tican y los duendes venden — para poder mirar el catálogo o descansar sin que
la producción se detenga: la pausa me congela a mí, no a mis máquinas.

## Criterios de aceptación

1. **Con una ventana abierta o en la pantalla de pausa, la granja sigue.**
   El trigo crece, las cosechadoras recogen, molinos y panaderías
   transforman, las cintas avanzan, los duendes llevan y cobran, y el oro
   entra. El autoguardado sigue latiendo con su reloj.
2. **El jugador sí queda congelado.** En pausa no se camina, no se ara, no se
   apunta, no se coloca ni se desarma nada; la mano y la mira no responden.
3. **Antes del primer clic en la portada, el mundo no corre.** Una partida
   restaurada espera al jugador exactamente como quedó guardada; la
   simulación arranca con la partida, no con la página.
4. **Los modales siguen sin pisarse.** Una carta o un relato que llegue con
   el taller abierto espera su turno en la cola de ventanas, como hasta
   ahora; la ventana de pausa muestra la granja viva detrás.
5. La prueba de humo lo vigila: con el taller abierto (`playing` en falso) y
   el campo maduro, lo recogido crece. La regla vive en el bucle de
   `game.js` y no se puede contratar en node pelado: queda dicha aquí y la
   vigila `npm run check:full`.
6. `AGENTS.md` §5 se actualiza: las ventanas pausan al jugador, no la
   partida.

## Casos límite

- Una entrega que se cumple con el taller abierto: el oro y la fanfarria
  entran al momento; la carta siguiente espera a que el taller se cierre.
- El relato de la primera línea (primer trigo en el muelle) puede dispararse
  con el taller abierto: espera su turno igual que la carta.
- Pestaña oculta o minimizada: el navegador congela el bucle y el tiempo no
  corre; al volver, `dt` viene tapado a 0.05 s — no hay salto ni atracón.
- El sonido de vapor sigue sonando en pausa mientras algo trabaje: es la
  señal de que la granja vive de fondo.

## Fuera de alcance

- Progreso con la pestaña oculta o el navegador cerrado (progreso offline):
  el bucle congelado no simula, y calcularlo al volver es otra historia.
- Acelerar o saltar tiempo desde los menús.

## Preguntas abiertas

Ninguna: el comportamiento queda fijado por la narrativa y los criterios.

## Estimación

| Milestone | Est. hours | Started | Finished | Actual hours | Notes |
|---|---|---|---|---|---|
| Partir el bucle: simulación (siempre que la partida arrancó) vs control del jugador | 1 | 2026-08-17 01:05 | 2026-08-17 01:10 | 0.1 | `game.js`: bandera `simulando`, se enciende en `beginPlay` y no se apaga |
| La cola de ventanas cubre el caso nuevo (relato con taller abierto) | 0.5 | 2026-08-17 01:05 | 2026-08-17 01:10 | 0.05 | `panels.js`: `openStory` espera también a `open.catalog` |
| Paso de humo: la granja produce con el taller abierto + `check:full` | 1 | 2026-08-17 01:10 | 2026-08-17 01:20 | 0.25 | la vara es una cosechadora nueva sin salida: la línea vieja se satura y su guardado no puede crecer; 25/25 en verde |
| Docs: `AGENTS.md` §5 e índice de historias | 0.25 | 2026-08-17 01:10 | 2026-08-17 01:20 | 0.05 | |
| **Total** | **2.75** | 2026-08-17 01:05 | 2026-08-17 01:20 | **0.45** | ejecutado por agente en una sesión; la estimación era para ritmo humano |
