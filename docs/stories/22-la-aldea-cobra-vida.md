# Historia 22 — La aldea cobra vida: plaza, caminos de roca y humo de chimeneas

**Estado:** hecha · **Dependencias:** ninguna · **Épica:** 00-epica-produccion-fisica

> **Notas de ejecución (2026-08-16).** El techo de draw calls estaba justo en
> el borde (la escena de partida rondaba 950): para hacer hueco a la plaza, el
> humo y dos casas más, las ventanas `simple` de la aldea pasaron a ser sólo el
> cristal encendido (sin marco) y humean 8 de las 14 chimeneas, la corona que
> enmarca la plaza. El criterio de "mercado alcanzable" se retiró en
> ejecución: la cámara se recorta a `z ≥ -25,5`, así que el mercado —como toda
> la aldea— siempre fue telón de fondo; se sustituye por "mercado intacto para
> la venta" (venta.test) y por la comprobación numérica de que ninguna casa
> tapa los puestos.

## Narrativa

Como jugador, quiero que el pueblo se vea como un pueblo de verdad —con plaza
empedrada, calles de piedra entre las casas y humo saliendo de las chimeneas—
para que la aldea deje de ser una rejilla de casas enmarcando el camino y
cuente su vida de un vistazo desde la granja.

Hoy la aldea es una cuadrícula rígida de 12 casas idénticas a ambos lados del
camino real; el mercado es una media plaza sin empedrado; el único humo es el
de la casa del jugador y el de las máquinas. La aldea sigue siendo decorativa
(no se camina dentro): esto es puro aspecto.

## Criterios de aceptación

1. La aldea deja la rejilla: las casas se disponen alrededor de una **plaza
   empedrada** a la entrada del pueblo y a lo largo de **calles de roca** que
   se desgajan del camino real. El espaciado es irregular y las casas no miran
   todas al camino: algunas flanquean la plaza, otras las calles. Se comprueba
   en la captura nueva `artifacts/smoke-aldea.png`.
2. Los tres puestos del mercado viven en la plaza: trigo y harina flanqueando
   la boca (mirando al centro de la plaza) y tortas al fondo mirando al jugador
   que llega por el camino. Las claves, `n` y el radio de obstáculo (0,9)
   quedan intactos — lo vigila `tests/venta.test.mjs`. El mercado, como toda la
   aldea, sigue siendo telón de fondo: la cámara se recorta a `z ≥ -25,5` y los
   puestos quedan a la vista desde el borde de la plaza sin llegar a tocarlos
   (igual que antes de esta historia).
3. Las chimeneas de la aldea echan humo: cada casa con su columna sobre la
   chimenea, en las coordenadas que ya devuelve `buildCottage`. El humo de la
   casa del jugador y el de las máquinas no cambia. Las bocanadas por chimenea
   de la aldea pueden ser menos que las de las máquinas (las casas están lejos
   y el techo de draw calls manda).
4. Los cuatro puestos callejeros de madera se conservan: reubicados a lo largo
   de las calles de roca y rotados hacia ellas.
5. La aldea sigue saliendo idéntica en cada partida: el trazado usa
   `makeRng(semilla)` (lo vigila `tests/determinism.test.mjs`).
6. `npm run check` en verde y `npm run check:full` en verde; el techo de draw
   calls (`DRAW_CALL_CEILING`) se respeta con el nuevo tamaño de la aldea.

## Casos límite

- **Techo de draw calls:** cada bocanada de humo y cada malla de casa cuentan.
  Si el techo aprieta, se recorta primero el número de bocanadas por chimenea y
  después el número de casas; nunca se toca el resto del mundo.
- **Entrega de los duendes:** la plaza queda abierta al camino real y los
  puestos conservan su radio de obstáculo, así que la ruta de la carreta al
  puesto no se degrada (lo vigila `tests/venta.test.mjs`).
- **Chimeneas que no humean:** un subconjunto de casas puede no echar humo para
  no gastar draw calls; la aldea se sigue leyendo habitada.
- **Casas en pendiente:** la aldea vive en la zona aplanada del terreno
  (`terrainFlatness`); ninguna casa flota ni se hunde.

## Fuera de alcance

- Hacer la aldea caminable (obstáculos para las casas, mover `WALK_LIMIT`,
  revisar colisiones y rutas de duendes).
- Tocar el esqueleto de los puestos del mercado (`STALL`/`TAM`), su vestido ni
  su mercancía.
- Edificios funcionales nuevos (nada comprable en la aldea).

## Decisiones

1. **La aldea sigue siendo decorativa.** Hacerla caminable es un cambio de
   colisiones, límite de paseo y rutas de duendes que no aporta al aspecto.
   Decidido en conversación (2026-08-16).
2. **Plaza central empedrada.** Los tres puestos se agrupan en una plaza de
   piedra a la entrada del pueblo, no repartidos por el camino. Decidido en
   conversación (2026-08-16).
3. **Los puestos callejeros se quedan.** Los cuatro puestos de madera viejos
   se conservan como puestos de calle junto a las calles de roca. Decidido en
   conversación (2026-08-16).

## Estimación

| Milestone | Est. hours | Started | Finished | Actual hours | Notes |
|---|---|---|---|---|---|
| Plaza empedrada + calles de roca (`world/plaza.js`) | 1.5 | 2026-08-16 | 2026-08-16 | 0.8 | plaza 20×12 + dos calles laterales de adoquín |
| Layout orgánico de la aldea: casas, puestos callejeros, humo | 2 | 2026-08-16 | 2026-08-16 | 1.5 | 14 casas en plaza + calles; puestos callejeros a las calles; verificación numérica de solapes |
| Mercado a la plaza (`MERCADO`) | 0.5 | 2026-08-16 | 2026-08-16 | 0.3 | sólo posiciones y rotaciones; el contrato de alcance se retiró (ver notas) |
| `smoke.js` con bocanadas opcionales + cableado | 1 | 2026-08-16 | 2026-08-16 | 0.5 | `add(..., count)`; 8 chimeneas × 3 bocanadas |
| Captura dedicada + `check:full` y revisión de draw calls | 1 | 2026-08-16 | 2026-08-16 | 1.2 | ventanas `simple` → sólo cristal para liberar techo; 939 draw calls (950) |
| **Total** | **6** | 2026-08-16 | 2026-08-16 | **4.3** | |