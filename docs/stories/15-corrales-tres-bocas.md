# Historia 15 — Corrales: trigo por los tres lados y animales en su sitio

**Estado:** hecha · **Dependencias:** 08, 09, 14 · **Épica:** 00-epica-produccion-fisica

## Narrativa

Como aldeano, quiero que el gallinero y el establo coman trigo por cualquiera
de sus tres lados libres (los dos costados y atrás — la salida queda para el
producto), para poder acercarles la línea por donde me convenga sin pelearme
con la rotación. Y quiero ver a los animales pisando el suelo y mirándome,
esté como esté girado el corral: hoy la vaca flota y, según la rotación,
los animales se ven de canto.

## Criterios de aceptación

1. `rec.entradas` con tres bocas (atrás, izquierda, derecha) en gallinero y
   establo; `producir` come trigo de las tres, una unidad por boca y tic, en
   orden fijo. El comedero y su tope no cambian.
2. `bocas()` y la vista previa de colocación enseñan las tres entradas en
   dorado y la salida en verde (como la pastelería).
3. El acomodo de la historia 14 atrae cintas muertas hacia cualquiera de las
   tres bocas (sale gratis de `rec.entradas`).
4. Los textos del taller y de la ficha dicen "por cualquiera de sus tres
   lados" en español llano.
5. **Animales bien puestos:** el sprite ya nace con la base en el origen
   (`uprightQuad`), así que el corral no lo sube otra media altura — la vaca
   pisa el suelo. El giro a cámara descuenta la rotación del corral: el
   cartel mira al jugador con el corral girado a cualquier lado.
6. Contratos: `tests/bocas.test.mjs` (4 bocas), `tests/vivos.test.mjs` (come
   por los tres lados). `npm run check:full` en verde y captura revisada con
   un corral girado.

## Casos límite

- Tres cintas llegando a la vez: entra una unidad por boca y tic; el tope del
  comedero manda y nada se pierde (conservación de siempre).
- Cinta en la boca con otro producto que no es trigo: espera delante, como
  hasta ahora.

## Estimación

| Milestone | Est. hours | Started | Finished | Actual hours | Notes |
|---|---|---|---|---|---|
| Tres bocas (place, producir, bocas, vista previa, textos) | 1.5 | 2026-08-16 15:20 | 2026-08-16 15:35 | 0.25 | `rec.entradas` como la pastelería: el acomodo de la 14 las ve gratis |
| Animales: altura y giro con el corral rotado | 1 | 2026-08-16 15:25 | 2026-08-16 15:30 | 0.08 | doble offset de altura (uprightQuad ya ancla en la base) y yaw de mundo asignado como local |
| Contratos + verificación | 1 | 2026-08-16 15:45 | 2026-08-16 16:13 | 0.4 | 149 contratos + humo 20/20; captura con establo girado: la vaca al suelo mirando a cámara |
| **Total** | **3.5** | 2026-08-16 15:20 | 2026-08-16 16:13 | 0.73 | implementado por agente junto a 16 y 17; horas = tiempo de pared compartido |
