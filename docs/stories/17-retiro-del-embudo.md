# Historia 17 — El embudo se retira: las cintas ya juntan solas

**Estado:** hecha · **Dependencias:** 13 · **Épica:** 00-epica-produccion-fisica

## Narrativa

Desde la historia 13, una cinta normal acepta empujes por el costado y las
piezas se funden visualmente: dos líneas se juntan apuntándolas a la misma
cinta, sin pieza especial. El embudo quedó sin razón de existir — lo que
hacía ya lo hace una cinta de 10 de oro — y por decisión del dueño **se
retira del juego**, como se retiró la leña (historia 12).

Lo que se pierde a sabiendas: el embudo alternaba sus dos lados «sin dejar a
ninguno con hambre»; al juntar por costado, si el tráfico es denso la línea
recta tiene prioridad de paso sobre la que empuja de lado (el orden fijo del
motor decide). Se acepta: es el comportamiento de las fábricas de referencia
y se ve venir mirando la cinta.

## Criterios de aceptación

1. El embudo desaparece del taller, de las tablas (`CFG.mach`,
   `MACHINE_RADIUS`, `machDef`, `MACHINE_INFO`, `MACHINE_NAMES`), del motor
   (`PIEZAS_CINTA`, reglas de tick), del dibujo (`makeEmbudoMesh`) y de la
   cadena de desbloqueo. Sin código muerto.
2. El motor pierde sus dos reglas especiales (no se entra empujando a un
   embudo; los embudos comen al final del tic): una cinta acepta empujes de
   frente y de costado, como ya contrató la historia 13.
3. La prueba de humo junta sus dos molinos empujando de costado a una cinta
   normal, y sigue llegando pan a la carreta.
4. Un contrato nuevo demuestra la unión de dos líneas sobre una cinta normal
   con conservación; los contratos del embudo se retiran con él.
5. `npm run check:full` en verde.

## Estimación

| Milestone | Est. hours | Started | Finished | Actual hours | Notes |
|---|---|---|---|---|---|
| Retirar el embudo de tablas, motor, dibujo y taller | 1.5 | 2026-08-16 15:28 | 2026-08-16 15:42 | 0.23 | el tick pierde sus dos reglas especiales; nota de retirada en la historia 06 |
| Contratos: retirar los suyos, añadir la unión por costado | 1 | 2026-08-16 15:42 | 2026-08-16 15:52 | 0.17 | `reparto.test.mjs`: unión con conservación y un solo ingreso por tic |
| Humo con la línea nueva + verificación | 0.5 | 2026-08-16 15:55 | 2026-08-16 16:13 | 0.3 | la línea junta los dos molinos de costado y el pan sigue llegando; el taller vende 8 |
| **Total** | **3** | 2026-08-16 15:28 | 2026-08-16 16:13 | 0.7 | implementado por agente junto a 15 y 16 |
