# Historia 13 — Cintas que se funden: uniones visibles y flechas en marcha

**Estado:** hecha · **Dependencias:** 01, 02 · **Épica:** 00-epica-produccion-fisica

## Narrativa

Como aldeano, cuando pongo dos cintas seguidas quiero que se vean como **un
solo camino** — sin rodillos ni cortes en la costura — y que las flechas se
muevan por encima en el sentido de la marcha, para entender de un vistazo por
dónde va a viajar el trigo, igual que en las fábricas de verdad.

El motor (historia 01) ya encadena las celdas: esto es un rework del dibujo.
La verdad sigue viviendo en `game/cintas.js`; el dibujo la refleja.

## Criterios de aceptación

1. Una función pura en `game/cintas.js` (`conexionesDe`) dice cómo se une una
   pieza con sus vecinas, en su propio marco: frente, atrás, izquierda,
   derecha y si forma **curva** (entra por un costado y no por atrás). Reglas:
   - al frente se une con cualquier pieza que pueda recibir lo que empuja
     (un embudo sólo por sus costados);
   - por atrás y por los lados se une con quien **empuja hacia** su cuadro
     (cintas y embudos por su frente, el repartidor por sus dos lados).
2. El dibujo de la cinta funde las piezas unidas: sin rodillo en las costuras
   conectadas, banda continua hasta el borde del cuadro, y en las curvas la
   banda dibuja el codo (entra por el costado y sale por el frente).
3. Las flechas de cada cinta **fluyen** por su camino real (recto o codo), en
   bucle, siempre en marcha. Cantidad y velocidad viven en `STYLE.cinta`.
4. Al poner o quitar una pieza de cinta se refrescan la afectada y sus cuatro
   vecinas; nadie más redibuja cintas.
5. Contratos nuevos en `tests/conexiones.test.mjs`: línea recta, curva,
   costados del repartidor, embudo (se une por el costado, no de frente ni de
   espaldas), cinta suelta, y el contrato del dibujo (rodillos ocultos al
   unir, camino de 2 tramos en curva, flechas según `STYLE.cinta.flechas`).
6. `npm run check:full` en verde y `artifacts/smoke.png` revisada: la línea
   del humo se ve como camino continuo.

## Casos límite

- Dos cintas de frente (una contra la otra): el motor sí traspasa objetos
  entre ellas, así que **se dibujan unidas** — el dibujo no miente sobre el
  estado.
- Cintas en paralelo (costado con costado, misma dirección): no se empujan,
  no se unen. Es el caso de la captura que motivó la historia.
- Entradas por ambos costados con atrás libre: no es curva; banda recta con
  los dos ramales laterales.
- El fantasma de colocación se enseña siempre como pieza recta suelta.

## Fuera de alcance

- Cambios al motor lógico (tick, empujes, alternancias): cero.
- Fundir visualmente repartidor y embudo entre sí (siguen siendo bloques de
  cruce de cuadro completo; sólo las cintas dibujan uniones).
- Que el fantasma anticipe la curva antes de soltar la pieza.

## Estimación

| Milestone | Est. hours | Started | Finished | Actual hours | Notes |
|---|---|---|---|---|---|
| `conexionesDe` pura + contratos | 1.5 | 2026-08-16 13:14 | 2026-08-16 13:17 | 0.05 | `tests/conexiones.test.mjs`; el contrato de malla usa una malla de mentira (canvas no existe en Node) |
| Malla de cinta por piezas + refresco de zona | 2.5 | 2026-08-16 13:15 | 2026-08-16 13:17 | 0.05 | `createCintaItems` se mudó a `world/cinta-objetos.js` por el techo de 300 |
| Flechas que fluyen (recto y codo) + `STYLE.cinta` | 1.5 | 2026-08-16 13:15 | 2026-08-16 13:17 | 0.05 | `colocarFlechas` compartido: el fantasma las enseña quietas |
| `check:full` y revisión de la captura | 0.5 | 2026-08-16 13:17 | 2026-08-16 13:22 | 0.1 | 135 contratos + humo 20/20; banco visual con el arnés (recta, codo, paralelas, repartidor) |
| **Total** | **6** | 2026-08-16 13:14 | 2026-08-16 13:22 | 0.25 | implementado por agente; horas reales = tiempo de pared |
