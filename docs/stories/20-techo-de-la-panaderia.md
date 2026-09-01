# Historia 20 — El techo de la panadería se asienta sobre los muros

**Estado:** hecha · **Dependencias:** ninguna · **Épica:** 00-epica-produccion-fisica

## Narrativa

Como jugador, quiero que el techo de la panadería descanse sobre los muros del
puesto, para que el edificio no se vea separado en dos piezas flotantes.

El tejado a dos aguas se dibujó como dos losas centradas en `y=2.55` con
inclinación 0.58 rad. Los muros laterales y trasero terminan en `y=1.95` y el
panel del frente en `y=2.04`, pero la cumbrera cae a `y≈2.93` y el alero a
`y≈2.17`: el techo flota entre 0.2 y 0.8 m por encima de los muros, con un
hueco en cuña que se ve sobre todo en 3/4. Además, los muros laterales corren
bajo la cumbrera y son demasiado bajos para alcanzarla: no basta con bajar la
cota, la cuña la cierran los propios muros laterales convertidos en hastial.

## Criterios de aceptación

1. Las dos losas del techo bajan y se redimensionan para que el alero descanse
   sobre el tope de los muros (`y=1.95`): cumbrera en `z=0`, alero en `z≈±1.04`
   con vuelo sobre el frente y la trasera, sin cortar el panel del frente.
2. Cada muro lateral es un hastial: su perfil sube desde el tope de los muros
   hasta la cumbrera siguiendo el plano del techo, de modo que no queda hueco
   entre techo y muros por ningún lado.
3. La chimenea sigue asomando por la cumbrera y la columna de humo
   (`fx-maquina.js`, `smoke: [0.5, 3.3, 0]`) sale por encima de ella, sin tocar
   el techo.
4. La luz de forja y los duendes del interior no cambian de sitio.
5. `npm run check` en verde. La comprobación visual (que el techo ya no flota)
   es la captura de `npm run check:full`; la geometría no se puede automatizar
   con un contrato y se declara en la fila de «nadie» del §8 de AGENTS.md.

## Casos límite

- El alero no debe cortar el panel del frente (tope en `y=2.04`) ni el toldo
  (`y≈1.55`): el vuelo se calcula para que el bajo del techo en `z=0.9` quede
  justo a la altura del panel.
- La cumbrera de las dos losas debe encontrarse en `z=0` sin separación
  visible entre ellas.
- La chimenea y su humo no se recolocan: nada más que las losas y los muros
  laterales cambian de geometría.

## Fuera de alcance

- Cambiar el estilo del tejado (a cuatro aguas, piramidal, etc.).
- Tocar la pastelería: usa el mismo respaldo de `makeBakeryMesh` si llegara a
  compartirlo, pero su techo no es parte de esta historia.
- Mover la columna de humo ni la luz de forja.

## Estimación

| Milestone | Est. hours | Started | Finished | Actual hours | Notes |
|---|---|---|---|---|---|
| Rediseñar losas del techo y muros laterales | 1 | 2026-08-16 | 2026-08-16 | 0.4 | hastial pentagonal que sigue el plano del techo; alero apoyado en 1.95 |
| Verificación `npm run check` y `check:full` | 0.5 | 2026-08-16 | 2026-08-16 | 0.3 | lint y build en verde, smoke 22/22; el único rojo de check es un huérfano ajeno a esta historia (historia 18, pastelería) |
| **Total** | **1.5** | 2026-08-16 | 2026-08-16 | 0.7 | |