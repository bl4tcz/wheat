# Historia 29 — Las últimas solicitudes del Rey y el final del juego

**Estado:** hecha · **Dependencias:** 10, 11 · **Épica:** 00-epica-produccion-fisica

> **Notas de ejecución (2026-08-17).** Tres cuotas nuevas: huevos 40/700,
> leche 40/900 y tartas 50/6000 — la final tarda 25 min de producción con una
> línea base (contrato `minutosConUnaLinea`), contra 8 de la de pan. La
> felicitación es el panel `#fin` (sello de la corona en oro, texto en
> `FINAL` de definitions.js); al cerrarla queda el juego libre y no llegan
> más cartas. Restauración cubierta por el flujo existente: `beginPlay` sólo
> pide carta si `quotaIdx < CFG.quotas.length`. Captura en `artifacts/fin.png`.

## Narrativa

Como aldeano que ya domina la cadena entera, quiero que el Rey siga pidiendo
después del pan — huevos, leche y por último tartas — y que al cumplir la
última entrega el juego se cierre con una pantalla de felicitación, para que
la partida tenga un final que premie haber levantado toda la granja.

## Criterios de aceptación

1. `CFG.quotas` continúa tras la cuota de pan con tres solicitudes nuevas, en
   este orden: huevos, leche y tartas. Cada una declara `pide`, `need` y
   `pay`, y conserva las reglas vigentes: sin plazo, la paga supera la venta
   directa (contrato existente las cubre al ser datos).
2. La última cuota (tartas) es la más dura de la partida: con una línea base
   de cada máquina, tarda más minutos de producción que cualquier otra cuota.
   Se demuestra con un contrato de capacidad en función de los ritmos de
   `rates.js` (la tarta va al paso del insumo más lento: los corrales).
3. Cada solicitud nueva llega con su carta del Rey (`KING_LETTERS`), en
   español llano y anunciando el producto; la carta de tartas anuncia que es
   la última. La barra y la carta enseñan el producto con su muestra de color
   (`QUOTA_KINDS` + clases nuevas en `hud.css`).
4. Al cumplir la última cuota, tras la paga y la fanfarria, aparece una
   pantalla propia de «¡Felicidades!» que declara el legado cumplido. Al
   cerrarla se puede seguir en la granja en juego libre: no llegan más cartas.
5. El final convive con el guardado automático: una partida restaurada con
   todas las cuotas cumplidas no vuelve a mostrar cartas ni felicitación; una
   restaurada entre la última paga y la carta siguiente muestra la
   felicitación al volver a jugar.
6. `npm run check` en verde; `check:full` al tocar carta, barra o pantalla
   nueva.

## Casos límite

- Entregas de tartas de sobra tras cumplir la última cuota: se venden y ya
  está, como cualquier producto sin cuota activa.
- La felicitación respeta la regla de un solo modal: si hay otra ventana
  abierta, espera su turno como la carta.
- `ROMAN` cubre las 8 entregas (I–VIII): la barra nunca enseña un número pelado.

## Fuera de alcance

- Recalibrar las cinco cuotas existentes. Finales alternativos o pantalla de
  derrota (las cuotas siguen sin plazo). Créditos o estadísticas de partida.

## Preguntas abiertas

- (ninguna)

## Estimación

| Milestone | Est. hours | Started | Finished | Actual hours | Notes |
|---|---|---|---|---|---|
| Cuotas nuevas + cartas + muestras de color | 1.5 | 2026-08-17 01:46 | 2026-08-17 01:48 | 0.05 | `CFG.quotas` 6–8; `KING_LETTERS` y `QUOTA_KINDS` con `c-egg/c-milk/c-cake` |
| Pantalla de ¡Felicidades! y cierre del juego | 1.5 | 2026-08-17 01:48 | 2026-08-17 01:50 | 0.05 | panel `#fin` + `openFinal()` en cola de modales; `nextQuota` lo dispara |
| Contratos (orden, dureza, cartas) y `check:full` | 1 | 2026-08-17 01:50 | 2026-08-17 01:53 | 0.1 | 202 tests + humo 25/25; captura del panel revisada (`artifacts/fin.png`) |
| **Total** | **4** | 2026-08-17 01:46 | 2026-08-17 01:53 | 0.2 | implementado por agente; horas reales = tiempo de pared |
