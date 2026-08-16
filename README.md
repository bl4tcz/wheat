# El Legado del Viejo — v1 (proyecto de producción)

Incremental cozy en primera persona: eres un aldeano viejo que trabaja su
granja de trigo, automatiza con máquinas de vapor y debe dejar una herencia
antes de morir mientras cumple las cuotas del Rey.

Stack: **Three.js + Vite** (ES modules). El juego corre con **modelos y música
procedurales de respaldo**, y usa **assets reales (GLTF / audio)** en cuanto los
sueltas en `public/assets/`. Así nada bloquea el desarrollo.

## Requisitos
- Node.js 18+ y npm.

## Arrancar
```bash
npm install
npm run dev        # abre http://localhost:5173
```
Build de producción:
```bash
npm run build      # genera /dist
npm run preview    # sirve /dist para probar
```
Antes de dar un cambio por bueno:
```bash
npm run check      # lint + contratos + build
npm run check:full # además, prueba el juego en un Chrome de verdad
```

## Estructura
```
legado-del-viejo/
├─ AGENTS.md             reglas del proyecto (léelo antes de tocar nada)
├─ index.html            esqueleto del HUD (los estilos, en src/style/hud.css)
├─ src/
│  ├─ main.js            entrada: carga assets y arranca
│  ├─ game.js            bucle, estado de partida y unión de los sistemas
│  ├─ config.js          CFG: precios, ritmos y tamaños del mundo
│  ├─ assets.js          AssetManager: GLTF + texturas (con respaldo procedural)
│  ├─ audio.js           AudioManager: música (archivo o generativa) + SFX
│  ├─ style/             STYLE (ajustes visuales), PALETTE (colores), hud.css
│  ├─ render/            renderer pixelado, posprocesado (bloom + grading)
│  ├─ materials/         material toon compartido
│  ├─ sky/               cielo nocturno, estrellas, luna, nubes
│  ├─ lighting/          rig nocturno y antorchas
│  ├─ world/             terreno, granja, paisaje, edificios, animales
│  ├─ game/              reglas: máquinas, apuntado, tarifas, textos
│  ├─ view/              viewmodel (la mano y las herramientas)
│  ├─ art/               dibujo procedural de pixel art
│  ├─ ui/                HUD, marcadores, paneles, tutorial
│  └─ vfx/               sprites 2D de partículas (billboard, 12 fps)
├─ tests/                contratos verificables (npm test)
├─ tools/                verificación y prueba de humo en navegador
├─ public/assets/
│  ├─ models/            .glb  (harvester, mill, bakery, house, cart, wheat)
│  ├─ textures/          texturas PBR (opcional)
│  └─ audio/
│     ├─ music/theme.mp3 música (opcional; si falta -> generativa)
│     └─ sfx/            efectos grabados (opcional)
├─ vite.config.js
└─ package.json          (three 0.128 — misma API con la que está escrito el juego)
```

## Meter assets reales (todo con respaldo, no rompe nada)
- **Modelos 3D**: exporta `.glb` con los nombres de `public/assets/models/README.md`
  y déjalos en esa carpeta. El AssetManager los detecta y reemplaza al modelo
  procedural. Guía de estilo en ese README (escala, orientación).
- **Música**: pon `public/assets/audio/music/theme.mp3`. Suena en bucle
  automáticamente; si no hay archivo, se usa la música generativa.
- **Texturas PBR**: ver `public/assets/textures/README.md` y `Assets.texture(...)`.

Fuentes con licencia (CC0/gratis o comercial) en cada README de `public/assets/`.

## Tuneo del juego
- `src/config.js` — `CFG`: economía, entregas del Rey, durezas de tierra,
  duración de la partida y tamaños del mundo.
- `src/game/definitions.js` — `upDef` (mejoras), `machDef` (máquinas) y todos
  los textos que lee el jugador.
- `src/game/rates.js` — qué cambia cada mejora, en funciones puras.

## Tuneo del estilo gráfico
El look retro (low-poly + pixel + noche) se controla desde dos archivos:
- `src/style/settings.js` — resolución interna del render, FOV, escalones de
  sombreado toon, intensidades de luz, bloom, grading, VFX, antorchas, cielo y
  balanceo de cámara.
- `src/style/palette.js` — la paleta: entorno frío/desaturado arriba,
  elementos interactivos cálidos/saturados abajo.

`STYLE.night.dayMode = true` cambia **sólo el rig de luces** a iluminación
diurna. El cielo estrellado, la luna y la niebla nocturna se montan siempre, así
que con `dayMode` a secas queda un mediodía bajo un cielo de noche.

## Notas
- **Antes de tocar el código, lee [AGENTS.md](AGENTS.md)**: están ahí las reglas
  que no se deducen leyendo los archivos.
- El juego está escrito para la API de Three r128; por eso el package fija
  `three@0.128.0`. Si actualizas Three, revisa `outputEncoding`/`sRGBEncoding`
  (renombrados a `outputColorSpace` en versiones nuevas).
- Iconos de cursor/UI: SVG de Lucide incrustados (sin dependencia externa).
- Aún pendiente de balance fino para ~2h de partida (ajustar en `CFG`).
