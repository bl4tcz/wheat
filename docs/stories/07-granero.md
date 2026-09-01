# Historia 07 — El granero: amortiguar los atascos

**Estado:** hecha · **Dependencias:** 05 · **Épica:** 00-epica-produccion-fisica

> **Notas de ejecución (2026-08-16).** Un cuadro (no 2×1). El gesto manual
> quedó: con algo encima, el clic lo guarda todo; con las manos vacías, saca
> hasta llenarlas. El chip del HUD sólo aparece cuando existe algún granero.
> La historia forzó la primera partición de `machines.js` (nació
> `game/produccion.js` con el tic de transformadoras, graneros y carretas —
> puro y contratado).

## Narrativa

Como aldeano, quiero un granero donde la línea deje lo que sobra y del que
saque cuando falta, para que un parón corto no pare toda la cadena — y para
ver de un vistazo cuánto tengo guardado.

## Criterios de aceptación

1. El taller ofrece el **granero** (ficha en español llano, precio inicial 60
   en `CFG`, ajustable). Ocupa un cuadro (o 2×1 si el arte lo pide; decisión
   del implementador dentro del estilo), con entrada y salida elegidas al
   rotar, como las máquinas.
2. Comportamiento: guarda lo que llega por su entrada hasta su **capacidad
   limitada** (inicial 50 unidades en `CFG`, ajustable) y empuja a la cinta
   de su salida siempre que haya cinta con hueco y algo que sacar. Guarda
   mezclado (cualquier tipo de objeto) y saca en orden de llegada.
3. Lleno se ve sin abrir nada: el granero enseña su nivel de llenado en el
   propio edificio (por tramos, estilo pixel art) y, lleno del todo, la cinta
   de entrada se atasca de forma visible como ante cualquier pieza bloqueada.
4. El HUD incorpora el **contenido de graneros**: total guardado por tipo,
   sumando todos los graneros de la granja — la parte que faltaba del HUD
   final prometido por el rework (oro + manos + graneros).
   `tests/dom-contract.test.mjs` recoge los ids nuevos.
5. Apuntar a un granero enseña su ficha con lo que contiene, por tipo, y su
   capacidad.
6. Quitar un granero con contenido: el contenido pasa a pila en su cuadro
   (misma regla de conservación de todo el rework); reembolso estándar.
7. Contratos: capacidad respetada (rechaza al llegar al tope), orden de
   salida, conservación entrada→almacén→salida, y HUD alimentado por la suma
   real de graneros.
8. `npm run check:full` en verde; la captura enseña un granero intercalado en
   una línea con el nivel de llenado visible.

## Casos límite

- Granero vacío con salida libre: no inventa objetos; la cinta de salida
  simplemente va vacía.
- Varios graneros en serie: legal; cada uno amortigua su tramo.
- El jugador echa o recoge en mano del granero: permitido, con los mismos
  gestos que con las cintas (echar si hay hueco, recoger si hay algo), porque
  el granero también amortigua el juego manual temprano.
- Tipos mezclados y salida hacia una máquina que no procesa el primero de la
  cola: el objeto sale igual a la cinta y se atasca ante la máquina — el
  granero no filtra (coherente con la historia 06: sin filtros en el diseño).

## Fuera de alcance

- Filtros o prioridades por tipo. Graneros conectados entre sí con trato
  especial. Rebalanceo de capacidad (valor inicial ajustable).

## Preguntas abiertas

Ninguna.

## Estimación

| Milestone | Est. hours | Started | Finished | Actual hours | Notes |
|---|---|---|---|---|---|
| Granero en el motor (guardar/sacar/capacidad) + contratos | 2 | 2026-08-16 01:46 | 2026-08-16 01:55 | 0.15 | cola FIFO en `produccion.js`; `tests/granero.test.mjs` (5 contratos) |
| Edificio con nivel de llenado visible | 2 | 2026-08-16 01:50 | 2026-08-16 01:57 | 0.1 | 4 tramos emisivos que se encienden de abajo arriba |
| HUD de graneros + ficha al apuntar + contratos de DOM | 1.5 | 2026-08-16 01:55 | 2026-08-16 02:00 | 0.1 | chip `#chGranero` (sólo con graneros); ficha con contenido por clase |
| `check:full` y captura | 0.5 | 2026-08-16 02:00 | 2026-08-16 02:08 | 0.15 | 20/20; granero intercalado en la línea de referencia del humo |
| **Total** | **6** | 2026-08-16 01:46 | 2026-08-16 02:08 | 0.5 | implementado por agente; horas reales = tiempo de pared |
