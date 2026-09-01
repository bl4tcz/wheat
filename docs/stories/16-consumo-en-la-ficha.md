# Historia 16 — La ficha dice cuánto come la máquina

**Estado:** hecha · **Dependencias:** 05 · **Épica:** 00-epica-produccion-fisica

## Narrativa

Como aldeano, cuando apunto a una máquina quiero ver **cuánto come al minuto**
además de cuánto da, para poder comparar líneas y saber si una máquina va a
quedarse con hambre o a atascar lo que le llega — hoy la ficha sólo enseña la
salida y el cálculo hay que hacerlo de cabeza.

## Criterios de aceptación

1. Una función pura `consumo(machine, up)` en `game/produccion.js` devuelve
   el ritmo de entrada a tope de marcha (`{n, unit}`), o null para las piezas
   que no comen (cinta, repartidor, cosechadora, granero, carreta):
   - molino y panadería: su capacidad por tic pasada a minuto (igual que su
     salida — conversión uno a uno);
   - pastelería: tartas/min de **cada** boca;
   - gallinero y establo: su ritmo de reloj en trigo/min.
2. La ficha (`#inspect`) gana una segunda línea, en dorado (el color de las
   bocas de entrada), con la palabra «come» delante: «come 30 trigo/min máx».
   Se oculta entera en las piezas que no comen.
3. Los números de salida y de consumo salen de las mismas tarifas
   (`rates.js`): si una mejora cambia el ritmo, cambian los dos a la vez.
4. Contratos en `tests/consumo.test.mjs`: coherencia salida=entrada en las
   transformadoras uno a uno, ritmo de reloj en los vivos, null en las que no
   comen. `npm run check:full` en verde.

## Estimación

| Milestone | Est. hours | Started | Finished | Actual hours | Notes |
|---|---|---|---|---|---|
| `consumo()` + contratos | 1 | 2026-08-16 15:22 | 2026-08-16 15:50 | 0.15 | en `produccion.js`, con las tarifas de `rates.js`: mejora que mueve la salida mueve el consumo |
| Línea nueva en la ficha (HTML, CSS, hud, aiming) | 1 | 2026-08-16 15:40 | 2026-08-16 15:48 | 0.13 | `#insComeRow` en dorado con la palabra «come»; oculta si no come |
| Verificación y captura | 0.5 | 2026-08-16 16:00 | 2026-08-16 16:13 | 0.2 | el banco lee el DOM: apuntando al molino, «come 150 trigo/min máx» |
| **Total** | **2.5** | 2026-08-16 15:22 | 2026-08-16 16:13 | 0.48 | implementado por agente junto a 15 y 17 |
