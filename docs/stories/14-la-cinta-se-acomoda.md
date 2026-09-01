# Historia 14 — La cinta muerta se acomoda sola hacia la boca de al lado

**Estado:** hecha · **Dependencias:** 13 · **Épica:** 00-epica-produccion-fisica

## Narrativa

Como aldeano, cuando una cinta se me queda sin continuación pero pasa junto a
la boca de entrada de una máquina, quiero que se gire sola hacia esa boca,
para que la línea alimente la máquina sin que yo tenga que adivinar la
rotación exacta.

Hoy el motor ya deja comer a las transformadoras de cualquier cinta parada en
su boca, pero la carreta exige que la apunten y, sobre todo, **el dibujo no
cuenta nada**: una cinta que pasa de largo parece un error aunque funcione.
Girarla hacia la boca hace verdad lo que se ve.

## Criterios de aceptación

1. Una regla pura (`giroDe`, módulo nuevo `src/game/acomodar.js`) decide el
   giro: sólo giran las **cintas simples** (nunca repartidor ni embudo), y
   sólo cuando su frente no conecta con nada — ni pieza de cinta ni boca que
   coma de su cuadro. Una unión existente jamás se rompe.
2. La cinta gira hacia la primera vecina con **boca de entrada sobre su
   cuadro**, en orden fijo (este, oeste, sur, norte — determinista). Cuentan
   las bocas declaradas: `in` de transformadoras, granero y corrales, las
   tres `entradas` de la pastelería, y la carreta por sus cuatro lados.
3. El acomodo se evalúa al poner o quitar **cualquier** pieza o máquina, para
   la cinta del cuadro y sus cuatro vecinas: colocar un molino junto a una
   cinta muerta la gira; quitar la continuación de una línea deja que la
   última se acomode a la boca que tenga al lado.
4. El giro es de verdad: cambia la dirección en el motor (`girar` en
   `cintas.js`), gira la malla y refresca las uniones visuales de la zona
   (la cinta que la alimentaba pasa a verla como codo, historia 13).
5. Ajuste visual de la 13: la cinta en **codo** ya no deja el tramo trasero
   de tarima con su rodillo — la pieza dibuja sólo la ele (costado → centro
   → frente).
6. Contratos nuevos en `tests/acomodar.test.mjs`; `npm run check:full` en
   verde y captura revisada.

## Casos límite

- Cinta con continuación al frente y boca al costado: no gira (la unión
  manda).
- Cinta que ya alimenta una boca de frente: no gira.
- Cinta apuntando a la pared de una máquina (sin boca en ese lado) con boca
  al costado: gira hacia la boca.
- Cinta sobre el cuadro de **salida** de una máquina: la salida no es boca de
  entrada; no cuenta para el giro.
- Quitar la máquina no des-gira la cinta: el giro queda como si lo hubiera
  hecho el jugador.

## Fuera de alcance

- Girar repartidores o embudos.
- Que el fantasma de colocación anticipe el acomodo.
- Cambiar cómo comen las máquinas (el motor de producción queda igual).

## Estimación

| Milestone | Est. hours | Started | Finished | Actual hours | Notes |
|---|---|---|---|---|---|
| `giroDe`/`acomodarCintas` + `girar` en el motor | 1.5 | 2026-08-16 13:29 | 2026-08-16 13:33 | 0.07 | `src/game/acomodar.js`; el giro escanea todas las direcciones salvo la propia |
| Disparo en poner/quitar + refresco de zona | 1 | 2026-08-16 13:33 | 2026-08-16 13:36 | 0.05 | al final de `place()`, con las bocas ya declaradas |
| Codo sin tramo trasero (ajuste de la 13) | 0.5 | 2026-08-16 13:36 | 2026-08-16 13:37 | 0.02 | `baseFrente` nueva; en codo se apagan tarima recta y rodillo trasero |
| Contratos + `check:full` + captura | 1 | 2026-08-16 13:37 | 2026-08-16 13:50 | 0.22 | 146 contratos + humo 20/20; `debug.cinta(i,j)` nuevo en el arnés para afirmar giros sin leer píxeles |
| **Total** | **4** | 2026-08-16 13:29 | 2026-08-16 13:50 | 0.36 | implementado por agente; horas reales = tiempo de pared |
