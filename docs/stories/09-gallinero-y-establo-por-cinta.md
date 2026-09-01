# Historia 09 — Gallinero y establo por cinta: se acabó el acarreo del corral

**Estado:** hecha · **Dependencias:** 05 y 08 · **Épica:** 00-epica-produccion-fisica

> **Notas de ejecución (2026-08-16).** Los puertos viven en
> `game/produccion.js` y sólo mueven (comedero/nido ↔ cintas); el ritmo sigue
> íntegro en `vivos.js`, a reloj, y hay contrato que compara conectado vs. a
> mano. Los corrales siempre tuvieron rotación al colocarse, así que el caso
> «sin rotación» del criterio 5 no existe en la práctica.

## Narrativa

Como aldeano cansado de ir y venir con trigo y huevos, quiero que el gallinero
y el establo tengan lado de entrada y lado de salida como las máquinas, para
que una cinta les traiga el trigo y otra se lleve los huevos y la leche.

## Criterios de aceptación

1. Gallinero y establo ganan **entrada (trigo) y salida (huevos/leche)**,
   elegidas al rotar al colocar, con vista previa que enseña los lados —
   mismo lenguaje que molino y panadería (historia 05).
2. La cinta de entrada rellena el comedero automáticamente mientras tenga
   hueco; el comedero lleno atasca la cinta de forma visible. La fase manual
   **sigue funcionando**: echar a mano y recoger a mano no desaparecen.
3. La salida empuja huevos/leche a la cinta cuando hay hueco; con la salida
   bloqueada (o sin cinta), el punto de recogida se llena y el animal se para
   como en la historia 08 — gallinas quietas, sin humo que apagar porque aquí
   no hay vapor: el diagnóstico visual es el animal parado y la recogida
   llena.
4. El ritmo de producción **no cambia** por estar conectado: la cinta quita
   acarreo, no acelera gallinas. Escalar sigue siendo construir más corrales.
5. Los corrales ya colocados antes de esta historia siguen funcionando en
   modo manual; sus lados de entrada/salida quedan definidos por la rotación
   con la que se colocaron (o, si no la tenían, por una regla fija y
   documentada en el módulo).
6. Contratos: relleno automático del comedero con conservación, atasco de
   entrada con comedero lleno, empuje de salida y parada por recogida llena,
   y ritmo idéntico conectado vs. a mano (mismo número de productos en el
   mismo número de tics).
7. `npm run check:full` en verde; la captura enseña un corral con cinta de
   trigo entrando y huevos saliendo.

## Casos límite

- Llega a la entrada algo que no es trigo: no lo toma; la cinta se atasca
  delante — igual que una máquina con insumo equivocado (historia 05).
- Entrada por cinta y a mano a la vez: ambas suman al mismo comedero, con la
  misma capacidad.
- Recogida por cinta y a mano a la vez: el jugador puede robar de la cola de
  salida; la cinta se lleva lo que quede. Conservación intacta.

## Fuera de alcance

- Pastelería (10). Cambios de precios o ritmos de la 08. Filtros.

## Preguntas abiertas

Ninguna.

## Estimación

| Milestone | Est. hours | Started | Finished | Actual hours | Notes |
|---|---|---|---|---|---|
| Puertos de corral sobre el motor (entrada/salida) | 2 | 2026-08-16 02:40 | 2026-08-16 02:46 | 0.1 | en `produccion.js`; el ritmo queda en `vivos.js` sin tocar |
| Vista previa de lados + coexistencia con fase manual | 1.5 | 2026-08-16 02:44 | 2026-08-16 02:48 | 0.05 | cobertura frío/cálido compartida con las transformadoras |
| Contratos | 1 | 2026-08-16 02:48 | 2026-08-16 02:52 | 0.1 | 4 contratos nuevos en `tests/vivos.test.mjs` (incluido ritmo idéntico) |
| `check:full` y captura | 0.5 | 2026-08-16 02:52 | 2026-08-16 02:58 | 0.1 | 20/20; el corral del humo sale con sus dos cintas |
| **Total** | **5** | 2026-08-16 02:40 | 2026-08-16 02:58 | 0.35 | implementado por agente; horas reales = tiempo de pared |
