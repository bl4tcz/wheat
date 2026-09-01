# Historia 12 — Leña para las calderas (OPCIONAL, recortable)

**Estado:** retirada (2026-08-16) · **Dependencias:** 05 · **Épica:** 00-epica-produccion-fisica

> **Nota de retirada (2026-08-16).** Se implementó y después se decidió
> quitarla, ejerciendo la cláusula de recorte prevista abajo («se puede
> recortar sin tocar ninguna otra historia»). Motivo: el mantenimiento
> continuo no aportaba lo que costaba en atención del jugador. La retirada
> borró la leña de `CFG`, tablas de máquinas, producción, taller, fichas,
> HUD, relato `sinLena`, `tests/lena.test.mjs` y el paso de humo de las
> calderas. La implementación nunca llegó a confirmarse en git (todo el
> rework estaba sin commit), así que no queda en ningún historial: si se
> quisiera recuperar, este documento es la especificación desde la que
> reimplementar.

> **Notas de ejecución (2026-08-16).** Enmienda a la decisión 2: la «boca
> propia» física no cabe — la pastelería ya usa sus cuatro lados. Regla final,
> contratada: las máquinas de vapor **distinguen la leña en sus bocas de
> entrada normales** (opción prevista en los casos límite) y todas se
> recargan **en mano** con un clic; la cosechadora, al no tener entrada, sólo
> en mano. `vaciar()` no devuelve la leña de la caldera: la reserva inicial es
> gratis y devolverla permitiría cultivar leña poniendo y quitando máquinas.
> Números iniciales: fajo de 6 por 12 de oro, reserva de 20, una leña cada 8
> ciclos de trabajo (~0,25 de oro por ciclo, muy por debajo de todo margen).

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

## Decisiones

1. La leña se obtiene por **compra por lotes** en el taller, sin cobertizo
   productor: es la variante recortable, no añade construcciones y mantiene a
   esta historia como opcional de verdad. Decidido en conversación
   (2026-08-15).
2. Cada máquina de vapor lleva **boca de leña propia**, pequeña y
   visualmente distinta de las bocas de insumo, para no ensuciar la regla
   «cada boca, su insumo» que enseña la pastelería. El detalle visual lo fija
   el implementador al hacer el arte. Decidido en conversación (2026-08-15).

## Estimación

| Milestone | Est. hours | Started | Finished | Actual hours | Notes |
|---|---|---|---|---|---|
| Leña como objeto + origen (defecto: compra por lotes) | 2 | 2026-08-16 03:50 | 2026-08-16 04:00 | 0.2 | fajo a las manos (`lote:true` en la ficha); viaja y se vende como todo |
| Reserva y consumo por máquina + parada sin leña | 2.5 | 2026-08-16 03:56 | 2026-08-16 04:06 | 0.2 | `VAPOR`+`quemar()` en produccion.js; estado `sinLena` en ficha y humo |
| Equilibrio inicial + contrato de margen | 1.5 | 2026-08-16 04:04 | 2026-08-16 04:10 | 0.1 | coste/ciclo < 20% del margen de cada máquina (contrato) |
| Historia introductoria, fichas, textos | 1 | 2026-08-16 04:00 | 2026-08-16 04:08 | 0.1 | `STORIES.sinLena`, una sola vez |
| `check:full` y captura | 1 | 2026-08-16 04:10 | 2026-08-16 04:20 | 0.2 | 21/21; el humo vacía calderas por arnés y verifica aviso + relato |
| **Total** | **8** | 2026-08-16 03:50 | 2026-08-16 04:20 | 0.8 | implementado por agente; horas reales = tiempo de pared |
