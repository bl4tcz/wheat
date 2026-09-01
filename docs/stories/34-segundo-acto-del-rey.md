# Historia 34 — El segundo acto del Rey: mermelada, queso y el banquete final

**Estado:** hecha · **Dependencias:** 29 (últimas solicitudes y final), 30, 31, 32, 33 · **Épica:** 00-epica-produccion-fisica

> **Notas de ejecución (2026-08-22).** `CFG.quotas` pasó de 8 a 12: tarta 70,
> mermelada 40, queso 40 y festín 80. Todo el avance de cuota, la paga y el
> disparo del panel `#fin` ya eran data-driven en `game.js` (`nextQuota` abre la
> felicitación al pasar de la última cuota), así que el final se movió tras el
> festín sin tocar código. `KING_LETTERS` a 12 (la de tartas ya no dice
> «última»; la del festín sí), `QUOTA_KINDS` +mermelada/queso/festín con
> `c-jam/c-cheese/c-feast` en `hud.css`, `ROMAN` I–XII, `FINAL` reescrito al
> banquete. Contratos de `cuotas.test` actualizados (orden monótono, festín la
> más dura vía `minutosConUnaLinea`, cartas nuevas). `npm run check` 210/210.

> **Revisa la historia 29.** La 29 cerraba el juego en la cuota de tartas (50).
> Esta historia **mueve el final** detrás del festín: la carta de tartas deja de
> ser «la última» y el panel de ¡Felicidades! se dispara tras cumplir el festín.
> Todo lo demás de la 29 (mecánica de cuotas sin plazo, panel `#fin`,
> restauración) sigue vigente.

## Narrativa

Como aldeano que ya levantó huerto, confitería, quesera y mesa del Rey, quiero
que el Rey siga pidiendo después de las tartas —mermelada, queso, más tartas y
por fin el festín del banquete— para que la partida llegue a ~30 minutos con
cuotas que obligan a montar y equilibrar las tres subcadenas nuevas a la vez.

## Criterios de aceptación

1. `CFG.quotas` continúa tras la cuota de tartas (50/6000) con cuatro
   solicitudes nuevas, en este orden y valores propuestos (números en `CFG`,
   ajustables):
   - tarta · `need` **70** · `pay` **9000** — el Rey redobla; obliga a duplicar
     la granja de vivos.
   - mermelada · `need` **40** · `pay` **2500** — estrena huerto + confitería.
   - queso · `need` **40** · `pay` **3600** — estrena quesera; primer conflicto
     por la leche con la pastelería.
   - festín · `need` **80** · `pay` **24000** — el gran final: las tres
     subcadenas produciendo a la vez.
   El orden respeta la regla vigente «el Rey no vuelve a pedir un producto más
   simple» (contrato `cuotas.test`): la escala de progresión es
   `trigo < harina < pan < huevo < leche < tarta < mermelada < queso < festín`,
   así que las dos cuotas de tarta van seguidas antes de las delicias nuevas.
   Cada una conserva las reglas vigentes: sin plazo y la paga supera la venta
   directa (contrato existente, al ser datos).
2. La cuota de **festín** es la más dura de la partida: con una línea base de
   cada máquina tarda más minutos de producción que cualquier otra. Se demuestra
   ampliando el contrato `minutosConUnaLinea` (historia 29) a los ritmos de
   `rates.js`, contando que tarta y queso **comparten** el cuello de la leche.
3. Cada solicitud nueva llega con su carta del Rey (`KING_LETTERS`), en español
   llano y anunciando el producto. La **carta de tartas deja de anunciar que es
   la última**; la carta del festín es ahora la de cierre («última carta»).
4. La barra y las cartas muestran cada producto nuevo con su muestra de color:
   `QUOTA_KINDS` gana `mermelada`, `queso` y `festin`, con clases nuevas en
   `hud.css` (`c-jam`, `c-cheese`, `c-feast`, las mismas de las historias 31–33).
   `ROMAN` cubre las 12 entregas (I–XII): la barra nunca enseña un número pelado.
5. El panel de **¡Felicidades!** (historia 29) se dispara al cumplir la cuota de
   **festín**, no la de tartas. El texto `FINAL` puede reescribirse para nombrar
   el banquete; al cerrarlo, juego libre y no llegan más cartas.
6. El final convive con el guardado automático (historia 25): una partida
   restaurada con las 12 cuotas cumplidas no vuelve a mostrar cartas ni
   felicitación; una restaurada entre la última paga y la carta siguiente
   muestra la felicitación al volver.
7. `npm run check` en verde; `check:full` al tocar carta, barra o panel.

## Casos límite

- Entregas de más de cualquier producto tras cumplir su cuota: se venden, como
  hoy.
- Un solo modal a la vez: la felicitación espera turno si hay otra ventana
  abierta (regla de la 29).
- `avanceCuota` sigue contando **sólo** el producto pedido: entregar tarta no
  avanza la cuota de festín ni al revés. Sin conversiones inversas.

## Fuera de alcance

- Recalibrar las 8 cuotas del primer acto. Finales alternativos o pantalla de
  derrota. Créditos o estadísticas.

## Decisiones

1. **Doce cuotas, no un bucle infinito.** El segundo acto añade cuatro
   entregas finitas y cierra: mantiene el arco «legado cumplido» de la 29 en vez
   de un modo sin fin, que sería otra historia. Decidido con FA+PROD en la
   conversación que originó este arco (2026-08-22).
2. **La leche compartida es la palanca de dificultad, no un número mayor.**
   Los ~30 min salen de la contención de recursos (tarta y queso tiran de la
   misma leche a 2/min por establo) más que de inflar `need`. Por eso la cuota
   de tarta sube a 70 *y* el festín necesita tarta y queso a la vez: juntas
   fuerzan la granja grande.

## Preguntas abiertas

- (ninguna)

## Estimación

| Milestone | Est. hours | Started | Finished | Actual hours | Notes |
|---|---|---|---|---|---|
| Cuatro cuotas nuevas + cartas + muestras de color | 1.5 | 2026-08-22 | 2026-08-22 | 0.2 | `CFG.quotas` 9–12; `KING_LETTERS`, `QUOTA_KINDS`, `hud.css` |
| Mover el final tras el festín + texto `FINAL` | 1 | 2026-08-22 | 2026-08-22 | 0.05 | ya data-driven en `game.js`; sólo datos + `ROMAN` I–XII |
| Ampliar `minutosConUnaLinea` (leche compartida) y contratos | 1.5 | 2026-08-22 | 2026-08-22 | 0.2 | `cuotas.test` reordenado; festín la más dura |
| `check:full` (cartas, barra, panel) y captura | 1 | 2026-08-22 | 2026-08-22 | 0.1 | 210/210; humo 25/25 |
| **Total** | **5** | 2026-08-22 | 2026-08-22 | **0.55** | implementado por agente; horas reales = tiempo de pared |
