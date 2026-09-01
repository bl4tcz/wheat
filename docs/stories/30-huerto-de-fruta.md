# Historia 30 — El huerto: fruta que se cosecha sola

**Estado:** hecha · **Dependencias:** 03 (pila de la cosechadora), 24 (bocas que reciben) · **Épica:** 00-epica-produccion-fisica

> **Notas de ejecución (2026-08-22).** El huerto reusa el motor de la
> cosechadora sin duplicarlo: `CROP={harvester:'trigo',huerto:'fruta'}` en
> `produccion.js` unifica siega, guardado (`CFG.huerto`) y salida en `machines.js`
> (`tick`, `place`, `canPlace`) y en `cobertura.js`. La fruta entró en `price`,
> `cargaValue`, `VENTA_MAPA` (puesto de tortas), `cintaItems` (índice 6, rojo
> manzana) y su modelo de cinta. Malla propia inline en `machine-mesh.js` (cesto
> de fruta emisiva + brazo giratorio) con humo/luz en `fx-maquina.js`. Contratos
> en `tests/dulces.test.mjs`. `npm run check` 210/210; humo 25/25.

## Narrativa

Como aldeano que ya domina la cadena del trigo, quiero un **huerto** que se
siembre y coseche solo igual que la cosechadora, pero que dé **fruta** en vez
de trigo, para abrir una segunda línea de materia prima que alimente las
recetas nuevas del segundo acto (historias 31 y 33).

Es una máquina sin mecánica nueva: reusa por completo el patrón de la
cosechadora (siembra sola, guarda dentro, saca por su salida). Lo único nuevo
es el producto que produce y su color.

## Criterios de aceptación

1. El taller ofrece el **huerto** (ficha en español llano, precio inicial en
   `CFG.mach.huerto`, propuesto **40** — mismo coste que la cosechadora).
   Máquina de vapor: humo y tope de luces como el resto.
2. Colocación idéntica a la cosechadora: sobre terreno arado, trabaja su cuadro
   y los 8 de alrededor; ocupa uno del 3×3 con su cinta de salida. La ficha usa
   el mismo lenguaje que la cosechadora, cambiando «trigo» por «fruta».
3. Produce **fruta** a `harvestRate` (mismo cálculo que la cosechadora, limitado
   por `growTime`: 8 matas). Guarda dentro hasta `CFG.huerto` (propuesto **20**,
   como `CFG.cosechadora`) y se para con el guardado lleno y sin cinta que lo
   saque, apagando el humo.
4. La **fruta** entra en `CFG.price` con precio inicial **5** (materia prima
   algo por encima del trigo). Es un objeto más de cinta: la paleta `cintaItems`
   gana su color (`c-fruit`) y se ve distinguible sobre la cinta sin leer texto.
5. La fruta se vende en la carreta como cualquier producto: `cargaValue` la
   cuenta y `VENTA_MAPA` la enruta a un puesto del mercado (ver Decisiones).
6. Contratos: ritmo de la fruta igual al de la cosechadora (mismo `harvestRate`),
   conservación al desmontar (devuelve la fruta guardada), y la fruta como clase
   válida en `cargaValue`. `tests/huerto.test.mjs`.
7. `npm run check:full` en verde; la captura muestra un huerto sacando fruta por
   su cinta.

## Casos límite

- Huerto con el guardado lleno y sin cinta: se para y apaga el humo, como la
  cosechadora — presión visible idéntica.
- Fruta echada a una boca que no la acepta (molino, quesera): se rechaza y la
  cinta se atasca delante, misma regla que el resto de bocas tipadas.

## Fuera de alcance

- Árboles animados o estaciones. Recetas que usen la fruta (van en 31 y 33).
- Rebalanceo del trigo o de la cosechadora.

## Decisiones

1. **Reusar la cosechadora, no generalizarla.** El huerto es una máquina propia
   con su `type` y su malla, no un parámetro de la cosechadora: mantiene «una
   máquina, un archivo» y deja la cosechadora intacta. La lógica común (siembra,
   guardado, salida) se comparte por composición si ya está factorizada; si no,
   se copia el patrón antes que acoplar las dos.
2. **Puesto de mercado de la fruta.** La fruta y todos los productos dulces del
   segundo acto (mermelada, queso, festín) se venden en el puesto de **tortas**
   (repostería), donde ya van huevo, leche y tarta. No se añade un cuarto puesto:
   evita retocar la plaza del mercado (historias 21–22). `VENTA_MAPA.fruta =
   'torta'`. Revisable por el dueño del juego.

## Preguntas abiertas

- (ninguna)

## Estimación

| Milestone | Est. hours | Started | Finished | Actual hours | Notes |
|---|---|---|---|---|---|
| Tipo `huerto` en el taller y el motor (reuso del patrón cosechadora) | 2 | 2026-08-22 | 2026-08-22 | 0.3 | `CROP` unifica cosechadora/huerto; `CFG.mach.huerto`, `CFG.huerto` |
| Malla y vista previa del huerto; color de fruta en cinta | 2 | 2026-08-22 | 2026-08-22 | 0.25 | `cintaItems[6]`; malla inline + `fx-maquina` |
| Fruta en precio/venta (`price`, `cargaValue`, `VENTA_MAPA`) + contratos | 1.5 | 2026-08-22 | 2026-08-22 | 0.2 | contratos en `tests/dulces.test.mjs` |
| `check:full` y captura | 1 | 2026-08-22 | 2026-08-22 | 0.15 | 210/210; humo 25/25 |
| **Total** | **6.5** | 2026-08-22 | 2026-08-22 | **0.9** | implementado por agente; horas reales = tiempo de pared |
