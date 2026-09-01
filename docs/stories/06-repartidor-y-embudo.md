> **Nota de retirada (2026-08-16).** El **embudo se retiró del juego** en la
> historia 17: desde que las cintas se funden y aceptan empujes de costado
> (historia 13), juntar dos líneas se hace con una cinta normal y el embudo
> quedó sin razón de existir. Se pierde a sabiendas su alternancia justa
> entre lados; la línea recta tiene prioridad de paso sobre la que empuja de
> costado. El repartidor sigue vivo. No reintroducir `embudo` sin decisión
> nueva del dueño.

# Historia 06 — Repartidor y embudo: paralelizar la línea

**Estado:** hecha · **Dependencias:** 05 · **Épica:** 00-epica-produccion-fisica

> **Notas de ejecución (2026-08-16).** Ambas piezas viven dentro del motor
> puro (`game/cintas.js`) como celdas con contador de turno. Decisiones de
> detalle: el embudo come **sólo por sus dos lados** (una cinta que le llega
> por detrás espera — la ficha lo dice) y come al final del tic, tras vaciar
> su celda, para rendir 1 por tic; el repartidor acepta objetos que le entren
> por cualquier lado y siempre saca por los suyos. De regalo cayeron dos
> arreglos reales que esta historia destapó: `openStory` ahora espera su turno
> si hay carta/elección/tutorial abiertos (dos modales se pisaban), y la lista
> del taller es desplazable (con 7 fichas el botón de volver se salía de la
> pantalla).

## Narrativa

Como aldeano cuya cosechadora produce más de lo que un molino muele, quiero
repartir el trigo entre varios molinos y volver a juntar la harina en una sola
cinta, para que la granja crezca en ancho y no sólo en largo.

## Criterios de aceptación

1. El taller ofrece dos piezas nuevas, cada una con ficha en español llano y
   precio inicial en `CFG` (repartidor 30, embudo 30; ajustables):
   - **Repartidor:** una entrada y dos salidas. Reparte lo que llega
     **alternando** entre sus dos salidas, una y una.
   - **Embudo:** dos entradas y una salida. Junta lo que llega por cualquiera
     de las dos en una sola cinta.
2. Ambos ocupan un cuadro, se rotan al colocar (la vista previa enseña qué
   lado es qué) y se quitan con reembolso estándar, con las mismas reglas de
   objetos retenidos que el resto de piezas.
3. Repartidor con una salida bloqueada: **todo sale por la libre** (no se para
   por cortesía de la alternancia); con las dos bloqueadas, retiene y el
   atasco se ve. Al liberarse una salida, retoma el reparto.
4. Embudo con las dos entradas llegando a la vez: entra una por tic,
   alternando el favor entre entradas para que ninguna cinta muera de hambre;
   con la salida bloqueada, retiene y las dos colas de entrada se paran de
   forma visible.
5. La alternancia de ambos es **por contador, determinista**: misma secuencia
   de llegadas, mismo reparto. Nada de azar.
6. Contratos: ampliar `tests/cintas.test.mjs` (o contrato hermano) —
   alternancia exacta del repartidor, desvío total con una salida bloqueada,
   equidad del embudo, conservación en ambos, determinismo de las dos piezas.
7. `npm run check:full` en verde; la captura enseña un reparto a dos molinos
   con vuelta a embudo.

## Casos límite

- Repartidor sin cinta en una de las salidas: cuenta como salida bloqueada
  permanente (todo va a la otra).
- Embudo con una sola entrada conectada: funciona como cinta con esquina.
- Cadenas de repartidores (1→2→4): sin trato especial, el comportamiento
  compuesto sale solo del motor.
- Repartidor o embudo como primera pieza pegada a la salida de una máquina:
  válido, la máquina empuja a él como a una cinta.

## Fuera de alcance

- Filtros por tipo de objeto (no existen en el diseño aprobado: quien quiera
  separar tipos, que separe líneas). Granero (07). Prioridades configurables.

## Preguntas abiertas

Ninguna.

## Estimación

| Milestone | Est. hours | Started | Finished | Actual hours | Notes |
|---|---|---|---|---|---|
| Repartidor en el motor + contratos | 1.5 | 2026-08-16 01:16 | 2026-08-16 01:24 | 0.1 | celdas con `turno`; destinos por preferencia en el paso de movimiento |
| Embudo en el motor + contratos | 1.5 | 2026-08-16 01:20 | 2026-08-16 01:30 | 0.15 | come al final del tic para no perder caudal; `tests/reparto.test.mjs` (6) |
| Mallas, vista previa de lados, fichas de tienda | 2 | 2026-08-16 01:24 | 2026-08-16 01:32 | 0.15 | tarima+chevrones reutilizables; bocas frías/cálidas en la vista previa |
| `check:full` y captura | 1 | 2026-08-16 01:32 | 2026-08-16 01:45 | 0.25 | 20/20; humo reparte a dos molinos y embuda de vuelta; 2 arreglos de UI |
| **Total** | **6** | 2026-08-16 01:16 | 2026-08-16 01:45 | 0.65 | implementado por agente; horas reales = tiempo de pared |
