# Historia 25 — Guardado automático de la partida

**Estado:** Hecha (2026-08-17) · **Dependencias:** 01–17 (el estado que se guarda) · **Épica:** 00-epica-produccion-fisica

## Narrativa

Como aldeano, quiero que la partida se guarde sola mientras juego, para que al
recargar o cerrar la pestaña no pierda mi granja: el oro, las máquinas con lo
que llevan dentro, el campo a medio crecer y la entrega al Rey siguen donde
estaban.

## Criterios de aceptación

1. **Al recargar la página, la partida continúa.** Vuelven: el oro, la
   herramienta del Rey, el tutorial ya visto, los relatos ya contados, la
   entrega vigente con su avance (la barra vuelve pintada, sin reabrir la
   carta), las manos, el campo (estado de cada parcela y punto de
   crecimiento), las máquinas con su interior (guardado de la cosechadora,
   obrador de molino y panadería, cola del granero, comedero y nido de los
   corrales, insumos y horno de la pastelería, muelle de la carreta), las
   cintas (dirección, alternancia del repartidor y objetos encima), las pilas
   del suelo y la posición y mirada del jugador.
2. **El guardado es automático y sin botones.** Se guarda cada
   `CFG.autoguardado` segundos mientras se juega, y además al ocultarse o
   cerrarse la pestaña. El jugador no gestiona nada.
3. **Conservación exacta.** Guardar y volver no duplica ni pierde ninguna
   unidad. Lo que un duende llevaba en vuelo vuelve al muelle de su carreta;
   los duendes arrancan descansando en la aldea.
4. **La foto es JSON puro y con versión.** Sin funciones ni objetos de three
   dentro. Un guardado de otra versión o corrupto se descarta y arranca
   partida nueva, sin romper el arranque.
5. **Si el navegador niega `localStorage`** (modo privado, cuota llena), se
   juega igual, sólo que sin guardar. Es la única excepción nueva de
   `try/catch`, anotada en `AGENTS.md` §7.1.
6. Contratos en `tests/guardado.test.mjs`: ida y vuelta determinista
   (foto → restaurar → foto idéntica), conservación de unidades, carga del
   duende plegada al muelle sin mutar el estado vivo, descarte por versión y
   foto JSON-pura.
7. La prueba de humo recarga la página con partida guardada y afirma que el
   oro y las máquinas siguen; `npm run check:full` en verde.

## Casos límite

- La carreta inicial de la familia no se duplica al restaurar: la partida
  guardada ya la trae.
- El acomodo automático de cintas al recolocarlas no pisa lo guardado: la
  dirección y la alternancia guardadas mandan, y el dibujo se rehace con
  ellas.
- Guardar entre una entrega cumplida y la carta siguiente: al volver a jugar,
  la siguiente carta llega sola; tras la última entrega no renace ninguna.
- Un objeto esperando en una boca (historia 24, en curso): si la boca no
  renace al restaurar, el objeto pasa a las manos y, con ellas llenas, a una
  pila — nunca se pierde en silencio.
- Guardar mientras se coloca una pieza: el fantasma no es máquina y no entra
  en la foto.

## Fuera de alcance

- Varios huecos de guardado, exportar o importar partidas.
- Borrar la partida desde la interfaz (queda el atajo del arnés para las
  pruebas).
- Guardar la posición de los duendes a mitad de camino: su carga se pliega al
  muelle y ellos vuelven a la aldea.
- Guardar humo, luces o animaciones: se rehacen solas al colocar.

## Preguntas abiertas

Ninguna: el comportamiento queda fijado por la narrativa y los criterios.

## Estimación

| Milestone | Est. hours | Started | Finished | Actual hours | Notes |
|---|---|---|---|---|---|
| Hacer sitio bajo el techo de 300: `vaciar` y `rate` salen de `machines.js`; el debug del arnés sale de `game.js` | 1 | 2026-08-17 00:30 | 2026-08-17 00:40 | 0.2 | prerequisito: `machines.js` estaba en 330 (contrato en rojo) y `game.js` en 298; quedan en 270 y 266 |
| Foto y restauración puras (`game/guardado.js`) + contratos | 2.5 | 2026-08-17 00:40 | 2026-08-17 00:47 | 0.3 | 7 contratos en `tests/guardado.test.mjs` |
| Autoguardado (`localstorage`, reloj, pestaña oculta) y carga al arrancar | 1.5 | 2026-08-17 00:40 | 2026-08-17 00:47 | 0.2 | `game/autoguardado.js` + cableado en `game.js`; la guardia de `beginPlay` pasa de `quotaIdx<0` a `!quota` para reanudar la cadena de cartas |
| Paso de recarga en la prueba de humo + `check:full` | 1 | 2026-08-17 00:47 | 2026-08-17 00:55 | 0.2 | 24/24: 174 de oro y 33 máquinas tras recargar, sin errores de JS |
| Docs: `AGENTS.md` §7.1 e índice de historias | 0.5 | 2026-08-17 00:47 | 2026-08-17 00:55 | 0.1 | |
| **Total** | **6.5** | 2026-08-17 00:30 | 2026-08-17 00:55 | **1.0** | ejecutado por agente en una sesión; la estimación era para ritmo humano |
