# Historia 27 — La boca mal enchufada se dice mirando

**Estado:** Hecha (2026-08-17) · **Dependencias:** 10, 15, 16 · **Épica:** 00-epica-produccion-fisica

> **Nota (2026-08-17, horas después).** La historia 28 hizo que los tres
> insumos entren por cualquier boca: el aviso de cruce (criterio 1) y los
> textos de lados (criterio 4) murieron con el cruce. Queda vivo el aviso de
> lo que la máquina no come nunca (trigo ante la pastelería, lo que no es
> trigo ante un comedero), reescrito en la 28.

## Narrativa

Como aldeano, cuando una línea deja su carga en una boca que no es la suya
(la leche en la boca del huevo, harina ante un comedero), quiero que la ficha
me lo diga con nombres al apuntar la máquina, para descubrir en un vistazo
qué cinta enchufé mal — hoy los insumos se quedan esperando en silencio y la
pastelería parece rota aunque «recibe todos los inputs».

Antecedente (reproducido en Chrome real): con cada insumo en su boca la
pastelería hornea perfecto; con leche y huevo cruzados, los dos esperan para
siempre delante de la boca ajena y la ficha sólo dice «le falta: leche y
huevo», que suena a mentira con la leche y el huevo a la vista.

## Criterios de aceptación

1. **La pastelería delata el cruce.** Apuntándola con un insumo parado en una
   boca que no es la suya, la ficha añade el aviso con nombres: qué espera y
   en qué boca está («la leche espera en la boca del huevo: esa cinta va en
   otro costado»). Un aviso por vez, el primero en orden fijo.
2. **Los corrales delatan lo que no es trigo.** Lo que espera ante un
   comedero sin ser trigo se dice: los corrales sólo comen trigo.
3. **Sin cruce no hay aviso.** Insumo en su boca (aunque la máquina esté
   llena), boca vacía o máquina sin bocas: la ficha queda como hoy. Una cinta
   que sólo pasa de largo junto a la boca no dispara el aviso: sólo cuenta la
   que apunta a la máquina (o una boca del motor con objeto retenido).
4. **La ficha de colocación nombra los lados.** El texto del taller y la
   ficha de la pastelería dicen los lados sin ambigüedad, mirando hacia donde
   sale la tarta: pan por detrás, leche a la izquierda, huevo a la derecha.
5. Contrato puro en `tests/aviso-boca.test.mjs`: cruce con nombres, corral
   con lo ajeno, en-su-boca sin aviso, cinta de paso sin aviso, máquina sin
   bocas sin aviso.
6. `npm run check:full` en verde.

## Casos límite

- Un producto que no es insumo de la pastelería (trigo en la boca del pan):
  se avisa igual — esa cinta va a otra máquina.
- Boca correcta pero almacén lleno (`tiene` al tope): el insumo espera con
  razón; no es cruce y no hay aviso.
- Las celdas boca del motor (historia 24, en curso) retienen sin dirección:
  si tienen objeto equivocado delante de esta máquina, el aviso también vale.

## Fuera de alcance

- Cambiar la regla de diseño (que cualquier boca acepte cualquier insumo):
  decisión del dueño del juego, no de esta historia.
- Rotular las bocas sobre el modelo 3D o en las flechas de colocación (los
  cuadros de color de la vista previa se quedan como están).

## Preguntas abiertas

Ninguna: el comportamiento queda fijado por la narrativa y los criterios.

## Estimación

| Milestone | Est. hours | Started | Finished | Actual hours | Notes |
|---|---|---|---|---|---|
| Repro en Chrome real y diagnóstico (bien: hornea; cruzado: espera eterna) | 0.5 | 2026-08-17 01:35 | 2026-08-17 01:50 | 0.25 | arnés ganó `debug.echar(i,j,kind)` y `debug.cinta` devuelve el objeto |
| `game/aviso-boca.js` (puro) + contratos | 1 | 2026-08-17 01:50 | 2026-08-17 02:00 | 0.15 | 7 contratos en `tests/aviso-boca.test.mjs` |
| Ficha (`aiming.js`) y textos de lados (`definitions.js`) | 0.5 | 2026-08-17 01:50 | 2026-08-17 02:00 | 0.1 | el aviso se añade a la descripción de cualquier máquina con `entradas` |
| `check:full` + cierre | 0.5 | 2026-08-17 02:00 | 2026-08-17 02:05 | 0.1 | 199 contratos y 25/25 de humo en verde |
| **Total** | **2.5** | 2026-08-17 01:35 | 2026-08-17 02:05 | **0.6** | ejecutado por agente en una sesión; la estimación era para ritmo humano |
