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

## Estructura
```
legado-del-viejo/
├─ index.html            HUD + interfaz (DOM) y estilos
├─ src/
│  ├─ main.js            entrada: carga assets y arranca
│  ├─ game.js            juego completo (escena, loop, jugabilidad)
│  ├─ assets.js          AssetManager: GLTF + texturas (con respaldo procedural)
│  ├─ audio.js           AudioManager: música (archivo o generativa) + SFX
│  ├─ style/             STYLE (ajustes visuales) y PALETTE (colores)
│  ├─ render/            renderer pixelado, posprocesado (bloom + grading)
│  ├─ materials/         material toon compartido
│  ├─ textures/          filtrado Nearest para texturas de pixel art
│  ├─ sky/               cielo nocturno en bandas y estrellas
│  ├─ lighting/          rig nocturno y antorchas
│  ├─ vfx/               sprites 2D de partículas (billboard, 12 fps)
│  └─ config (CFG dentro de game.js)   valores de jugabilidad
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
Todos los números de jugabilidad (economía, cuotas, durezas de tierra,
duración de la partida, mejoras) están en el objeto `CFG` y en `upDef` al
inicio de `src/game.js`.

## Tuneo del estilo gráfico
El look retro (low-poly + pixel + noche) se controla desde dos archivos:
- `src/style/settings.js` — resolución interna del render, FOV, escalones de
  sombreado toon, tamaño de textura y número de colores, intensidades de luz,
  bloom, grading, VFX, antorchas y balanceo de cámara.
- `src/style/palette.js` — la paleta: entorno frío/desaturado arriba,
  elementos interactivos cálidos/saturados abajo.

`STYLE.night.dayMode = true` devuelve la iluminación diurna original
manteniendo el resto del estilo (pixelado, toon, UI de pixel art).

## Notas
- El juego está escrito para la API de Three r128; por eso el package fija
  `three@0.128.0`. Si actualizas Three, revisa `outputEncoding`/`sRGBEncoding`
  (renombrados a `outputColorSpace` en versiones nuevas).
- Iconos de cursor/UI: SVG de Lucide incrustados (sin dependencia externa).
- Aún pendiente de balance fino para ~2h de partida (ajustar en `CFG`).
