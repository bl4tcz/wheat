# Historia 11 — Cuotas en cadena: el Rey aprende a pedir

**Estado:** lista · **Dependencias:** 05 (mejor tras 07) · **Épica:** 00-epica-produccion-fisica

## Narrativa

Como aldeano en la recta final, quiero que las cuotas del Rey evolucionen —
primero trigo crudo, luego harina, luego pan directamente — para que cumplir
me obligue a desviar parte de mi producción hacia la carreta de entregas y a
mantener varias líneas en paralelo, donde el granero pasa de lujo a necesidad.

## Criterios de aceptación

1. Cada cuota de `CFG.quotas` declara **qué producto pide** además de cuánto,
   cuándo y qué paga. Progresión inicial (ajustable en `CFG`): las dos
   primeras piden trigo, la tercera y cuarta harina, la quinta pan. Las
   cantidades y pagas se recalibran de forma coherente con los precios
   (pedir 100 de harina no puede pagar menos que 100 de trigo).
2. Lo que llega a la carreta del producto pedido avanza la cuota **y además**
   se cobra, como hasta ahora; lo que no es del producto pedido sólo se
   cobra. Sin cambio respecto a la historia 04 — pero ahora el producto
   pedido cambia por cuota.
3. La carta del Rey y la barra de cuota dicen **qué producto** toca, con su
   icono, en español llano («Mándame harina», nunca palabras raras). Las
   cartas existentes de `KING_LETTERS` se revisan para que la primera («trigo
   crudo, no tus panes de lujo») siga teniendo sentido y las siguientes
   acompañen la evolución.
4. Las cantidades por cuota exigen, de facto, producción en paralelo: la
   cuota de pan es inalcanzable acarreando a mano en su tiempo límite con los
   ritmos base — está dimensionada para líneas con cintas (se demuestra con
   una cuenta de capacidad en el propio contrato, no jugando).
5. El fallo de cuota conserva sus consecuencias actuales (los finales de
   `CFG.endings` no cambian en esta historia).
6. Contratos: cuota sólo avanza con el producto pedido; el pago de cada cuota
   es ≥ el valor de venta de lo pedido (que cumplir nunca sea peor que
   vender); la cuenta de capacidad del punto 4 en función de los ritmos de
   `rates.js`.
7. `npm run check` en verde; `check:full` si se tocó la barra o la carta del
   Rey (se tocan: en verde y captura revisada).

## Casos límite

- Cuota de harina activa y el jugador sólo produce pan: la cuota no avanza;
  la carta y la barra dejan claro qué pide. Ninguna conversión inversa.
- Entregas de sobra del producto pedido una vez cumplida la cuota: se venden
  y ya está; no se guardan para la siguiente.
- Cuota activa al entrar esta historia en una partida en curso: la cuota
  vigente conserva su producto original (trigo); las siguientes ya evolucionan.

## Fuera de alcance

- Cuotas de huevos, leche o tarta (señal para `product-strategist` si el
  tier alto lo pide más adelante). Cambiar tiempos de los finales. Nuevas
  mejoras del Rey.

## Preguntas abiertas

1. Los números concretos (cantidad, tiempo y paga por cuota) son equilibrio
   fino: esta historia fija la estructura y una primera pasada coherente con
   los criterios 1, 4 y 6. La calibración final es una decisión de
   `product-strategist` sobre la partida completa; los contratos del punto 6
   protegen cualquier recalibración.

## Estimación

| Milestone | Est. hours | Started | Finished | Actual hours | Notes |
|---|---|---|---|---|---|
| Cuotas con producto + avance en carreta + contratos | 2 | | | | |
| Cartas del Rey, barra e iconos por producto | 1.5 | | | | |
| Primera pasada de equilibrio + contrato de capacidad | 2 | | | | |
| `check:full` y captura | 0.5 | | | | |
| **Total** | **6** | | | | |
