# Historia 23 — Tierra sin arar con el clic derecho

**Estado:** Hecha · **Dependencias:** ninguna · **Épica:** 00-epica-produccion-fisica

## Narrativa

Como aldeano, quiero devolver con el clic derecho un cuadro arado a tierra sin
arar, para poder deshacer un arado que ya no me sirve (reubicar el campo, dejar
de pagar cuotas sobre esa zona, o simplemente volver a empezar una parcela) sin
tener que sembrarlo ni construir encima.

## Criterios de aceptación

1. Con el clic derecho sobre un cuadro **arado** (`'tilled'`), la parcela
   vuelve a **tierra sin arar** (`'untreated'`): el material y el color vuelven
   a los de su dureza original, y no queda trigo ni surco.
2. Es una acción inmediata, **gratis** (no cuesta oro ni devuelve nada) y de
   **un solo cuadro por clic**: no barre 3×3 como sembrar o recoger.
3. El HUD lo anuncia: apuntando a tierra arada, el texto de acción menciona el
   clic derecho además de «sembrar trigo»; la herramienta de la mano y el pill
   siguen mostrando la acción principal (sembrar), como ya hace el trigo maduro
   con «recoger · clic derecho: arrancar».
4. Contratos: un cuadro `'tilled'` vuelve a `'untreated'`; un cuadro con pila
   de trigo encima **no** se des-ara (se perdería trigo en silencio); los
   estados `'growing'`, `'ripe'` y `'untreated'` se comportan igual que antes
   (arrancar la mata y nada respectivamente). `tests/acarreo.test.mjs`.
5. `npm run check:full` en verde; la captura se ve igual (la tierra sin arar
   ya existía como material de dureza).

## Casos límite

- Clic derecho sobre tierra sin arar: nada (seguía sin pasar nada).
- Clic derecho sobre tierra arada con **pila de trigo** encima: no se des-ara;
  el gesto no toca la pila.
- Clic derecho sobre trigo verde o maduro: sigue arrancando la mata (a
  `'tilled'`), sin cambios.
- Bajo una máquina no se des-ara: el clic derecho sobre una máquina ya va por
  otro camino (desarmar), que tiene prioridad.
- Una parcela des-arada bajo el área de una cosechadora queda inactiva para
  ella (sólo resiembra `'tilled'`): decisión del jugador.

## Fuera de alcance

- Coste o reembolso del arado (gratis, decidido en conversación 2026-08-16).
- Barrido 3×3, partículas nuevas (se reutilizan las de arar) ni cambios de
  sonido.

## Decisiones

1. El des-arado es **gratis**: es una acción de deshacer, no una transacción de
   la economía. Decidido en conversación (2026-08-16).
2. Se cuelga del gesto existente `arrancar` (clic derecho sobre parcela) con
   una rama nueva para `'tilled'`: así `game.js` no cambia y el clic derecho
   sobre parcela sigue teniendo un único punto de entrada.

## Estimación

| Milestone | Est. hours | Started | Finished | Actual hours | Notes |
|---|---|---|---|---|---|
| Rama `'tilled'` en `arrancar` (trabajo.js) | 0.5 | 2026-08-16 | 2026-08-16 | 0.05 | |
| Texto del HUD en `promptFor` (aiming.js) | 0.25 | 2026-08-16 | 2026-08-16 | 0.02 | |
| Contratos en `tests/acarreo.test.mjs` | 0.75 | 2026-08-16 | 2026-08-16 | 0.1 | 2 nuevos + 1 reescrito |
| `check:full` y captura | 0.5 | 2026-08-16 | 2026-08-16 | 0.15 | 185/185 + humo 23/23 |
| **Total** | **2** | 2026-08-16 | 2026-08-16 | 0.32 | implementado por agente; horas reales = tiempo de pared |