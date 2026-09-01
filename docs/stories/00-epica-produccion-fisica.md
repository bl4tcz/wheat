# Épica — Producción física: del depósito mágico a las cintas

**Estado:** implementada (12 de 12, incluida la opcional) · **Origen:** diseño funcional aprobado (rework de producción)

> **Cierre (2026-08-16).** Las 12 historias están hechas y en verde
> (`npm run check:full`: 21/21). El depósito global no existe; todo objeto es
> físico y viaja por cintas. Cada historia lleva sus notas de ejecución con
> las desviaciones documentadas — las de más calado: la carreta inicial de la
> familia (04), la huella 1×1 de los corrales (08) y la leña por bocas
> normales + mano (12).
>
> **Desviación de petición del usuario (2026-08-16).** La cosechadora deja de
> soltar el trigo en una pila: guarda lo recogido dentro de sí (`CFG.cosechadora`)
> y lo saca sólo por una cinta en su salida. Las pilas del suelo quedan para
> los drops a mano. Afecta a las historias 03 y 04, con sus notas.

## Intención

Hoy todas las máquinas sacan y dejan en un depósito global invisible: no hay
nada que conectar, nada que mirar, nada que atascar. El rework elimina ese
depósito. Los objetos (trigo, harina, pan, huevos, leche, tarta) se vuelven
físicos y viajan por cintas sobre la rejilla de la granja. Cada máquina tiene
un lado de entrada y un lado de salida; si la salida se bloquea, la máquina se
para y se le apaga el humo. Los atascos se diagnostican **mirando la granja**,
no leyendo números. El HUD deja de mostrar stock global: muestra oro y, cuando
existan, el contenido de los graneros.

## Cadena de recursos final

```
trigo → harina (molino) → pan (panadería) ─┐
trigo → huevos (gallinero) ────────────────┼→ tarta (pastelería)
trigo → leche (establo) ───────────────────┘
leña → combustible de las máquinas (fase opcional, recortable)
```

Precios que se conservan: trigo 3, harina 9, pan 24 (`CFG.price`). Los nuevos
(huevo, leche, tarta y piezas de tienda) los propone cada historia como valor
inicial ajustable; la única regla no negociable es que la tarta vale más que la
suma de sus insumos (con contrato en `tests/`).

## Orden de entrega

Cada historia deja el juego jugable y `npm run check` en verde. El orden sigue
la progresión del jugador, pero troceado por entregabilidad:

| # | Historia | Est. total | Depende de |
|---|----------|-----------|------------|
| 01 | Motor de cintas (reglas verificables, sin dibujo) | 5 h | — |
| 02 | La cinta en la tienda (colocar, rotar, ver objetos moverse) | 7 h | 01 |
| 03 | La pila de la cosechadora (acarreo a mano, fricción deliberada) | 6 h | — |
| 04 | La carreta de venta (primera línea completa, momento «wow») | 7 h | 02, 03 |
| 05 | Molino y panadería con entrada y salida (muere el depósito) | 10 h | 04 |
| 06 | Repartidor y embudo (paralelizar) | 6 h | 05 |
| 07 | El granero (amortiguar atascos) | 6 h | 05 |
| 08 | Gallinero y establo a mano (transformadores vivos) | 10 h | 03 |
| 09 | Gallinero y establo por cinta | 5 h | 05, 08 |
| 10 | La pastelería (multi-entrada, tier alto) | 8 h | 06, 09 |
| 11 | Cuotas en cadena (el Rey pide harina y pan) | 6 h | 05; mejor tras 07 |
| 12 | Leña como combustible — **OPCIONAL, recortable** | 8 h | 05 |

Total estimado sin la opcional: **76 h**. Con la opcional: **84 h**.

## Transición (decisión de entrega, no de producto)

Entre la historia 03 y la 05 el molino y la panadería se retiran temporalmente
de la tienda: la cosechadora ya no alimenta el depósito y no hay cinta que les
llegue todavía. Vuelven en la 05 conectadas por cinta. Las máquinas ya
colocadas de partidas en curso no se migran (no hay guardado persistente que
proteger).

## Definición de hecho común (aplica a todas las historias)

1. `npm run check` en verde; si el cambio se ve o se juega, `npm run check:full`
   y revisión de `artifacts/smoke.png`.
2. Lo nuevo va en módulos nuevos; `src/game.js` no crece; techo de 260 líneas
   por módulo (`tests/structure.test.mjs` vigila ambos).
3. Three clavado en r128 (`tests/three-api.test.mjs`); animales y plantas son
   sprites 2D; presupuesto de 14 luces puntuales; texturas repetidas con
   mipmaps + `NearestMipmapNearestFilter`.
4. Todo lo que coloca cosas en el mundo usa `makeRng(semilla)`, nunca
   `Math.random` (`tests/determinism.test.mjs`).
5. Cada regla nueva de juego lleva su contrato en `tests/` en la misma
   historia; ids nuevos del HUD entran en `tests/dom-contract.test.mjs`.
6. Textos de cara al jugador en español llano. Vocabulario aprobado: cinta,
   repartidor, embudo, granero, carreta, gallinero, establo, pastelería, tarta,
   leña. Prohibidas las palabras raras.
7. Los números que cambian la partida van a `src/config.js`; los visuales a
   `src/style/settings.js`; los colores a `src/style/palette.js`.
8. La tabla de estimación de la historia está rellena en `Est. hours` antes de
   empezar, y `Started/Finished/Actual` se rellenan al ejecutar.

## Estimación de la épica

| Milestone | Est. hours | Started | Finished | Actual hours | Notes |
|---|---|---|---|---|---|
| Historias 01–07 (logística núcleo) | 47 | 2026-08-15 23:12 | 2026-08-16 02:05 | 3.2 | incluye una pausa por sesión concurrente en el árbol |
| Historias 08–10 (animales y tier alto) | 23 | 2026-08-16 02:08 | 2026-08-16 03:20 | 1.2 | |
| Historia 11 (cuotas en cadena) | 6 | 2026-08-16 03:22 | 2026-08-16 03:42 | 0.45 | |
| Historia 12 (leña, opcional) | 8 | 2026-08-16 03:50 | 2026-08-16 04:20 | 0.8 | se implementó; sigue siendo recortable |
| **Total** | **84** | 2026-08-15 23:12 | 2026-08-16 04:20 | 5.65 | implementado por agente; horas reales = tiempo de pared |
