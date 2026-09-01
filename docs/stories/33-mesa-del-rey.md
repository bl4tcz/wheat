# Historia 33 — La mesa del Rey: el festín

**Estado:** hecha · **Dependencias:** 10 (pastelería), 28 (bocas sin filtro), 31 (confitería), 32 (quesera) · **Épica:** 00-epica-produccion-fisica

> **Notas de ejecución (2026-08-22).** El motor de convergencia se parametrizó
> por receta: `CONVERGENCIA={pasteleria:{...},mesa:{insumos:['tarta','queso',
> 'mermelada'],hace:'festin',ritmo:feastRate,cap:CFG.mesa.cap}}` en
> `produccion.js`; el mismo bucle sirve pastelería y mesa, y `machines.js`/
> `vaciar.js` inicializan y conservan las dos por igual. `CFG.feastRate` 5/min.
> Malla propia en `world/mesa-mesh.js` (mesa de banquete + cúpula dorada +
> velas), humo/luz cálida en `fx-maquina.js`. Festín en
> `price`/`cargaValue`/`VENTA_MAPA`/`cintaItems[9]` con su modelo de bandeja.
> Contratos en `tests/dulces.test.mjs`. `npm run check` 210/210.

## Narrativa

Como aldeano que ya tiene tarta, queso y mermelada, quiero una **mesa del Rey**
que junte los tres y sirva un **festín**, el producto más valioso de la granja,
para coronar el segundo acto con una receta de recetas: cada una de sus tres
bocas es a su vez una cadena entera.

Es la máquina de convergencia del tier más alto: mismo motor de tres bocas que
la pastelería (historia 10, sin filtro por la 28), pero un piso por encima —
sus insumos ya no son materia prima, son productos terminados de tres
subfábricas.

## Criterios de aceptación

1. El taller ofrece la **mesa del Rey** (ficha en español llano, precio inicial
   en `CFG.mach.mesa`, propuesto **600** — la sitúa al final de la partida, como
   la pastelería a 400). Máquina de vapor con humo y tope de luces.
2. Tiene **tres entradas** (tarta, queso, mermelada) y **una salida** (festín).
   Igual que la pastelería tras la historia 28: los tres insumos entran por
   **cualquiera** de las tres bocas; la vista previa marca cada boca con su
   color. La salida (festín) sale por delante.
3. Receta: **1 festín = 1 tarta + 1 queso + 1 mermelada**, a `CFG.feastRate`
   (propuesto **5** por minuto). Retiene hasta `CFG.mesa.cap` por clase y sólo
   sirve cuando tiene los tres. Sin los tres: «Sin material» con detalle de qué
   falta.
4. El **festín** entra en `CFG.price` con precio inicial **240**. Contrato de
   regla, no de número: `price.festin > price.tarta + price.queso +
   price.mermelada`. Color `c-feast` en `cintaItems`.
5. El festín se vende en la carreta: `cargaValue` lo cuenta y `VENTA_MAPA` lo
   enruta al puesto de tortas.
6. Retenidos y desmontaje conservadores: quitar la mesa devuelve los insumos
   acumulados (regla común del rework).
7. Contratos: receta exacta (nunca sirve con dos de tres), un consumo por
   insumo por festín, contrato de precio del punto 4, y conservación.
   `tests/mesa.test.mjs`.
8. `npm run check:full` en verde; la captura enseña las tres líneas
   (tarta, queso, mermelada) convergiendo en la mesa.

## Casos límite

- Dos bocas llenas y una vacía: los retenidos no caducan, las cintas de las
  llenas se atascan aguas arriba — misma presión que la pastelería, pero ahora
  cada línea que se atasca frena una subfábrica entera.
- Mesa colocada sin ninguna cinta: legal, decorativa, «Sin material».
- El festín no es insumo de nada: es la punta de la cadena. Si sobra, se vende.

## Fuera de alcance

- Recetas de festín alternativas o de más de tres insumos. La escalera de cuotas
  que pide festín (va en la historia 34). Rebalanceo de tarta, queso o mermelada.

## Decisiones

1. **Reusar el motor de la pastelería, no duplicarlo.** La mesa comparte la
   lógica de multi-entrada sin filtro ya factorizada para la pastelería
   (historias 10 + 28); sólo cambian la receta (clases de insumo y salida) y la
   malla. Si el motor no está parametrizado por receta, se parametriza antes de
   añadir la mesa, no se copia.

## Preguntas abiertas

- (ninguna)

## Estimación

| Milestone | Est. hours | Started | Finished | Actual hours | Notes |
|---|---|---|---|---|---|
| Motor de convergencia parametrizado por receta (mesa reusa el de pastelería) | 2.5 | 2026-08-22 | 2026-08-22 | 0.3 | `CONVERGENCIA` en `produccion.js`; pastelería intacta |
| Malla, tres bocas distinguibles, vista previa | 2.5 | 2026-08-22 | 2026-08-22 | 0.3 | `world/mesa-mesh.js` (73 líneas) |
| Festín: precio, contrato de precio, venta, textos | 1.5 | 2026-08-22 | 2026-08-22 | 0.2 | `cintaItems[9]`; contrato festín>tarta+queso+mermelada |
| Contratos (receta, precio, conservación) y `check:full` + captura | 1.5 | 2026-08-22 | 2026-08-22 | 0.2 | `tests/dulces.test.mjs`; humo 25/25 |
| **Total** | **8** | 2026-08-22 | 2026-08-22 | **1.0** | implementado por agente; horas reales = tiempo de pared |
