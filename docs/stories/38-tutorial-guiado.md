# Historia 38 — Tutorial guiado hasta la primera automatización

**Estado:** Hecha · **Dependencias:** 01 (motor de cintas), 04 (carreta de venta), 06 (repartidor), 26 (la granja no se para en pausa) · **Épica:** 00-epica-produccion-fisica

## Narrativa

Como jugador nuevo, quiero que el juego me **lleve de la mano paso a paso**
desde el primer clic —sembrar, recoger, vender, comprar la primera máquina y
conectar una cinta— **hasta que monte mi primera automatización**, para
entender las mecánicas del juego jugando y no leyendo, sin que el Rey me meta
prisa antes de tiempo.

El tutorial de antes eran cuatro carteles que enmarcaban el HUD y se cerraban;
después el jugador quedaba solo, con una cuota del Rey y sin saber que el
objetivo era automatizar. Ahora una **guía reactiva** acompaña cada gesto real
y sólo termina cuando el trigo llega solo a la carreta.

## Decisiones (2026-08-23)

- **Meta del tutorial:** el bucle completo sin manos —cosechadora → cinta →
  carreta → duendes → oro—. Para que sea alcanzable con lo que se gana a mano,
  la **carreta inicial se acerca al centro arado** (antes caía a ~8-10 cintas,
  80-100 de oro, con tierra «dura» de por medio que no se puede arar sin la
  herramienta del Rey).
- **Cintas libres desde el inicio:** la **Cinta** y el **Repartidor** aparecen
  en el taller desde la primera partida (antes la cinta se desbloqueaba con la
  primera cosechadora y el repartidor con el primer molino). El **Granero**
  sigue apareciendo con el molino: no hace falta para la primera línea.
- **La carta del Rey llega tras la primera automatización**, no tras la intro:
  el onboarding enseña sin presión y, en cuanto el jugador automatiza, empieza
  el juego «de verdad».

## Criterios de aceptación

1. **La Cinta y el Repartidor están desbloqueados desde el principio**: con la
   partida recién empezada (sin ninguna máquina comprada) ambos aparecen en el
   taller. El Granero sigue requiriendo un molino. La lógica de desbloqueo vive
   en una función pura `unlocked(type, count)` en `src/game/desbloqueo.js`, y un
   contrato en `tests/desbloqueo.test.mjs` fija: cinta y repartidor libres con
   `count()===0`; granero, gallinero, etc. siguen sus dependencias previas.
2. **Al empezar por primera vez sale una bienvenida** (modal `#welcome`, fuera
   de `#hud`, que pausa como cualquier otra ventana) con el objetivo del
   onboarding y dos botones: **«Empezar»** (`#wcGo`) arranca la guía, y
   **«Saltar guía»** (`#wcSkip`) se la salta. Sus ids y clases existen en
   `index.html`/`hud.css` (lo vigila `tests/dom-contract.test.mjs`).
3. **La guía es una tira reactiva** (`#coach`, fuera de `#hud`, sin capturar el
   ratón: informa, no bloquea) que muestra el paso actual, su texto y el
   contador «N / M». **Avanza sola** cuando el jugador cumple el gesto del paso,
   en este orden hasta la primera automatización:
   1. **Sembrar** — hay al menos un cuadro creciendo o maduro.
   2. **Recoger** — el jugador lleva trigo encima.
   3. **Vender y juntar oro** — el oro llega a lo que cuestan cosechadora + una
      cinta (`CFG.mach.harvester + CFG.mach.cinta`).
   4. **Comprar la cosechadora** — hay al menos una cosechadora puesta.
   5. **Conectar la cinta a la carreta** — el trigo llega solo a la carreta.
4. **La guía se autoajusta**: si el jugador ya cumplió un paso antes de que le
   toque el turno (p. ej. abrió el taller y compró antes), la guía salta los
   pasos ya cumplidos y muestra el siguiente pendiente; nunca retrocede. La
   secuencia pura se comprueba en `tests/coach.test.mjs`: dados estados
   sintéticos, el índice sólo avanza y termina exactamente en el último paso.
5. **Al cumplir el último paso** (el trigo llega solo a la carreta) la guía se
   cierra, se cuenta el relato de la primera línea (`STORIES.primeraLinea`, ya
   existente) y **sólo entonces llega la primera carta del Rey**. «Saltar guía»
   produce el mismo final: cierra el onboarding y deja que llegue la carta.
6. **La carreta inicial cae junto al centro arado** (`CARRETA_INICIAL` en
   `config.js`), anclada a `MID` como manda la 36, de modo que la primera línea
   se monta con una o dos cintas. `tests/geometria-mundo.test.mjs` fija su nueva
   posición relativa a `MID`.
7. Sólo hay una ventana bloqueante a la vez: la bienvenida cuenta como tal
   mientras está abierta (regla de `src/ui/panels.js`), y la guía reactiva, al
   no capturar el ratón ni pausar, nunca pisa a un modal.
8. `npm run check` en verde; `check:full` para verlo en un navegador real
   (empezar, ver la bienvenida, saltar/seguir la guía y comprobar que el juego
   se deja jugar y llega la carta del Rey).

## Casos límite

- **El jugador va por delante de la guía**: compra la cosechadora antes de que
  el paso se lo pida. La guía salta al paso pendiente que corresponda (CA 4).
- **Recargar a mitad de la guía**: el onboarding es de una sola pasada (como el
  tutorial de antes). Tras recargar no se repite la guía; si aún no había cuota
  activa, la carta del Rey llega al volver a entrar.
- **Pausar durante la guía** (Esc → pantalla de pausa): la tira sigue visible y
  la partida sigue trabajando de fondo (historia 26); al volver, la guía retoma
  el paso donde estaba. La carta del Rey no se adelanta por pausar.
- **Sin poder arar al empezar**: se arranca con 0 de oro y arar cuesta; el
  centro 3×3 nace arado, así que la guía empieza por sembrar ahí y no exige oro
  que el jugador no tiene.

## Fuera de alcance

- Rehacer el sistema de cintas o el trazado en cadena: la guía sólo acompaña lo
  que ya existe.
- Desbloquear el resto de máquinas desde el inicio: sólo cinta y repartidor.
- Una guía que se pueda reabrir o repetir desde un menú: es de una sola pasada,
  como el tutorial anterior.

## Preguntas abiertas

- (ninguna)

## Estimación

| Milestone | Est. hours | Started | Finished | Actual hours | Notes |
|---|---|---|---|---|---|
| Desbloqueo puro (`desbloqueo.js`) + cinta/repartidor libres + su test | 1 | 2026-08-23 | 2026-08-23 | 1 | también quitó la cadena inline de `panels.buildShop`; bakery se hizo explícito y el contrato de `definitions` pasó a mirar `desbloqueo.js` |
| Carreta inicial junto al centro + `geometria-mundo` | 0.5 | 2026-08-23 | 2026-08-23 | 0.5 | `{i:MID,j:MID+2}`: una sola cinta monta la línea |
| Guía reactiva: `coach.js` + `#coach`/`#welcome` (HTML/CSS) + textos | 2.5 | 2026-08-23 | 2026-08-23 | 2 | reemplazó `tutorial.js`; pasos en `tutorial-steps.js` |
| Cableado en `game.js`/`panels.js` + carta del Rey tras automatizar | 1.5 | 2026-08-23 | 2026-08-23 | 1.5 | `game.js` quedó en 297/300; onboarding gobernado por un flag |
| Tests (`coach`, `dom-contract`) + smoke reescrito + `check:full` | 1.5 | 2026-08-23 | 2026-08-23 | 1.5 | 226 contratos + 25/25 humo en verde |
| **Total** | **7** | | | **6.5** | |
