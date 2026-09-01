# Historia 35 — Los items viajan fluidos por la cinta, sin saltos ni parpadeos

**Estado:** hecha · **Dependencias:** 01 (motor de cintas), 13 (cintas que se funden), 24 (bocas que reciben) · **Épica:** 00-epica-produccion-fisica

> **Notas de ejecución (2026-08-22).** El suavizado exponencial (`k=min(1,dt·7)`,
> brinco-y-parón) se sustituyó por un deslizamiento lineal sincronizado con el
> tic en `world/cinta-seguimiento.js` (puro, sin `three`): cada objeto cruza el
> cuadro entero en `CFG.tick` s, reinicia tramo desde su posición al cambiar de
> cuadro y se clava en el centro al llegar (atascos quietos, sin temblor). El
> motor gana `conItems()` (toda celda con objeto, ordenada), y `cinta-objetos.js`
> lo recorre en vez de la lista de máquinas: los objetos se ven también en las
> **bocas**, sin parpadeo al entrar en una máquina. `machines.js` llama
> `cintaField.update(dt)` sin argumentos. Contratos en
> `tests/cinta-seguimiento.test.mjs` (velocidad constante, nacido centrado,
> atasco quieto, sin salto al re-apuntar, identidad, tic 0, bocas visibles).
> `npm run check` 217/217; humo 25/25. Verificado en Chrome real: seis trigos
> deslizan de la alimentación a la carreta y se cobran (oro 2495→2975), captura
> en `artifacts/belt-a.png` / `belt-b.png`.

## Narrativa

Como aldeano que mira su granja trabajar, quiero ver los productos deslizarse
por las cintas a ritmo constante y continuo —del principio de la línea hasta la
boca de la máquina— para que la línea se lea como una cinta transportadora de
verdad y no como objetos que dan un brinco y se quedan quietos.

El motor de cintas es y sigue siendo discreto (un cuadro por tic, `CFG.tick`
segundos): esta historia **no toca la simulación ni el equilibrio**, sólo la
capa que la dibuja. Es un rework del render de los objetos sobre cinta.

## Problemas que resuelve (estado actual)

1. **Salto y parón.** `cinta-objetos.js` interpola con un suavizado exponencial
   (`k = min(1, dt·7)`): el objeto salta ~el 90 % del camino en ~0,14 s y luego
   se queda quieto el resto del tic (~1 s). Se ve como un brinco por cuadro, no
   como un viaje.
2. **Parpadeo en las bocas.** Sólo se dibujan los objetos que están sobre piezas
   de cinta (`cinta`, `repartidor`); un objeto que entra en la boca de una
   máquina (molino, panadería, corral, pastelería, mesa, carreta, granero)
   desaparece del dibujo hasta que la máquina lo come. Se ve como un parpadeo en
   la entrada de cada máquina.
3. **Ritmo no uniforme.** Al no ir a velocidad constante, dos objetos seguidos
   no guardan la distancia: la fila «respira» en vez de avanzar en bloque.

## Criterios de aceptación

1. Cada objeto se desplaza a **velocidad constante** de un cuadro al siguiente,
   cruzando el cuadro entero en `CFG.tick` segundos (interpolación lineal
   sincronizada con el tic), de modo que la fila avanza en bloque, como una
   cinta transportadora. Nada de suavizado exponencial que frene a mitad.
2. Se dibujan **todos** los objetos que el motor tiene sobre cualquier celda con
   objeto — piezas de cinta, repartidores **y bocas de máquina** — leídos del
   propio motor (`cintas.js`), no de la lista de máquinas. Un objeto no
   desaparece al llegar a la boca: se le ve entrar y sólo se apaga cuando la
   máquina lo come (deja de existir en el motor).
3. En las **curvas** (codos) el objeto sigue el camino de la banda: entra por el
   costado, pasa por el centro del cuadro y sale por delante — que es la
   consecuencia natural de ir de centro a centro en cada paso, sin cortar la
   esquina.
4. Un objeto **atascado** (que no cambia de cuadro entre tics, por línea llena o
   boca ocupada) se queda quieto y centrado en su cuadro, sin temblar ni deslizar
   de más.
5. La conservación y el tope siguen: se dibuja como mucho `STYLE.limits.cintaItems`
   objetos (los más cercanos a la cámara); pasado el tope, los lejanos no se
   dibujan y la simulación no cambia. El identificador de cada objeto (el mismo
   que el motor conserva al moverlo) es la clave del seguimiento.
6. La lógica de interpolación vive en un módulo **puro y contratado**
   (sin `three`, sin DOM): dado el objetivo por cuadro y el `dt`, las posiciones
   avanzan linealmente, reinician tramo al cambiar de cuadro y se clavan en el
   centro al llegar. `tests/cinta-seguimiento.test.mjs`.
7. `npm run check` en verde; `check:full` para ver la línea en un navegador real
   (el objeto viaja de la cosechadora a la carreta sin brincos ni parpadeos).

## Casos límite

- **Objeto recién empujado** (nace en una celda): aparece centrado en su cuadro,
  sin un viaje fantasma desde fuera del tablero.
- **Objeto consumido** en una boca: estaba centrado en la boca y desaparece al
  comerlo la máquina; ni salta ni deja rastro.
- **Repartidor**: el objeto que sale por un costado o por delante arranca su
  deslizamiento hacia el cuadro elegido, no hacia otro.
- **Tope de dibujo superado**: entran y salen objetos del cupo según la cámara
  se mueve, sin que el seguimiento pierda la pista de los que siguen visibles.

## Fuera de alcance

- La velocidad de la simulación (`CFG.tick`) y el equilibrio de la cadena: la
  cinta sigue moviendo un cuadro por tic. Si se quiere más rápida, es otra
  historia de balance.
- El dibujo de la banda y sus flechas (historia 13): las flechas ya fluyen; esta
  historia es sólo el objeto que viaja encima.
- Colas de la carreta y duendes (viven fuera del motor de cintas).

## Preguntas abiertas

- (ninguna)

## Estimación

| Milestone | Est. hours | Started | Finished | Actual hours | Notes |
|---|---|---|---|---|---|
| Módulo puro de seguimiento (velocidad constante, reinicio de tramo) + contrato | 2 | 2026-08-22 | 2026-08-22 | 0.3 | `world/cinta-seguimiento.js` + 7 contratos |
| `cintas.js` expone `conItems()`; `cinta-objetos.js` las dibuja todas (bocas incl.) | 2 | 2026-08-22 | 2026-08-22 | 0.25 | render suelto de la lista de máquinas |
| `check:full` y captura de la línea viajando | 1 | 2026-08-22 | 2026-08-22 | 0.25 | 217/217; humo 25/25; probe Chrome real |
| **Total** | **5** | 2026-08-22 | 2026-08-22 | **0.8** | implementado por agente; horas reales = tiempo de pared |
