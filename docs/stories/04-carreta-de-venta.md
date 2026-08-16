# Historia 04 — La carreta de venta: la primera línea completa

**Estado:** lista · **Dependencias:** 02 y 03 · **Épica:** 00-epica-produccion-fisica

## Narrativa

Como aldeano harto de acarrear, quiero comprar una carreta y conectarla con
cintas a la cosechadora, para ver por primera vez el trigo salir de la máquina,
viajar solo y venderse sin que yo toque nada.

Es el momento «wow» del rework: cosechadora → cinta → carreta. Todo lo que
llega a la carreta se vende solo y sirve también las cuotas del Rey.

## Criterios de aceptación

1. El taller ofrece la **carreta** (ficha en español llano, precio inicial 50
   en `CFG`, ajustable). Ocupa su sitio en la granja como una construcción
   más, con radio de colisión propio.
2. La carreta es el **destino final**: cualquier objeto que llegue por la
   cinta pegada a su lado de entrada, o que el jugador le eche en mano, se
   vende solo a su precio de `CFG.price` (la mejora de carretas del Rey sigue
   multiplicando la venta). El oro sube con el aviso visual de moneda de
   siempre.
3. Lo entregado en la carreta **cuenta para la cuota del Rey vigente** cuando
   es del tipo que la cuota pide (hoy, trigo crudo). La barra de cuota avanza
   igual que antes.
4. La cosechadora gana su **lado de salida**: si hay una cinta pegada a ese
   lado con hueco, empuja allí el trigo recogido en vez de a la pila; sin
   cinta (o cinta llena), cae a la pila como en la historia 03, y con pila
   llena se para con el humo apagado. El lado de salida se elige al rotar la
   máquina al colocarla, y se ve en la vista previa.
5. La carreta **sustituye** al punto de venta anterior: tras esta historia hay
   un único sitio donde se vende, y el tutorial/los avisos apuntan a él. Si el
   jugador aún no compró carreta, el juego sigue jugable: se le regala o se le
   señala la compra como paso guiado (decisión abajo, pregunta abierta 1).
6. Momento guiado: la primera vez que un trigo viaja de cosechadora a carreta
   sin intervención del jugador, una historia breve (estilo `STORIES`) lo
   celebra y explica que las cintas son el futuro de la granja.
7. Contratos: ampliar `tests/cintas.test.mjs` (o contrato nuevo) — la boca de
   la carreta retira objetos del motor y los convierte en oro exactamente una
   vez (conservación); la cosechadora empuja a cinta sólo con hueco;
   con cuota activa de trigo, el trigo llegado a carreta la avanza.
   `tests/dom-contract.test.mjs` recoge cualquier id nuevo.
8. `npm run check:full` en verde; la captura enseña la línea montada.

## Casos límite

- Objeto que la cuota no pide (más adelante: harina cuando piden trigo): se
  vende igual por oro; la cuota no avanza. Nada se atasca en la carreta — la
  carreta nunca es cuello de botella.
- Dos cintas llegando a la carreta por lados distintos: ambas descargan; la
  carreta acepta de cualquier lado menos, si lo tiene, el frente decorativo.
- Vender en mano con manos vacías: aviso breve, sin efecto.
- Quitar la carreta: reembolso estándar; los objetos en cintas se quedan
  parados en el frente (atasco visible), no se pierden.

## Fuera de alcance

- Entradas/salidas de molino y panadería (historia 05). Cuotas que pidan
  harina o pan (historia 11). Varias carretas (permitido comprar más, pero
  sin trato especial).

## Preguntas abiertas

1. ¿La primera carreta se regala al cumplir cierta condición o siempre se
   compra? Propuesta: siempre se compra, con precio bajo (50) y el taller
   destacándola (el `glow` existente) cuando el jugador ya tiene cosechadora.
   Decide `product-strategist`; la propuesta es el comportamiento por defecto
   si no hay respuesta antes de implementar.

## Estimación

| Milestone | Est. hours | Started | Finished | Actual hours | Notes |
|---|---|---|---|---|---|
| Carreta: construcción, ficha, venta automática y en mano | 2.5 | | | | |
| Salida de la cosechadora a cinta (rotación + vista previa) | 2 | | | | |
| Cuotas servidas desde la carreta + historia celebratoria | 1 | | | | |
| Contratos y `check:full` | 1.5 | | | | |
| **Total** | **7** | | | | |
