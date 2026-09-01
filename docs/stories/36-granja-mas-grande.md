# Historia 36 — La granja del viejo, más grande (y la aldea se aparta)

**Estado:** hecha · **Dependencias:** 00 (épica), 23 (tierra sin arar) · **Épica:** 00-epica-produccion-fisica

> **Notas de ejecución (2026-08-23).** Suelo instanciado en `farm.js`: cinco
> `InstancedMesh` (arada + 4 durezas), cada cuadro en el índice `i*grid+j` de la
> malla de su estado y oculto (escala 1e-4, y=-9999) en la otra; el apuntado
> resuelve la parcela por `hit.instanceId` (`farm.tileFromHit`, `farm.pickMeshes`)
> y `aiming.js` dejó de usar una malla por cuadro. Resultado: aun con la granja
> **más grande** (19×19 → 25×25, 625 cuadros), las draw calls de la portada
> **bajaron de 938 a 722** (techo 950). La rejilla subió a `CFG.grid=25`; todo
> lo geométrico (MID, FARM_HALF, HARD_RINGS, valla, antorchas, WALK_LIMIT,
> SPAWN, casa) escaló solo. La aldea entera (plaza, mercado, casas, castillo,
> camino) se apartó al norte por `VILLAGE_SHIFT=((grid-19)/2)*tile` (=6.6),
> exactamente lo que creció el borde norte, así que las holguras quedan iguales
> (contrato `tests/geometria-mundo.test.mjs`). La carreta inicial se ancló a MID
> (mismo punto del mundo). `npm run check` 221/221; humo 25/25 (arar, colocar y
> apuntar verificados en Chrome real); capturas `artifacts/farm-north.png` /
> `farm-house.png` / `farm-overview.png`. La mata de trigo sigue sin instanciar
> (fuera de alcance; no cuenta para el techo).

## Narrativa

Como aldeano con ambición, quiero que la granja del viejo sea **más grande**
—más tierra que arar, sembrar y llenar de máquinas— para que la partida larga
del segundo acto (historias 30–34) tenga sitio donde crecer, sin que la granja
se coma la aldea ni la casa del viejo.

## El bloqueo que hay que resolver primero

La rejilla se dibuja con **una malla por cuadro** (`farm.js`): 19×19 = 361 mallas
de suelo, cada una su draw call. En la portada el juego ya ronda las **938 draw
calls** con techo **950** (`tools/smoke-limits.mjs`). Añadir un solo anillo de
cuadros (21×21 = 441) revienta el techo y arrastra el render. **Agrandar la
granja exige primero instanciar el suelo**: pasar de 361 mallas a unas pocas
`InstancedMesh`, y sólo entonces crecer.

## Criterios de aceptación

1. **Suelo instanciado.** Los cuadros de suelo se dibujan con `InstancedMesh`,
   una por material (arada + las cuatro durezas): el número de draw calls del
   suelo es **constante**, no crece con la rejilla. En la portada, las draw
   calls bajan holgadamente del techo (`< 950`) y dejan margen para crecer.
   La mata de trigo sigue como estaba (una por cuadro, sólo se dibuja cuando
   crece o madura): en la portada no hay trigo en pie, así que no cuenta para
   el techo.
2. **Apuntado intacto.** Mirar un cuadro sigue devolviendo ese cuadro: el rayo
   ahora resuelve la parcela por el `instanceId` del suelo instanciado, no por
   una malla por cuadro. Arar, sembrar, recoger, colocar máquinas y la
   previsualización de cobertura funcionan igual que antes.
3. **Estados del cuadro.** Sin tocar, arada, creciendo y madura se ven igual:
   la parcela aparece en la instancia de su material (arada vs. su dureza) y la
   mata se enciende/apaga como hoy. La dureza de cada cuadro no cambia nunca
   (sale de la distancia al centro), sólo su estado arada/sin arar.
4. **Rejilla más grande.** `CFG.grid` sube (19 → 25): la granja pasa de 19×19 a
   25×25. `MID`, `FARM_HALF`, los anillos de dureza (`HARD_RINGS`), la valla,
   las antorchas, el límite de paseo y el desove salen todos de ahí y escalan
   solos. La carreta inicial se ancla al centro (`MID`) para caer en el mismo
   punto del mundo que hoy.
5. **La aldea se aparta, no se pisa.** Todo el complejo del norte —plaza,
   mercado (los tres puestos y sus puntos de entrega), aldea, castillo y el
   camino— se desplaza al norte **exactamente lo que creció el borde norte de
   la granja** (`VILLAGE_SHIFT`), de modo que las holguras granja↔plaza,
   granja↔casas y la longitud visible del camino quedan **iguales que antes**.
   Con `CFG.grid = 19`, `VILLAGE_SHIFT` vale 0 y todo queda idéntico al mundo
   actual (compatibilidad hacia atrás demostrable).
6. **La casa del viejo.** Sigue al oeste de la valla (`HOUSE_POS` ya deriva de
   `FARM_HALF`), así que se aparta sola al crecer la granja y conserva su
   holgura con la valla y con el lago del oeste.
7. **Contratos.** `VILLAGE_SHIFT` y el anclaje de la carreta se contratan
   (`tests/geometria-mundo.test.mjs`): shift 0 con grid 19, shift = crecimiento
   del borde con grid mayor, y la carreta inicial en el mismo mundo. El suelo
   instanciado conserva la relación `instanceId ↔ parcela`.
8. `npm run check` en verde; `check:full` para ver la granja grande con la
   aldea a su sitio (draw calls por debajo del techo, sin errores).

## Casos límite

- **Arar/sembrar en el borde nuevo**: los anillos de dureza más externos son los
  más duros; con la herramienta del Rey se abren, como cualquier tierra dura.
- **Colocar una máquina sobre un cuadro**: el apuntado prefiere la máquina al
  suelo de debajo (el orden de casteo no cambia).
- **Mirar un puesto del mercado desplazado**: se lee igual («aquí dejan su carga
  los duendes»), y los duendes entregan en la nueva posición (misma `MERCADO`).
- **Partida guardada de antes**: el guardado sólo serializa cuadros por `i,j` y
  máquinas; una partida vieja restaurada usa la rejilla nueva (si el índice cae
  fuera, la máquina no renace — aceptable: cambio de mundo declarado).

## Fuera de alcance

- **Instanciar la mata de trigo.** Hoy sigue siendo una malla por cuadro; sólo
  se dibuja cuando crece/madura y no cuenta para el techo (que se mide en la
  portada, sin trigo). Con la granja muy grande y plantada entera podría pesar;
  si hace falta, es una historia de rendimiento aparte (mismo patrón que el
  suelo, con cuidado del shader de viento sobre instancias).
- Rebalancear cuotas o ritmos por el tamaño nuevo.
- Mover los lagos o el bosque (ya salen de radios que escalan con la granja).

## Preguntas abiertas

- (ninguna)

## Estimación

| Milestone | Est. hours | Started | Finished | Actual hours | Notes |
|---|---|---|---|---|---|
| Instanciar el suelo (5 `InstancedMesh`) + apuntado por `instanceId` | 3 | 2026-08-23 | 2026-08-23 | 0.4 | `farm.js` + `aiming.js`; 938→722 draw calls |
| Crecer la rejilla + `VILLAGE_SHIFT` (config, plaza, aldea) + contratos | 2.5 | 2026-08-23 | 2026-08-23 | 0.3 | `tests/geometria-mundo.test.mjs` (4 contratos) |
| `check:full`, draw calls y captura de la granja grande | 1.5 | 2026-08-23 | 2026-08-23 | 0.3 | 221/221; humo 25/25; 3 capturas |
| **Total** | **7** | 2026-08-23 | 2026-08-23 | **1.0** | implementado por agente; horas reales = tiempo de pared |
