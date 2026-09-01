# Historia 10 — La pastelería: juntar tres líneas en una tarta

**Estado:** hecha · **Dependencias:** 06 y 09 · **Épica:** 00-epica-produccion-fisica

> **Nota (2026-08-17).** La historia 28 retiró la regla «cada boca sólo su
> insumo» a pedido del dueño del juego: pan, leche y huevo entran ahora por
> cualquiera de las tres bocas. Lo demás (receta exacta, ritmo, topes,
> conservación) sigue vigente tal como se escribió aquí.

> **Notas de ejecución (2026-08-16).** Bocas fijas respecto a la rotación:
> tarta delante, pan detrás, leche a la izquierda, huevo a la derecha; la
> vista previa marca cada una con su color (cálido/verde/blanco/dorado).
> Hornea 1 tarta/tic con los tres insumos y retiene hasta `CFG.pasteleria.cap`
> por clase. De paso se arregló que huevo y leche no tenían color como objetos
> sobre cinta (la paleta `cintaItems` cubre ahora las seis clases). La captura
> del humo no llega a encuadrar la pastelería (el plano único ya enseña
> corral, campo y molino); sus tres líneas quedan montadas en la escena y las
> reglas, contratadas en `tests/pasteleria.test.mjs`.

## Narrativa

Como aldeano que ya domina las cintas, quiero una pastelería que junte pan,
leche y huevos para hornear tartas, para coronar la granja con el producto de
más valor — y con el reto de logística más grande: tres líneas convergiendo
en una máquina.

Es el salto de complejidad del tier alto: la primera pieza con **más de una
entrada**, cada una esperando un insumo distinto.

## Criterios de aceptación

1. El taller ofrece la **pastelería** (ficha en español llano, precio inicial
   400 en `CFG`, ajustable). Máquina de vapor: humo, y luz de horno **sólo si
   queda presupuesto de luces** (mismo mecanismo de tope que las máquinas
   actuales; pasado el tope, material emisivo).
2. Tiene **tres entradas** (pan, leche, huevos) y **una salida** (tarta). La
   rotación al colocar decide qué lado es cada cosa y la vista previa lo
   enseña de forma distinguible sin leer texto (cada boca con su marca).
3. Receta: **1 tarta = 1 pan + 1 leche + 1 huevo**. La pastelería toma cada
   insumo de su entrada cuando llega, retiene lo acumulado, y sólo hornea
   cuando tiene los tres. Ritmo de horneado en `CFG` (inicial: una tarta por
   ciclo de trabajo, misma familia de ritmos que la panadería; las mejoras de
   vapor sí le aplican, es máquina).
4. Cada boca acepta **sólo su insumo**: si llega otra cosa, no la toma y la
   cinta se atasca delante — el jugador ve qué línea está mal enchufada.
5. A la espera de insumos se ve: humo apagado y ficha «Sin material», con
   detalle de qué le falta (por ejemplo «falta leche») al apuntarla. Salida
   bloqueada: parada y humo apagado, como toda máquina.
6. La **tarta** entra en `CFG.price` con precio inicial **60** — más que la
   suma de sus insumos (24 + 10 + 8 = 42) — y se vende en la carreta como
   todo lo demás. Un contrato vigila la regla, no el número:
   `price.tarta > price.bread + price.leche + price.huevo`, para que ningún
   rebalanceo futuro la rompa en silencio.
7. Retenidos y desmontaje conservadores: quitar la pastelería devuelve los
   insumos acumulados (pila o manos, regla común del rework).
8. Contratos: receta exacta (nunca hornea con dos de tres), un solo consumo
   por insumo por tarta, rechazo por boca equivocada, contrato de precio del
   punto 6, y conservación.
9. `npm run check:full` en verde; la captura enseña las tres líneas
   convergiendo en la pastelería.

## Casos límite

- Dos entradas llenas y una vacía durante mucho rato: los retenidos no
  caducan; las cintas de las llenas se atascan aguas arriba — presión visible
  para equilibrar las tres líneas.
- Sobra producción de huevos: el jugador la desvía con un repartidor a la
  carreta (venta directa) o a un granero; la pastelería no necesita válvulas
  propias.
- Pastelería colocada sin ninguna cinta: legal, decorativa, «Sin material».

## Fuera de alcance

- Recetas alternativas o tartas de más de tres insumos. Cuotas que pidan
  tarta (si algún día las hay, historia nueva). Rebalanceo fino de precios.

## Decisiones

1. La pastelería está **visible en la tienda desde el principio**: el precio
   de 400 ya la sitúa al final de la partida, y ver la ficha (con su receta de
   tres insumos) desde temprano le da al jugador una meta y le avisa de que
   tendrá que montar gallinero y establo. En un incremental, el objetivo caro
   a la vista es motor de partida, no ruido. Decidido en conversación
   (2026-08-15).

## Estimación

| Milestone | Est. hours | Started | Finished | Actual hours | Notes |
|---|---|---|---|---|---|
| Multi-entrada en el motor (bocas tipadas, receta) + contratos | 3 | 2026-08-16 03:00 | 2026-08-16 03:10 | 0.15 | en `produccion.js`; `tests/pasteleria.test.mjs` (4 contratos) |
| Malla, bocas distinguibles, vista previa | 2.5 | 2026-08-16 03:06 | 2026-08-16 03:14 | 0.15 | vitrina rosada emisiva; cobertura extraída a `game/cobertura.js` (techo de 300) |
| Tarta: precio, contrato de precio, venta, textos | 1.5 | 2026-08-16 03:10 | 2026-08-16 03:16 | 0.1 | tarta 60; contrato `tarta > pan+leche+huevo`; colores de cinta completos |
| `check:full` y captura de las tres líneas | 1 | 2026-08-16 03:16 | 2026-08-16 03:28 | 0.2 | 20/20; líneas montadas en la escena del humo |
| **Total** | **8** | 2026-08-16 03:00 | 2026-08-16 03:28 | 0.6 | implementado por agente; horas reales = tiempo de pared |
