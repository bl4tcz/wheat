# Historia 24 — Las bocas de las máquinas reciben de las cintas y el repartidor

**Estado:** En curso · **Dependencias:** 05, 06, 14 · **Épica:** 00-epica-produccion-fisica

## Narrativa

Como aldeano, cuando apunto el repartidor (o una cinta) hacia la boca de una
máquina, quiero que el trigo entre solo, para que la línea alimente el molino
sin tener que rematar cada boca con una cinta pegada: la salida de una
repartidor que mira a un molino es tan válida como una cinta en la boca.

Hoy el motor sólo deja comer a las máquinas de la cinta que está **parada en
su boca** (historia 05): un repartidor que empuja de frente al cuadro de
entrada de un molino no entrega nada — el objeto se queda en el repartidor y
el molino sigue «Sin material», aunque la boca esté justo enfrente. La cinta
muerta se acomoda sola (historia 14), pero el repartidor nunca se acomoda: sus
salidas quedan inútiles si el jugador no las remata con cinta.

## Criterios de aceptación

1. **Cada boca de entrada de una máquina es un cuadro que recibe.** Cuando la
   boca está libre (sin cinta), cualquier pieza de cinta o repartidor que
   empuje hacia ella le entrega el objeto: un repartidor que reparte a dos
   molinos sin cintas intermedias muele los dos.
2. **Vale para todas las máquinas que comen:** transformadoras (molino,
   panadería), granero, corrales (tres bocas), pastelería (tres bocas, cada
   una con su insumo) y la carreta (cuatro lados). La cosechadora no come: no
   tiene bocas.
3. **El repartidor conserva su alternancia.** Con dos molinos en sus dos
   salidas, reparte uno y uno; la boca no roba lo que la alternancia manda a
   la otra.
4. **La cinta muerta se acomoda también hacia una boca libre** (extiende la
   historia 14): una cinta sin continuación que pasa junto a una boca vacía
   gira sola hacia ella y la alimenta.
5. **Colocar y quitar se mantiene sano.** Una cinta puede ponerse sobre una
   boca libre (la sustituye y el objeto que esperaba sigue viajando). Al
   quitar la cinta, la boca vuelve a ser receptora. Al desarmar una máquina,
   lo que esperaba en su boca vuelve al jugador como lo que retenía.
6. **Conservación exacta:** lo que empuja una pieza hacia una boca no se
   duplica ni desaparece; entra a la máquina (o espera su turno) y sólo se
   transforma cuando la máquina trabaja.
7. Contratos: `tests/bocas.test.mjs` (o contrato hermano) demuestra el
   reparto directo a dos molinos, la alternancia intacta, la entrega a cada
   tipo de máquina, el giro del acomodo hacia boca, la sustitución cinta↔boca
   sin pérdidas y la conservación del caso repartidor→molino.
8. `npm run check:full` en verde; la captura enseña un repartidor vertiendo
   a dos molinos sin cintas entre medio.

## Casos límite

- Boca con cinta puesta: la cinta manda (no hay boca); el motor sigue
  exactamente como antes.
- Repartidor con una salida a boca y otra a cinta: alterna entre ambas; la
  boca cuenta como salida libre.
- Dos máquinas con la misma boca (adyacentes en diagonal): gana la primera en
  el orden de la lista; la boca no se comparte.
- Boca con objeto esperando cuando se coloca una cinta encima: el objeto
  continúa sobre la cinta, no se pierde.
- Desarmar una máquina con material esperando en su boca: el material vuelve
  al jugador (o cae en pila), como lo que retenía dentro.

## Fuera de alcance

- Que las salidas de las máquinas entren a otras máquinas sin cinta (el
  empuje de salida sigue necesitando una cinta o boca en el cuadro de salida).
- Prioridades o filtros por tipo de objeto en las bocas (no existen en el
  diseño aprobado).

## Preguntas abiertas

Ninguna: el comportamiento queda fijado por la narrativa y los criterios.

## Estimación

| Milestone | Est. hours | Started | Finished | Actual hours | Notes |
|---|---|---|---|---|---|
| Celdas boca en el motor de cintas (recibir, retener, no moverse) | 1.5 | 2026-08-16 | | | `cintas.js`: `addBoca`/`removeBoca`/`bocas`; `destinosDe` sin salida |
| Bocas declaradas por máquina + sincronizar al poner/quitar | 2 | 2026-08-16 | | | `machines.js`: `bocasDe`, `sincronizarBocas`, `place`/`remove`/`canPlace`/`vaciar` |
| Carreta come de bocas + acomodo hacia boca | 1 | 2026-08-16 | | | `produccion.js` y `acomodar.js` |
| Dibujo: objetos sobre bocas y captura | 0.5 | 2026-08-16 | | | `cinta-objetos.js` |
| Contratos nuevos + `check:full` | 1.5 | 2026-08-16 | | | |
| **Total** | **6.5** | 2026-08-16 | | | |