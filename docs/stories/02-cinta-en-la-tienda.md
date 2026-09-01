# Historia 02 — La cinta en la tienda: colocarla, rotarla y ver moverse el trigo

**Estado:** hecha · **Dependencias:** 01 · **Épica:** 00-epica-produccion-fisica

> **Notas de ejecución (2026-08-16).** Se implementó después de la 03 (las
> manos que esta historia usa para echar nacen allí). Las cintas son registros
> de máquina (`type:'cinta'`) para heredar gratis colocación, apuntado,
> desarme con reembolso y compra repetida con la rueda; no estorban al andar
> (sin radio de colisión) y el clic izquierdo sobre ellas echa o recoge
> (`game/trabajo.js`, extraído de `game.js` para respetar el techo de 300).

## Narrativa

Como aldeano, quiero comprar cintas en el taller, colocarlas en la granja con
la orientación que elija y ver los objetos viajar por ellas, para poder
construir caminos por los que el trigo se mueva solo.

En esta historia la cinta aún no tiene fuente automática: el jugador puede
echar a mano lo que lleve encima sobre una cinta y recogerlo de cualquier
cuadro. Suficiente para tocarla, entenderla y encariñarse; las máquinas se
conectan en historias posteriores.

## Criterios de aceptación

1. El taller ofrece la **cinta** con ficha en español llano (qué hace y dónde
   va, como las demás fichas de `machDef`) y precio inicial 10 de oro en
   `CFG` (ajustable). Se compra igual que una máquina.
2. Al colocarla se elige la orientación **antes de soltarla** (rotar con una
   tecla o clic secundario, la vista previa enseña hacia dónde empuja) y hay
   4 orientaciones posibles. La vista previa deja claro el sentido sin leer
   texto (una flecha o el propio dibujo de la cinta).
3. La cinta ocupa exactamente un cuadro de la rejilla de la granja y se puede
   quitar con el mismo gesto que una máquina, con el mismo reembolso
   (`CFG.refund`). Si tenía un objeto encima, el objeto pasa a las manos del
   jugador (y si no le caben, cae en pila sobre ese cuadro; ver historia 03).
4. Los objetos sobre la cinta se ven moverse a ritmo fijo, en el sentido de la
   flecha, y se detienen visiblemente cuando el frente está bloqueado. El
   movimiento en pantalla refleja el estado del motor de la historia 01: nada
   se dibuja donde el motor no dice que hay algo.
5. El jugador puede, apuntando a una cinta a su alcance: **echar** una unidad
   de lo que lleva (clic, mismo gesto que sembrar) si el cuadro está libre, y
   **recoger** el objeto de un cuadro (mismo gesto que recoger trigo).
6. El dibujo vive en un módulo nuevo de `src/world/` (por ejemplo
   `src/world/cinta-mesh.js` + `src/world/objetos-cinta.js`): la lógica queda
   en `src/game/cintas.js` sin importar `three`.
7. Los objetos visibles usan **instancing** con un tope de unidades definido
   en `src/style/settings.js` (`STYLE.limits.*`); pasado el tope, los cuadros
   más lejanos a la cámara dejan de dibujarse pero la simulación no cambia.
   `tests/settings-contract.test.mjs` recoge el número nuevo.
8. Contratos: `tests/dom-contract.test.mjs` cubre los ids nuevos si el HUD
   cambia; un contrato nuevo o ampliado verifica que el catálogo de la tienda
   incluye la cinta con precio en `CFG` y ficha sin palabras prohibidas.
9. `npm run check:full` en verde y `artifacts/smoke.png` revisada: la cinta
   colocada se ve con el estilo del juego (pixel art, nocturno).

## Casos límite

- Colocar cinta sobre un cuadro con máquina o con otra cinta: rechazado, con
  el mismo aviso visual que ya usa la colocación de máquinas.
- Echar un objeto a un cuadro ocupado: rechazado sin perder el objeto de las
  manos.
- Quitar una cinta en mitad de una fila llena: los objetos que quedan detrás
  se paran contra el hueco (el motor ya lo garantiza; aquí se ve).
- Objeto llegando al final de una cinta sin continuación: se queda quieto en
  el último cuadro, visible.

## Fuera de alcance

- Conexión con máquinas, carreta, repartidor, embudo, granero.
- Reemplazar `src/world/belt.js` (cae en la historia 05).
- Tutorial de cintas (cae en la 04, cuando exista la primera línea completa).

## Preguntas abiertas

- Ninguna funcional. El precio (10) y el tope de instancias son valores
  iniciales ajustables por equilibrio, no decisiones de esta historia.

## Estimación

| Milestone | Est. hours | Started | Finished | Actual hours | Notes |
|---|---|---|---|---|---|
| Colocación con rotación y vista previa | 2 | 2026-08-15 23:57 | 2026-08-16 00:04 | 0.1 | rueda→dirección en `machines.js`; cobertura enseña el cuadro destino |
| Dibujo de cinta y objetos instanciados (`src/world/`) | 2.5 | 2026-08-16 00:00 | 2026-08-16 00:06 | 0.1 | `world/cinta-mesh.js`: chevrones emisivos + InstancedMesh con tope |
| Echar y recoger a mano sobre la cinta | 1 | 2026-08-16 00:02 | 2026-08-16 00:08 | 0.1 | `trabajo.cinta()`; al desarmar, el objeto vuelve a las manos |
| Ficha de tienda, textos y contratos | 1 | 2026-08-16 00:08 | 2026-08-16 00:12 | 0.1 | contrato de ficha sin palabras raras en `tests/cintas.test.mjs` |
| `check:full` y revisión de la captura | 0.5 | 2026-08-16 00:12 | 2026-08-16 00:25 | 0.2 | 19/19; el humo coloca dos cintas con puntería determinista del arnés |
| **Total** | **7** | 2026-08-15 23:57 | 2026-08-16 00:25 | 0.6 | implementado por agente; horas reales = tiempo de pared |
