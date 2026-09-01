# Historias — el plan del juego

Cada archivo de esta carpeta es una historia: una unidad de comportamiento
observable por el jugador, con criterios de aceptación verificables y su
tabla de estimación. **Es el plan**: no se implementa nada que no esté
escrito aquí primero (ver `AGENTS.md` §0).

## Reglas

- **La historia se escribe antes de implementar.** El primer paso de todo
  agente antes de atacar un cambio es dejar aquí la historia que va a hacer,
  siguiendo la plantilla de abajo, y recién después tocar código.
- **Una historia, un cambio visible.** Describe comportamiento, nunca
  implementación. Si al ejecutar el criterio resulta irreal, se edita la
  historia (dejando constancia) antes de desviarse.
- **Estado en la cabecera.** `Borrador` → `En curso` → `Hecha`. Una historia
  retirada se marca `Retirada (fecha)` y se explica el motivo en una nota de
  retirada al inicio. El archivo no se borra: es la especificación desde la
  que se podría reimplementar.
- **Cada regla nueva de juego lleva su contrato.** Un criterio que no se puede
  comprobar con `npm test` no es criterio; si no se puede automatizar, se dice.
- **Números y textos.** Los números que cambian la partida van a `src/config.js`;
  los visuales a `src/style/settings.js`; los colores a `src/style/palette.js`;
  los textos del jugador a `game/definitions.js`. La historia los nombra, no los
  define.
- **Estimación obligatoria.** La tabla se completa con `Est. hours` antes de
  empezar y `Started/Finished/Actual` al ejecutar. Una historia no cierra con
  la tabla incompleta.

## Formato de archivo

```
docs/stories/
├── 00-epica-<slug>.md   # la épica: intención, cadena de recursos, orden de
│                        # entrega, definición de hecho común y estimación
└── NN-<slug>.md         # una historia; numeración corrida 01, 02, …
```

- `NN`: dos dígitos, en orden de entrega. `00` es la épica del rework.
- `<slug>`: minúsculas con guiones, descriptivo del cambio.

## Plantilla

```markdown
# Historia NN — Título corto

**Estado:** Borrador · **Dependencias:** NN (o «ninguna») · **Épica:** 00-<slug>

## Narrativa

Como (actor), quiero (comportamiento), para (resultado).

## Criterios de aceptación

1. (Observable y verificable; cada regla nueva lleva su contrato en `tests/`.)
2. ...

## Casos límite

- (Caminos no felices que los criterios también cubren: atascos, órdenes
  fijos, conservación, límites de la rejilla.)

## Fuera de alcance

- (Qué NO incluye esta historia; opcional si no hay nada que acotar.)

## Preguntas abiertas

- (Ambigüedad + quién la decide; debe quedar vacía antes de implementar.)

## Estimación

| Milestone | Est. hours | Started | Finished | Actual hours | Notes |
|---|---|---|---|---|---|
| (hito de trabajo) | (cargada antes de empezar) | | | | |
| **Total** | **∑** | | | | |
```

Secciones opcionales, cuando el caso lo pide:

- **`## Decisiones`** — decisiones de diseño tomadas en conversación, con fecha.
  Especialmente útil en historias opcionales/retiradas para no perder el porqué.
- **`## Nota de retirada`** — una cita al inicio (`> **Nota de retirada
  (fecha).** …`) en las historias que se implementaron y luego se quitaron.

## Índice

| # | Historia | Estado |
|---|----------|--------|
| [00](00-epica-produccion-fisica.md) | Épica — Producción física | implementada |
| [01](01-motor-de-cintas.md) | Motor de cintas | hecha |
| [02](02-cinta-en-la-tienda.md) | La cinta en la tienda | hecha |
| [03](03-pila-de-la-cosechadora.md) | La pila de la cosechadora | hecha |
| [04](04-carreta-de-venta.md) | La carreta de venta | hecha |
| [05](05-maquinas-con-entrada-y-salida.md) | Molino y panadería con entrada y salida | hecha |
| [06](06-repartidor-y-embudo.md) | Repartidor y embudo | hecha (embudo retirado en la 17) |
| [07](07-granero.md) | El granero | hecha |
| [08](08-gallinero-y-establo-a-mano.md) | Gallinero y establo a mano | hecha |
| [09](09-gallinero-y-establo-por-cinta.md) | Gallinero y establo por cinta | hecha |
| [10](10-pasteleria.md) | La pastelería | hecha |
| [11](11-cuotas-en-cadena.md) | Cuotas en cadena | hecha |
| [12](12-lena-opcional.md) | Leña para las calderas | retirada |
| [13](13-cintas-que-se-funden.md) | Cintas que se funden | hecha |
| [14](14-la-cinta-se-acomoda.md) | La cinta muerta se acomoda | hecha |
| [15](15-corrales-tres-bocas.md) | Corrales: trigo por los tres lados | hecha |
| [16](16-consumo-en-la-ficha.md) | La ficha dice cuánto come | hecha |
| [17](17-retiro-del-embudo.md) | El embudo se retira | hecha |
| [18](18-pasteleria-de-verdad.md) | La pastelería se ve como pastelería | en curso |
| [19](19-mano-y-herramientas-texturizadas.md) | La mano y las herramientas texturizadas | en curso |
| [20](20-techo-de-la-panaderia.md) | El techo de la panadería se asienta sobre los muros | hecha |
| [21](21-sin-cartel-en-el-mercado.md) | Los puestos del mercado se quedan sin cartel | hecha |
| [22](22-la-aldea-cobra-vida.md) | La aldea cobra vida: plaza, caminos de roca y humo de chimeneas | hecha |
| [23](23-tierra-sin-arar.md) | Tierra sin arar con el clic derecho | hecha |
| [24](24-bocas-que-reciben.md) | Las bocas reciben de las cintas y el repartidor | en curso |
| [25](25-guardado-automatico.md) | Guardado automático de la partida | hecha |
| [26](26-la-granja-no-se-para.md) | La granja no se para con el juego en pausa | hecha |
| [27](27-la-boca-equivocada-se-dice.md) | La boca mal enchufada se dice mirando | hecha (aviso de cruce retirado en la 28) |
| [28](28-pasteleria-bocas-sin-filtro.md) | La pastelería come sus insumos por cualquier boca | hecha |
| [29](29-las-ultimas-solicitudes-del-rey.md) | Las últimas solicitudes del Rey y el final del juego | hecha |
| [30](30-huerto-de-fruta.md) | El huerto: fruta que se cosecha sola | hecha |
| [31](31-confiteria.md) | La confitería: fruta en mermelada | hecha |
| [32](32-quesera.md) | La quesera: leche en queso | hecha |
| [33](33-mesa-del-rey.md) | La mesa del Rey: el festín | hecha |
| [34](34-segundo-acto-del-rey.md) | El segundo acto del Rey: mermelada, queso y el banquete final | hecha |
| [35](35-items-fluidos-en-la-cinta.md) | Los items viajan fluidos por la cinta, sin saltos ni parpadeos | hecha |
| [36](36-granja-mas-grande.md) | La granja del viejo, más grande (y la aldea se aparta) | hecha |
| [37](37-resetear-la-partida.md) | Resetear la partida (mantener pulsado 5 s) | hecha |
| [38](38-tutorial-guiado.md) | Tutorial guiado hasta la primera automatización | hecha |