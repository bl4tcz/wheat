# Historia 31 — La confitería: fruta en mermelada

**Estado:** hecha · **Dependencias:** 05 (máquinas con entrada y salida), 30 (huerto) · **Épica:** 00-epica-produccion-fisica

> **Notas de ejecución (2026-08-22).** La confitería es una entrada de `RECETAS`
> en `produccion.js` (`{come:'fruta',hace:'mermelada',ritmo:jamRate}`); el motor
> de transformadoras ya no ramifica por tipo, lee `receta.ritmo`. `CFG.jamRate`
> 8/min. Cobertura y bocas salen gratis del caso `RECETAS[type]`. Malla inline
> (caldera de cobre + cucharón giratorio) con humo/luz en `fx-maquina.js`.
> Mermelada en `price`/`cargaValue`/`VENTA_MAPA`/`cintaItems[7]` con su modelo de
> tarro. Contratos en `tests/dulces.test.mjs`. `npm run check` 210/210.

## Narrativa

Como aldeano con un huerto dando fruta, quiero una **confitería** que tome la
fruta de su cinta de entrada y empuje **mermelada** por su salida, para refinar
la fruta en un producto de más valor y tener el primer eslabón del segundo acto.

Es una transformadora de una entrada y una salida: mismo patrón exacto que el
molino y la panadería. Sin mecánica nueva.

## Criterios de aceptación

1. El taller ofrece la **confitería** (ficha en español llano, precio inicial en
   `CFG.mach.confiteria`, propuesto **90** — como el molino). Máquina de vapor:
   humo y tope de luces como el resto.
2. Colocación en mitad de una línea, se gira con la rueda para elegir entrada y
   salida — igual que el molino. Come **fruta** por la entrada, empuja
   **mermelada** por la salida.
3. Receta y ritmo: **1 mermelada = 1 fruta**, a `CFG.jamRate` (propuesto **8**
   por minuto; una línea de huerto a `harvestRate` da para varias confiterías,
   el jugador reparte con repartidores). Almacén interno `transformCap` sólo de
   amortiguación, como molino/panadería.
4. La **mermelada** entra en `CFG.price` con precio inicial **22**, y en
   `cintaItems` con su color (`c-jam`), distinguible sobre cinta. Un contrato
   vigila la regla, no el número: `price.mermelada > price.fruit`.
5. Sin fruta: humo apagado y ficha «Sin material». Salida bloqueada: parada y
   humo apagado, como toda transformadora. La ficha de consumo (historia 16)
   dice cuánta fruta come por minuto.
6. La mermelada se vende en la carreta: `cargaValue` la cuenta y `VENTA_MAPA`
   la enruta al puesto de tortas (decisión de la historia 30).
7. Contratos: receta 1:1, un solo consumo por unidad, rechazo por boca
   equivocada, contrato de precio del punto 4, y conservación al desmontar.
   `tests/confiteria.test.mjs`.
8. `npm run check:full` en verde; captura de una confitería sacando mermelada.

## Casos límite

- Confitería sin cinta de entrada: legal, decorativa, «Sin material».
- Atasco aguas abajo: retiene lo transformado, se para, presión visible aguas
  arriba en la cinta de fruta — idéntico al molino.

## Fuera de alcance

- Recetas de mermelada con más de un insumo. Variedades de fruta. Rebalanceo
  del huerto.

## Preguntas abiertas

- (ninguna)

## Estimación

| Milestone | Est. hours | Started | Finished | Actual hours | Notes |
|---|---|---|---|---|---|
| Tipo `confiteria` en taller y motor (reuso del patrón molino) | 1.5 | 2026-08-22 | 2026-08-22 | 0.2 | `RECETAS` con `ritmo`; `CFG.jamRate` |
| Malla, vista previa, color de mermelada | 1.5 | 2026-08-22 | 2026-08-22 | 0.2 | `cintaItems[7]`; malla inline + `fx-maquina` |
| Mermelada en precio/venta + contrato de precio + contratos de receta | 1.5 | 2026-08-22 | 2026-08-22 | 0.2 | `tests/dulces.test.mjs` |
| `check:full` y captura | 1 | 2026-08-22 | 2026-08-22 | 0.1 | 210/210; humo 25/25 |
| **Total** | **5.5** | 2026-08-22 | 2026-08-22 | **0.7** | implementado por agente; horas reales = tiempo de pared |
