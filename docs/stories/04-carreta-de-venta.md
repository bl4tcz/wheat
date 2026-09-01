# Historia 04 — La carreta de venta: la primera línea completa

**Estado:** hecha · **Dependencias:** 02 y 03 · **Épica:** 00-epica-produccion-fisica

> **Notas de ejecución (2026-08-16).** Enmienda a la decisión 1: con la carreta
> como único punto de venta, empezar con 0 de oro y una carreta a 50 dejaba la
> partida sin arranque posible. La partida empieza con **la carreta de la
> familia** ya colocada junto a la entrada (`CARRETA_INICIAL` en config.js);
> el taller vende carretas adicionales a 50. Se mantiene el espíritu (ninguna
> se regala a mitad de partida) y el acarreo a pie hasta la carreta es ahora
> la fricción que anuncia las cintas. Sin `glow` en el taller: la primera
> carreta ya existe. La tecla E de la historia 03 murió aquí, como estaba
> previsto.
>
> **Desviación posterior (2026-08-16).** El criterio 4 cambió con la petición
> del usuario: sin cinta en la salida (o con la cinta llena) la cosechadora ya
> no cae a la pila — guarda el trigo dentro de sí y se para cuando ese guardado
> está lleno y la salida bloqueada. La salida hacia cinta se mantiene igual:
> si hay cinta con hueco, empuja allí primero.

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

## Decisiones

1. La carreta **siempre se compra**, a 50 de oro, y el taller la destaca (el
   `glow` existente) en cuanto el jugador tiene una cosechadora. Pagar por la
   solución después de sufrir el acarreo a mano refuerza el arco de la
   historia 03; regalarla se lo saltaría. Decidido en conversación
   (2026-08-15).

## Estimación

| Milestone | Est. hours | Started | Finished | Actual hours | Notes |
|---|---|---|---|---|---|
| Carreta: construcción, ficha, venta automática y en mano | 2.5 | 2026-08-16 00:26 | 2026-08-16 00:35 | 0.15 | malla en machine-mesh; descarga en machines.tick; `cargaValue` en rates |
| Salida de la cosechadora a cinta (rotación + vista previa) | 2 | 2026-08-16 00:30 | 2026-08-16 00:38 | 0.15 | `rec.out` por rotación; cuadro de salida en cálido en la vista previa |
| Cuotas servidas desde la carreta + historia celebratoria | 1 | 2026-08-16 00:35 | 2026-08-16 00:40 | 0.1 | `entregar()` unifica oro+cuota; relato `primeraLinea` |
| Contratos y `check:full` | 1.5 | 2026-08-16 00:40 | 2026-08-16 00:50 | 0.2 | `tests/carreta.test.mjs` (6 contratos); humo monta la línea con `debug.build` y verifica el relato; 20/20 |
| **Total** | **7** | 2026-08-16 00:26 | 2026-08-16 00:50 | 0.6 | implementado por agente; horas reales = tiempo de pared |
