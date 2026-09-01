# Historia 05 — Molino y panadería con entrada y salida: muere el depósito

**Estado:** hecha · **Dependencias:** 04 · **Épica:** 00-epica-produccion-fisica

> **Notas de ejecución (2026-08-16).** La «capacidad» de `millRate`/`bakeRate`
> quedó como almacén interno: la máquina toma un insumo por tic (el límite
> real lo pone la cinta) pero retiene hasta su capacidad cuando la salida se
> bloquea — las mejoras del Rey pasan a ser amortiguación y sus textos se
> reescribieron en ese sentido. La entrada es siempre el lado opuesto a la
> salida (el material atraviesa la máquina). `src/world/belt.js`, `orthoMill`
> y el `stock` murieron; un contrato en `tests/transformadoras.test.mjs`
> vigila que nadie los resucite en `src/game/`.

## Narrativa

Como aldeano, quiero intercalar un molino en mi línea para que el trigo que
pasa se vuelva harina (que vale el triple), y después una panadería que la
vuelva pan, para que la granja entera sea una cadena que se entiende mirándola.

Con esta historia el depósito global desaparece del todo, el HUD deja de
mostrar stock, y la vieja regla «panadería pegada a un molino» muere: la
conexión ahora es la cinta.

## Criterios de aceptación

1. Molino y panadería **vuelven a la tienda** (retirados en la 03), con fichas
   reescritas: ya no hablan de depósito ni de ir pegadas a nada; explican que
   sacan de la cinta de su entrada y empujan a la cinta de su salida.
2. Cada una tiene **un lado de entrada y un lado de salida**, elegidos al
   rotarla al colocarla; la vista previa enseña ambos sin leer texto. Se
   colocan en cualquier cuadro válido de la granja — la adyacencia obligatoria
   molino-panadería desaparece (colocar una panadería lejos de todo es legal;
   simplemente no producirá).
3. Comportamiento de máquina, idéntico para ambas: toma un insumo de la cinta
   pegada a su entrada cuando lo hay, tarda su tiempo de trabajo (los ritmos
   actuales de `CFG.millRate`/`CFG.bakeRate` y las mejoras de `rates.js` se
   conservan como capacidad), y empuja el producto a la cinta de su salida.
   **Si la salida está bloqueada o no hay cinta, se para y se le apaga el
   humo**; el molino además detiene las aspas. Reanuda sola al liberarse.
4. Conversiones y precios intactos: trigo→harina en el molino, harina→pan en
   la panadería; trigo 3, harina 9, pan 24 (`CFG.price` no cambia).
5. El **depósito global se elimina** del código de juego (`stock` compartido
   en `machines.js`): ninguna máquina lee ni escribe en él. El HUD deja de
   mostrar trigo/harina/pan globales y muestra **oro y lo que el jugador
   lleva en las manos** (el contenido de graneros llega en la 07);
   `tests/dom-contract.test.mjs` se actualiza con el HUD final.
6. `src/world/belt.js` (la cinta decorativa molino→panadería) **se elimina**,
   junto con la lógica de adyacencia (`orthoMill`) y su cobertura de
   colocación. Las cintas reales la sustituyen en todo.
7. La ficha de inspección de una máquina apuntada distingue tres estados
   visibles: «Trabajando…», «Sin material» (entrada vacía) y «Atascada»
   (salida bloqueada) — tres causas distintas que el jugador diagnostica sin
   abrir menús: humo apagado + ficha.
8. Contratos: ampliar los de cintas/máquinas para demostrar — una máquina no
   consume insumo si no va a poder retenerlo (nada se esfuma en una máquina
   parada), conversión 1→1 conservadora, parada por salida bloqueada y
   reanudación, y que ningún módulo de `src/game/` referencia ya el depósito
   (búsqueda de contrato, estilo `tests/three-api.test.mjs`).
9. `npm run check:full` en verde; la captura enseña una línea
   cosechadora→cinta→molino→cinta→carreta funcionando.

## Casos límite

- Objeto que la máquina no procesa llega a su entrada (pan a un molino): no lo
  toma; la cinta se atasca delante de la máquina — atasco visible y legítimo,
  el jugador debe rediseñar su línea.
- Máquina trabajando cuando le quitan la cinta de salida: termina la pieza y
  se queda con ella retenida, parada y sin humo, hasta tener salida.
- Quitar una máquina con insumo o producto dentro: los objetos pasan a las
  manos del jugador o caen en pila en su cuadro (misma regla que la 02).
- Entrada y salida configuradas hacia la misma cinta: legal de colocar,
  inútil en la práctica; no rompe la simulación.

## Fuera de alcance

- Repartidor, embudo (06), granero (07), pastelería (10). Cambios de cuotas
  (11). Rebalanceo de precios.

## Preguntas abiertas

Ninguna: el diseño aprobado decide todo lo funcional de esta historia.

## Estimación

| Milestone | Est. hours | Started | Finished | Actual hours | Notes |
|---|---|---|---|---|---|
| Puertos entrada/salida + rotación en colocación | 2.5 | 2026-08-16 00:52 | 2026-08-16 00:58 | 0.1 | salida = rotación, entrada = lado opuesto; vista previa frío/cálido |
| Máquinas sobre el motor de cintas (tomar/producir/atascar) | 3 | 2026-08-16 00:55 | 2026-08-16 01:02 | 0.15 | `RECETAS` + almacén interno; estados trabaja/sinMaterial/atascada |
| Muerte del depósito: HUD, textos, borrar `belt.js` y adyacencia | 2.5 | 2026-08-16 01:00 | 2026-08-16 01:06 | 0.1 | `belt.js` y `orthoMill` borrados; fichas y mejoras reescritas |
| Contratos nuevos y actualizados | 1.5 | 2026-08-16 01:04 | 2026-08-16 01:10 | 0.15 | `tests/transformadoras.test.mjs` (5) + firma `tick(up)` en los previos |
| `check:full` y captura | 0.5 | 2026-08-16 01:10 | 2026-08-16 01:15 | 0.1 | 20/20; el humo pasa el trigo por un molino de verdad; captura reencuadrada |
| **Total** | **10** | 2026-08-16 00:52 | 2026-08-16 01:15 | 0.6 | implementado por agente; horas reales = tiempo de pared |
