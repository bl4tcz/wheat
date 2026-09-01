# Historia 18 — La pastelería se ve como pastelería

**Estado:** En curso · **Dependencias:** 10 · **Épica:** 00-epica-produccion-fisica

> **Notas de ejecución (2026-08-16).** Tras revisar la captura, el techo de la
> pastelería se igualó al de la panadería: mismos tableros a dos aguas
> (2.15×0.22×1.24 a ±0.52, pendiente 0.58) y misma chimenea en (0.5, 2.5, 0). El
> humo se movió a (0.5, 3.3, 0) para seguir saliendo justo encima de ella. El
> primer intento sólo ajustó los tableros y quedó casi invisible; el cambio de
> verdad fue dar a los laterales el hastial pentagonal de la panadería (que
> sube hasta el plano del techo y cierra la cuña) y quitar la cornisa, que era
> lo que hacía flotar el tejado sobre el muro recto.

## Narrativa

Como aldeano que ya coloca una pastelería, quiero que se vea literalmente como
una pastelería —no como una casa genérica con un escaparate pegado— para que
cada máquina de la granja cuente su oficio de un vistazo, igual que la
panadería cuenta el suyo.

La pastelería (historia 10) quedó con la malla por defecto de «casa»: una caja
de piedra, techo piramidal y dos recuadros planos. Es la única máquina
importante sin duendes trabajando dentro.

## Criterios de aceptación

1. La pastelería deja de ser la casa genérica: su malla nueva sigue la línea
   gráfica de la panadería — zócalo de piedra, muros de entramado (fachwerk),
   fachada abierta, tejado a dos aguas, toldo a rayas y mostrador. Se distingue
   de la panadería sin leer nada: rosas, escaparate y tartas.
2. Dentro trabajan **dos duendes pasteleros** con sus animaciones propias
   (ciclo de decorar la tarta y ciclo de andar), que se mueven mientras la
   máquina hornea y se quedan en el cuadro de descanso cuando para — el mismo
   lenguaje que la panadería. Quedan registrados en `mesh.userData.pasteleros`
   (dos entradas), y el arnés `machina` los enseña en `cuadro` igual que a los
   panaderos.
3. La estructura lleva **sus relieves**: piezas de geometría que sobresalen de
   verdad, no calcos planos — marco saliente del escaparate, cartel colgado de
   un soporte, borde festoneado del toldo, cornisa bajo el alero, boca del
   horno con arco. Las tartas del escaparate usan el mismo modelo que viaja por
   las cintas.
4. El humo y la luz de forja salen donde el modelo los anuncia: la columna
   sobre la chimenea y la luz en la boca del horno, dentro del presupuesto de
   4 luces de máquina (la luz la sigue creando `machines.js`).
5. El arte del pastelero tiene contrato: `PASTELERO_FRAMES` con `decorar: 3`,
   `paso: 3` y `descanso: 1`, y un aspect sano de pie — espejo del contrato del
   panadero.
6. `npm run check:full` en verde; la captura nueva encuadra la pastelería
   (`artifacts/smoke-pasteleria.png`) y enseña el escaparate y los duendes.

## Casos límite

- Pastelería sin material: los duendes quedan en el cuadro de descanso, como
  el humo apagado; nunca parece que trabajen con el horno frío.
- Dos pastelerías en la granja: cada una deriva posiciones y fases de su
  semilla, así que no son fotocopias exactas (mismo comportamiento que la
  panadería).
- Presupuesto de luces agotado: la pastelería se queda con su material emisivo
  (la brasa), como cualquier máquina; no añade luces por su cuenta.

## Fuera de alcance

- Cambiar la forma de las bocas ni la rotación: las reglas de la historia 10
  (pan detrás, leche/huevo a los lados, tarta delante) quedan intactas. El
  escaparate mira a la granja como el de la panadería, no hacia la salida.
- Nuevos productos, recetas o precios. Rebalanceo económico.

## Decisiones

1. **Arte nuevo, no reusar al panadero.** Los pasteleros llevan su sprite
   (delantal rosa, gorro con cinta, ciclo de decorar con manga y cereza): la
   pastelería se lee distinta a la panadería de un vistazo. Decidido en
   conversación (2026-08-16).
2. **Fachada pública hacia la granja**, como la panadería: escaparate y
   duendes en el lado +z del modelo, la tarta sale por detrás. Hoy la vitrina
   estaba en el lado de salida; se mueve para que la cámara (que mira desde el
   sur) vea el escaparate casi siempre. Decidido en conversación (2026-08-16).
3. **Captura dedicada** en el humo que encuadra la pastelería: sin ella, el
   rework visual queda sin verificar. Se añade un helper mínimo de cámara al
   arnés de debug. Decidido en conversación (2026-08-16).

## Estimación

| Milestone | Est. hours | Started | Finished | Actual hours | Notes |
|---|---|---|---|---|---|
| Sprite del pastelero (arte + montaje) + contrato | 2 | 2026-08-16 | | | `pastelero-art.js`, `pastelero-sprite.js`, `tests/pastelero-art.test.mjs` |
| Malla de la pastelería + toldo rosa + relieves | 3 | 2026-08-16 | | | `pasteleria-mesh.js`, `pasteleriaAwning` en `material-art.js` |
| Enganches (machine-mesh, machines, fx, arnés, catálogo) | 1 | 2026-08-16 | | | 5 sitios, ninguno avisa |
| Smoke: paso de pasteleros + captura dedicada | 1.5 | 2026-08-16 | | | helper `focusWorld`, `smoke-pasteleria.png` |
| `check:full` y revisión de capturas | 1 | 2026-08-16 | | | |
| **Total** | **8.5** | 2026-08-16 | | | |