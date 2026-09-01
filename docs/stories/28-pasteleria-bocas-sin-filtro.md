# Historia 28 — La pastelería come sus insumos por cualquier boca

**Estado:** Hecha (2026-08-17) · **Dependencias:** 10, 27 (supersede el filtro por boca) · **Épica:** 00-epica-produccion-fisica

## Narrativa

Como aldeano, quiero que dé igual por qué boca le llegue cada insumo a la
pastelería — pan, leche y huevo entran por cualquiera de sus tres entradas —
para enchufar mis tres líneas como me quede cómodo, sin memorizar lados.

Decisión del dueño del juego (2026-08-17, en conversación): la regla de la
historia 10 («cada boca sólo su insumo») se retira. Con ella, dos líneas
cruzadas se quedaban esperando para siempre y la pastelería parecía rota.

## Criterios de aceptación

1. **Cualquier insumo por cualquier boca.** Pan, leche y huevo entran por
   las tres entradas indistintamente, cada clase hasta su tope
   (`CFG.pasteleria.cap`). Tres líneas cruzadas hornean exactamente igual
   que tres líneas «bien» puestas.
2. **La receta no cambia.** Sigue haciendo falta uno de cada para hornear,
   al mismo ritmo (`pasteleriaRate`), y la tarta sale por delante.
3. **Lo que no es insumo espera delante**, como siempre: el trigo ante una
   boca de la pastelería se queda quieto y el atasco se ve. El aviso de la
   historia 27 queda reducido a ese caso («ella sólo come pan, leche y
   huevo»); el aviso de cruce muere con el cruce.
4. **Los textos y la vista previa dejan de nombrar lados.** Taller y ficha
   dicen que da igual la boca; los tres cuadros de entrada de la vista
   previa van en el mismo dorado que los corrales (se retira el código de
   colores por lado).
5. **Conservación intacta:** nada entra por encima de los topes, nada se
   esfuma, y con la salida bloqueada retiene y se declara atascada.
6. Contratos actualizados: `tests/pasteleria.test.mjs` (cruzadas hornean,
   no-insumo espera, topes) y `tests/aviso-boca.test.mjs` (insumo por
   cualquier boca sin aviso; no-insumo con aviso).
7. `npm run check:full` en verde.

## Casos límite

- Tres unidades del mismo insumo por tres bocas distintas en el mismo tic:
  entran hasta el tope de su clase y ni una más.
- Una línea mixta (granero) a una sola boca: entra todo lo que sea insumo
  con hueco; lo que no lo es tapa la línea, y eso se ve y se avisa.
- Insumo con su clase al tope: espera delante sin aviso (no es cruce, es
  almacén lleno).

## Fuera de alcance

- Cambiar corrales (siguen comiendo sólo trigo) o carreta/granero (siguen
  comiendo de todo). Sólo la pastelería cambia.
- Filtros configurables por boca.

## Preguntas abiertas

Ninguna: la decisión quedó tomada en conversación y escrita arriba.

## Estimación

| Milestone | Est. hours | Started | Finished | Actual hours | Notes |
|---|---|---|---|---|---|
| Regla en `produccion.js` + contratos de pastelería | 1 | 2026-08-17 02:20 | 2026-08-17 02:30 | 0.15 | cruzadas hornean idéntico (verificado en Chrome real: tarta a los 15 s) |
| Aviso reducido (`aviso-boca.js`) + sus contratos | 0.5 | 2026-08-17 02:20 | 2026-08-17 02:30 | 0.1 | sólo delata lo que la máquina no come nunca |
| Textos (`definitions.js`) y vista previa (`cobertura.js`) | 0.5 | 2026-08-17 02:20 | 2026-08-17 02:30 | 0.1 | la rama de colores por lado se retira; bocas como los corrales |
| Constancia en historias 10 y 27 + `check:full` | 0.5 | 2026-08-17 02:30 | 2026-08-17 02:40 | 0.1 | 201 contratos y 25/25 de humo en verde |
| **Total** | **2.5** | 2026-08-17 02:20 | 2026-08-17 02:40 | **0.45** | ejecutado por agente en una sesión; la estimación era para ritmo humano |
