# Texturas PBR (opcional)

El terreno usa texturas procedurales por defecto. Para sustituirlas por
texturas reales, carga sets PBR (color + normal + roughness) con
`Assets.texture('/assets/textures/<set>/color.jpg', repeticiones)` y aplícalas
a los materiales del suelo en `src/game.js` (funciones `buildFarm` / suelo).

Estructura sugerida:
  textures/soil_soft/{color,normal,roughness}.jpg
  textures/soil_hard/{color,normal,roughness}.jpg
  textures/grass/{color,normal,roughness}.jpg
  textures/wood/{color,normal,roughness}.jpg

## De dónde sacar texturas con licencia (CC0)
- **ambientcg.com** — texturas PBR CC0 (tileables).
- **polyhaven.com** — texturas y HDRIs CC0.
