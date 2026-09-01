# Historia 32 — La quesera: leche en queso

**Estado:** hecha · **Dependencias:** 05 (máquinas con entrada y salida), 09 (establo por cinta) · **Épica:** 00-epica-produccion-fisica

> **Notas de ejecución (2026-08-22).** Entrada de `RECETAS`
> (`{come:'leche',hace:'queso',ritmo:cheeseRate}`); `CFG.cheeseRate` 4/min = 2×
> el ritmo del establo (2/min), contratado como «una quesera pide dos establos».
> Prensa de brazo, sin humo (como el molino): no entra en `fx-maquina.js`; la
> rueda de queso brilla por material emisivo. Queso en
> `price`/`cargaValue`/`VENTA_MAPA`/`cintaItems[8]` con su modelo de cuña.
> Contratos en `tests/dulces.test.mjs`. `npm run check` 210/210.

## Narrativa

Como aldeano con establos dando leche, quiero una **quesera** que tome la leche
de su cinta de entrada y empuje **queso** por su salida, para refinar la leche y
crear el segundo eslabón del segundo acto — uno que **compite por la leche** con
la pastelería, forzando a agrandar la granja de vacas.

Transformadora de una entrada y una salida, patrón molino/panadería. La
dificultad no está en la máquina sino en el recurso: la leche ya es el cuello de
botella (los vivos van a 2/min sin mejoras).

## Criterios de aceptación

1. El taller ofrece la **quesera** (ficha en español llano, precio inicial en
   `CFG.mach.quesera`, propuesto **180**). Prensa de brazo, no de vapor: como el
   molino, no echa columna de humo propia; su rueda de queso brilla por
   material emisivo (sin gastar luz puntual).
2. Colocación en mitad de una línea de leche, se gira con la rueda. Come
   **leche** por la entrada, empuja **queso** por la salida.
3. Receta y ritmo: **1 queso = 1 leche**, a `CFG.cheeseRate` (propuesto **4**
   por minuto). Como el establo da 2 leche/min, **una quesera a tope necesita
   dos establos** — el contrato de capacidad lo deja escrito para que el
   balanceo sea razonable, no accidental.
4. El **queso** entra en `CFG.price` con precio inicial **34**, y en
   `cintaItems` con su color (`c-cheese`). Contrato de regla:
   `price.queso > price.leche`.
5. Sin leche: humo apagado y ficha «Sin material». La ficha de consumo dice
   cuánta leche come por minuto (historia 16), para que el jugador vea el
   conflicto con la pastelería.
6. El queso se vende en la carreta: `cargaValue` lo cuenta y `VENTA_MAPA` lo
   enruta al puesto de tortas.
7. Contratos: receta 1:1, un consumo por unidad, rechazo por boca equivocada,
   contrato de precio, capacidad leche→queso, y conservación. `tests/quesera.test.mjs`.
8. `npm run check:full` en verde; captura de una quesera sacando queso.

## Casos límite

- Quesera y pastelería tirando de la misma línea de leche: la que esté aguas
  arriba se sirve primero; el jugador equilibra con repartidor o granero. Es la
  tensión buscada, no un bug.
- Quesera sin leche mucho rato: «Sin material», sin caducar nada.

## Fuera de alcance

- Curado por tiempo o tipos de queso. Acelerar los vivos (queda intocable por
  diseño). Rebalanceo del establo.

## Preguntas abiertas

- (ninguna)

## Estimación

| Milestone | Est. hours | Started | Finished | Actual hours | Notes |
|---|---|---|---|---|---|
| Tipo `quesera` en taller y motor (reuso del patrón molino) | 1.5 | 2026-08-22 | 2026-08-22 | 0.15 | `RECETAS`; `CFG.cheeseRate` |
| Malla, vista previa, color de queso | 1.5 | 2026-08-22 | 2026-08-22 | 0.2 | `cintaItems[8]`; prensa inline, sin humo |
| Queso en precio/venta + contratos (receta, precio, capacidad) | 1.5 | 2026-08-22 | 2026-08-22 | 0.2 | `tests/dulces.test.mjs` (queso = 2 establos) |
| `check:full` y captura | 1 | 2026-08-22 | 2026-08-22 | 0.1 | 210/210; humo 25/25 |
| **Total** | **5.5** | 2026-08-22 | 2026-08-22 | **0.65** | implementado por agente; horas reales = tiempo de pared |
