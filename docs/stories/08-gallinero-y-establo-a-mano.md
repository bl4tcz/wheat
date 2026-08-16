# Historia 08 — Gallinero y establo a mano: los transformadores vivos

**Estado:** lista · **Dependencias:** 03 (acarreo) · **Épica:** 00-epica-produccion-fisica

## Narrativa

Como aldeano, quiero criar gallinas y una vaca: echarles trigo al comedero con
mis manos y recoger huevos y leche como recojo el trigo, para que la granja
tenga vida — y para sentir el peso de acarrear, que es el anuncio de
conectarlos por cinta (historia 09).

Son «transformadores vivos»: trigo entra, producto sale, a ritmo lento y
visible. La escala se consigue construyendo más gallineros, nunca con gallinas
más rápidas.

## Criterios de aceptación

1. El taller ofrece **gallinero** y **establo** (fichas en español llano;
   precios iniciales en `CFG`: gallinero 120, establo 160; ajustables). Son
   construcciones **sin vapor**: sin humo, sin caldera, sin luz de horno (no
   gastan presupuesto de luces).
2. Cada uno es un **corralito 3D que reaprovecha la valla existente** de la
   granja, con un comedero visible y sus animales dentro. Ocupa una huella
   fija de la rejilla (propuesta 2×2; el implementador ajusta al arte). Los
   **animales son sprites 2D** que giran a cámara — regla dura del proyecto —
   colocados con `makeRng` (deterministas).
3. Fase manual de alimentar: apuntando al comedero y haciendo clic (mismo
   gesto que sembrar), el jugador echa una unidad de trigo de sus manos. El
   comedero enseña cuánto trigo tiene, a simple vista.
4. Producción lenta y visible: con trigo en el comedero, cada ciclo (valores
   iniciales en `CFG`, ajustables: gallinero 1 huevo por trigo cada ~20 s;
   establo 1 leche por trigo cada ~30 s) consume un trigo y produce una
   unidad. La animación cuenta la historia sin números: **la gallina se
   agacha y aparece el huevo**; la vaca come y aparece el cubo de leche junto
   al establo.
5. Sin trigo **no producen, y se nota mirando**: gallinas quietas, comedero
   vacío. Es el mismo lenguaje de diagnóstico visual que el humo apagado de
   las máquinas.
6. Recoger a mano: los huevos y el cubo de leche aparecen en un punto fijo del
   corral y se recogen con el mismo gesto que el trigo, a las manos, con el
   límite de acarreo de la historia 03. Con el punto de recogida lleno
   (capacidad inicial en `CFG`, propuesta 8), el animal deja de producir
   aunque tenga trigo — bloqueo visible, coherente con todo el rework.
7. Huevos y leche se venden en la carreta (o punto de venta vigente si la 04
   aún no entró) a precio nuevo en `CFG.price`: **huevo 8, leche 10**
   (iniciales, ajustables; deben quedar entre harina y pan para que críe quien
   quiera, sin invalidar el pan).
8. Escalar = construir más: nada en mejoras ni en `CFG` acelera a los
   animales por encima de su ritmo base con multiplicadores de mejora
   (`steam` y compañía **no** les aplican). Se pueden construir tantos
   gallineros y establos como quepan y se paguen.
9. Contratos: conversión trigo→huevo y trigo→leche conservadora (nada gratis,
   nada perdido), parada sin trigo y parada con recogida llena, determinismo
   de la colocación de sprites, y exclusión de los transformadores vivos de
   las mejoras de vapor. `tests/dom-contract.test.mjs` si hay ids nuevos.
10. `npm run check:full` en verde; la captura enseña un corral con animales y
    comedero, integrado en el estilo nocturno.

## Casos límite

- Echar trigo con manos vacías: aviso breve, sin efecto.
- Comedero lleno (capacidad inicial en `CFG`, propuesta 10): no acepta más,
  el clic avisa, el trigo se queda en la mano.
- Quitar un gallinero/establo: reembolso estándar; el trigo del comedero y los
  productos sin recoger pasan a pila en el cuadro (conservación).
- Varios corrales pegados: cada uno con su comedero y su punto de recogida;
  sin interferencias.

## Fuera de alcance

- Conexión por cinta (historia 09). La pastelería (10). Nombres propios o
  cariño individual por animal (los bichos con nombre existentes no cambian).

## Preguntas abiertas

1. ¿La huella del corral (2×2 propuesto) puede pisar cuadros de cultivo ya
   arados o exige cuadros vírgenes? Propuesta: mismas reglas de colocación que
   una máquina, cuadro a cuadro. Decide el implementador con
   `product-strategist` sólo si el equilibrio de espacio de la granja se
   resiente.

## Estimación

| Milestone | Est. hours | Started | Finished | Actual hours | Notes |
|---|---|---|---|---|---|
| Corral 3D con valla reaprovechada + comedero | 2.5 | | | | |
| Sprites de gallinas/vaca con animación de producir | 3 | | | | |
| Ciclo trigo→huevo/leche + echar/recoger a mano | 2.5 | | | | |
| Precios, fichas, contratos | 1.5 | | | | |
| `check:full` y captura | 0.5 | | | | |
| **Total** | **10** | | | | |
