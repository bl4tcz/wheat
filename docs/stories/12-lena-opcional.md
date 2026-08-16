# Historia 12 — Leña para las calderas (OPCIONAL, recortable)

**Estado:** lista, **baja prioridad** · **Dependencias:** 05 · **Épica:** 00-epica-produccion-fisica

> Fase opcional final del diseño aprobado. Se puede recortar sin tocar
> ninguna otra historia: nada de las 01–11 depende de ésta.

## Narrativa

Como aldeano, quiero que las máquinas de vapor quemen leña para funcionar,
para que mantener la granja encendida sea parte del juego: una línea más que
alimentar, y un motivo más para mirar el humo.

## Criterios de aceptación

1. Existe la **leña** como objeto físico que viaja por cintas como cualquier
   otro. Su origen concreto (comprarla en el taller por lotes, o un cobertizo
   que la produce despacio) lo decide `product-strategist` antes de
   implementar; el defecto propuesto es la compra por lotes en el taller
   (precio inicial en `CFG`), que no añade construcciones nuevas.
2. Sólo las **máquinas de vapor** (cosechadora, molino, panadería,
   pastelería) consumen leña; gallinero, establo, granero, cintas, repartidor,
   embudo y carreta no. Cada máquina gana una boca de leña o acepta leña por
   su entrada normal — decisión de diseño de detalle que la vista previa debe
   dejar clara sin leer texto.
3. Cada máquina guarda una pequeña reserva de leña (valor en `CFG`) y consume
   una unidad cada tantos ciclos de trabajo (valor en `CFG`; sólo consume
   cuando trabaja, nunca parada). Sin leña: **se para y se le apaga el humo**,
   el mismo diagnóstico visual que un atasco, y la ficha al apuntar dice
   «Sin leña».
4. Arranque amable: las máquinas se estrenan con la reserva llena, y la
   primera vez que una se queda sin leña una historia breve (estilo
   `STORIES`) explica el nuevo cuidado. Nada castiga retroactivamente las
   partidas en curso: sus máquinas empiezan con reserva llena.
5. El equilibrio no convierte la leña en impuesto tedioso: con una línea de
   leña montada, una granja media aguanta sola varios minutos (números
   iniciales en `CFG`, ajustables). La escala del coste queda por debajo del
   margen de cada máquina (moler nunca pierde oro por la leña).
6. Contratos: consumo sólo al trabajar, parada sin leña y arranque al
   recargar, exclusión de las piezas sin vapor, conservación de la leña, y el
   contrato de margen del punto 5 en función de `CFG`.
7. `npm run check:full` en verde; la captura enseña una máquina parada sin
   leña (humo apagado) junto a una alimentada.

## Casos límite

- Leña llegando a una boca de insumo normal si se optó por boca única:
  definir y contratar la regla elegida (o boca propia, o la máquina distingue
  el objeto); ninguna opción puede perder objetos.
- Todas las máquinas sin leña a la vez: la granja entera se apaga en
  silencio — dramático pero legible; el jugador recarga y revive.
- Vender leña en la carreta: permitido como cualquier objeto, a su precio.

## Fuera de alcance

- Árboles talables, hachas o cualquier mecánica de tala (los árboles del
  mundo son decorado y sprites; no se tocan). Combustibles alternativos.

## Preguntas abiertas

1. Origen de la leña (compra por lotes vs. cobertizo productor): decisión de
   `product-strategist`; la compra por lotes es el defecto propuesto por ser
   recortable y no añadir construcciones.
2. ¿Boca de leña propia o entrada compartida? Propuesta: boca propia pequeña,
   visualmente distinta, para no ensuciar la regla «cada boca, su insumo» de
   la pastelería. Confirmar al detallar el arte.

## Estimación

| Milestone | Est. hours | Started | Finished | Actual hours | Notes |
|---|---|---|---|---|---|
| Leña como objeto + origen (defecto: compra por lotes) | 2 | | | | |
| Reserva y consumo por máquina + parada sin leña | 2.5 | | | | |
| Equilibrio inicial + contrato de margen | 1.5 | | | | |
| Historia introductoria, fichas, textos | 1 | | | | |
| `check:full` y captura | 1 | | | | |
| **Total** | **8** | | | | |
