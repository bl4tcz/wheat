# Historia 21 — Los puestos del mercado se quedan sin cartel

**Estado:** hecha · **Dependencias:** ninguna · **Épica:** 00-epica-produccion-fisica

## Narrativa

Como jugador, quiero que los puestos de la plaza no tengan el cartel colgado
del frontón, para que el mercado se vea como un puesto de feria de verdad y no
como tres rótulos con el producto pintado.

El vestido temático de cada puesto (toldo listado, faldón en el acento y
mercancía sobre el mostrador) ya dice qué vende cada uno con un vistazo. El
letrero enmarcado que cuelga de la boca con el arte del producto (espiga, saco,
tarta) sobra: se quita entero, marco y tabla.

## Criterios de aceptación

1. Ninguno de los tres puestos (trigo, harina, tortas) lleva el letrero: no hay
   marco de madera ni tabla con el arte del producto colgando del frontón.
2. La identificación por vistazo se mantiene sin el cartel: cada puesto sigue
   con su toldo listado de color, su faldón en el acento y su mercancía sobre el
   mostrador; las colorways y acentos siguen siendo distintos por parejas (lo
   vigila `tests/mercado-tema.test.mjs`, que no cambia).
3. El esqueleto del puesto y su obstáculo no cambian: mismo radio 0.9, mismas
   medidas de `STALL`/`TAM`, misma plaza (lo vigila `tests/venta.test.mjs`).
4. No quedan imports muertos ni variables sin usar: `npm run lint` en verde.
5. `npm run build` en verde. El rojo conocido de `npm test` (huérfanos de la
   historia 18 y el fallo del animador de la 19) no pertenece a esta historia y
   se ignora.

## Casos límite

- El letrero era la única pieza brillante de noche (material básico + bloom);
   sin él, la distinción nocturna cae en el toldo (emisivo 5%) y el faldón
   (12%). Si la captura nocturna deja la plaza confusa, se sube el emisivo del
   toldo como historia aparte.
- Quitar el letrero no mueve nada más: la orientación de las bocas, las huellas
   y la posición de los tres puestos quedan exactamente como están.

## Fuera de alcance

- Tocar los puestos decorativos de `world/village.js`.
- Cambiar colores de toldos o faldones ni la mercancía del mostrador.

## Estimación

| Milestone | Est. hours | Started | Finished | Actual hours | Notes |
|---|---|---|---|---|---|
| Quitar `LETRERO` y `letrero()` de `mercado-tema.js` y sus imports | 0.3 | 2026-08-16 | 2026-08-16 | 0.2 | se quitan `spriteTexture` y los tres canvas de `cinta-art` |
| Verificación lint + build + tests de mercado/venta | 0.3 | 2026-08-16 | 2026-08-16 | 0.2 | lint y build en verde, 14 tests verdes, smoke 23/23 |
| **Total** | **0.6** | 2026-08-16 | 2026-08-16 | 0.4 | |