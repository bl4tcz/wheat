# Historia 03 — La pila de la cosechadora: acarrear a mano es la fricción que enseña

**Estado:** lista · **Dependencias:** ninguna (independiente de 01–02) · **Épica:** 00

## Narrativa

Como aldeano con mi primera cosechadora, quiero que trabaje sola pero suelte
el trigo en una pila a su lado, para tener que acarrearlo yo con las manos —
y desear con todas mis fuerzas una forma de que viaje solo.

La fricción es deliberada: es el anuncio de la solución (las cintas). Esta
historia además introduce el **acarreo**: el jugador lleva objetos encima, con
un límite, y eso sustituye al depósito global en todo lo manual.

## Criterios de aceptación

1. Recoger trigo a mano (del campo o de una pila) ya no suma a un depósito
   invisible: **llena las manos del jugador**. El HUD muestra cuánto lleva y
   de qué, con un límite inicial de 10 unidades en `CFG` (ajustable).
2. La cosechadora deja de sumar al depósito: cada trigo que recoge aparece en
   una **pila visible** en el cuadro adyacente que le toque (posición fija y
   determinista por máquina). La pila enseña su tamaño a simple vista (más
   trigo dibujado cuanto más hay), con tope visual instanciado en
   `STYLE.limits`.
3. La pila tiene capacidad limitada (valor en `CFG`, inicial 20). Con la pila
   llena, la cosechadora **se para y se le apaga el humo** — el mismo lenguaje
   visual de atasco que usará todo el rework. Al vaciar la pila, arranca sola.
4. El jugador recoge de la pila con el mismo gesto que recoge trigo del campo,
   tantas unidades por clic como le quepan en las manos.
5. Vender sigue siendo posible en el punto de venta actual: el jugador entrega
   allí **lo que lleva encima** y cobra según `CFG.price` (con la mejora de
   carretas aplicando como hasta ahora). Las cuotas del Rey se sirven igual,
   con lo que el jugador entrega en mano.
6. Transición declarada: el molino y la panadería **se retiran de la tienda**
   en esta historia (vuelven en la 05 conectadas por cinta). Sus fichas y
   textos no se borran de `definitions.js`, sólo dejan de ofrecerse. El aviso
   de compra no las menciona.
7. Los textos que hablaban del depósito («todo va al depósito», «agarra el
   trigo del depósito», la historia `firstHarvester`) se reescriben: ahora
   describen la pila y el acarreo, en español llano.
8. Contratos: uno nuevo (`tests/acarreo.test.mjs` o ampliación de los
   existentes) que demuestre — límite de manos respetado, conservación entre
   pila/manos/venta (nada se duplica ni desaparece), y cosechadora parada con
   pila llena / en marcha al liberar hueco. La posición de la pila es
   determinista (`tests/determinism.test.mjs` no se rompe).
9. `npm run check:full` en verde; en `artifacts/smoke.png` se distingue una
   pila junto a la cosechadora.

## Casos límite

- Manos llenas y clic en pila o campo: no recoge, aviso breve («No te cabe
  más»), no se pierde nada.
- Cuadro de pila ocupado (máquina o, más adelante, cinta): la cosechadora
  elige el siguiente adyacente libre de forma determinista; sin ninguno
  libre, se para con humo apagado.
- Quitar la cosechadora con pila a medias: la pila queda en el suelo y se
  puede seguir recogiendo.
- Trigo maduro sin recoger porque todo está lleno: el campo no se pudre ni
  desaparece (se queda maduro, como hasta ahora).

## Fuera de alcance

- Que la pila alimente cintas (la salida hacia cinta llega en la 05 para
  máquinas; la cosechadora empuja a cinta en la 04).
- Cambiar precios o cuotas. Quitar el resto del depósito global (los restos
  internos mueren en la 05).

## Preguntas abiertas

- Ninguna funcional bloqueante. Límite de manos (10) y capacidad de pila (20)
  son valores iniciales ajustables por equilibrio.

## Estimación

| Milestone | Est. hours | Started | Finished | Actual hours | Notes |
|---|---|---|---|---|---|
| Acarreo en manos + HUD + venta en mano | 2 | | | | |
| Pila física de la cosechadora + humo de atasco | 2 | | | | |
| Retirada temporal de molino/panadería + textos | 1 | | | | |
| Contratos y `check:full` | 1 | | | | |
| **Total** | **6** | | | | |
