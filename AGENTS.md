# AGENTS.md — cómo trabajar en este repositorio

Contrato para cualquier agente (Claude Code, Cursor, Copilot, Codex…) que toque
este proyecto. Léelo entero antes del primer cambio: el juego tiene reglas que
no se deducen leyendo el código, y romperlas **no produce ningún error** — sólo
un juego que se ve mal.

---

## 1. La regla de oro

```bash
npm run check
```

Ningún cambio se da por terminado hasta que esto sale en verde. Corre lint,
los contratos y el build; tarda unos segundos. Si tocaste algo que se ve o se
juega, corre además la prueba en navegador real:

```bash
npm run check:full
```

No digas "debería funcionar". Aquí se puede comprobar: hazlo.

---

## 2. Qué es esto

Juego incremental *cozy* en primera persona. Eres un aldeano viejo: aras,
siembras y recoges trigo, compras máquinas de vapor que trabajan solas, cumples
las cuotas del Rey y dejas una herencia antes de morir.

- **Stack:** Three.js **r128** + Vite 5, módulos ES nativos. Sin framework, sin
  TypeScript, sin transpilar nada.
- **Estilo:** *boomer shooter* retro (referencia: Guns 'n Goblins). Nocturno,
  bajo poligonaje, texturas de pixel art con filtro Nearest, render interno a
  640×360 escalado con vecino más cercano, bloom y grading.
- **Idioma:** todo en español — comentarios, textos de interfaz y mensajes de
  las pruebas. El jugador es hispanohablante y no técnico: en la interfaz no
  hay palabras raras ("siega", "trilladora" y similares están prohibidas; se
  dice "recoger" y "cosechadora").

## 3. Arrancar

```bash
npm install
npm run dev
```

| Comando | Para qué |
| --- | --- |
| `npm run dev` | servidor de desarrollo con recarga en caliente |
| `npm run build` | bundle de producción en `dist/` |
| `npm run lint` | ESLint: variables muertas, restos de depuración |
| `npm test` | contratos del proyecto (rápido, sin navegador) |
| `npm run smoke` | abre el juego en Chrome de verdad y comprueba que dibuja |
| `npm run check` | lint + contratos + build ← **la puerta** |
| `npm run check:full` | lo anterior + prueba de humo en navegador |

`npm run smoke` deja una captura en `artifacts/smoke.png`. Míralas: es la forma
más rápida de ver si un cambio visual salió como esperabas.

---

## 4. Mapa del repositorio

```
index.html          HUD, modales y TODO el CSS. El juego los maneja por id.
src/
  main.js           entrada: carga assets opcionales y arranca
  game.js           bucle, jugabilidad, cámara, HUD, catálogo, cuotas
  assets.js         GLTF y texturas opcionales; si faltan, respaldo procedural
  audio.js          música generativa y efectos (WebAudio)
  harness.js        window.__harness: diagnóstico para tools/smoke.mjs
  style/            STYLE (todos los números visuales) y PALETTE (colores)
  render/           renderer pixelado, posprocesado, gradiente toon
  materials/        material toon compartido
  lighting/         rig nocturno y antorchas
  sky/              cielo, estrellas, luna, estrellas fugaces
  world/            terreno, granja, casa, aldea, castillo, vegetación,
                    animales, bichos con nombre, colisiones, ruido con semilla
  art/              dibujo procedural de pixel art sobre canvas
  vfx/              sprites 2D de partículas y luciérnagas
  ui/               tutorial
tests/              contratos verificables (node --test)
tools/              verify, smoke, servidor estático, localizador de navegador
docs/architecture.md  cómo encaja cada sistema, con detalle
```

Regla de sitio: **lo nuevo va en un módulo nuevo** dentro de la carpeta que le
toca. `src/game.js` está congelado en tamaño (ver §7) — no crece más.

---

## 5. Reglas duras (cada una tiene una prueba que la vigila)

**No cambies la versión de three.** Está clavada en `0.128.0` sin `^`. Casi
todo lo que un modelo sabe de Three.js es de r150 en adelante y aquí esa API
**no falla, se ignora**: `renderer.outputColorSpace`, `THREE.SRGBColorSpace`,
`texture.colorSpace`, `three/addons/…` no existen en r128. Lo correcto es
`renderer.outputEncoding = THREE.sRGBEncoding`, `texture.encoding` y
`three/examples/jsm/…`. → `tests/three-api.test.mjs`

**El HUD se maneja por id.** Renombrar un `id` en `index.html` compila
perfectamente y rompe el juego en silencio. → `tests/dom-contract.test.mjs`

**Los modales van fuera de `#hud`.** `#hud` tiene `pointer-events:none`; un
botón dentro no recibe clics y no da ningún aviso.

**Los números visuales viven en `src/style/settings.js`** y los colores en
`palette.js`. Nadie define su propio FOV ni su propio tamaño de sombra. Leer
`STYLE.algo.inexistente` devuelve `undefined` sin quejarse y el efecto
desaparece. → `tests/settings-contract.test.mjs`

**El pase de corrección gamma es siempre el último** del composer: la cadena
trabaja en lineal y sólo el último pase escribe en sRGB. Sin él todo sale
lavado. → `tests/render-invariants.test.mjs`

**Presupuesto de luces puntuales: 14.** Three compila un bucle por luz dentro
de cada shader. 8 antorchas + hogar + 4 de máquina es el techo. Todo lo demás
que brilla se hace con material emisivo + bloom, que no cuesta nada.

**Las texturas que se repiten llevan mipmaps + `NearestMipmapNearestFilter`.**
Sin mipmaps, el suelo visto de lejos centellea y se convierte en un damero.
Y nada de filtrado lineal: rompe el pixel art.

**Sólo la luz de la luna proyecta sombra.** Cada luz que proyecta añade una
pasada completa de sombra.

**El mundo se genera con semilla.** `src/world/**` y `src/art/**` usan
`makeRng(semilla)`, nunca `Math.random` ni el reloj: la granja tiene que salir
idéntica en cada partida o ningún fallo visual se puede reproducir. El cielo y
los VFX sí pueden usar azar — son ambiente, no colocación. →
`tests/determinism.test.mjs`

**Criaturas y plantas son sprites 2D, no modelos.** Animales, bichos, árboles,
hierba, flores y trigo son quads con textura de pixel art que giran hacia la
cámara. Sólo el terreno, los edificios, las rocas y las máquinas son 3D. Si
modelas un animal en polígonos, se sale del estilo y del presupuesto.

**Nada de dependencias nuevas en tiempo de ejecución.** `three` es la única, y
así se queda. Herramientas de desarrollo, las justas.

---

## 6. Trampas que ya nos costaron tiempo

- **El panel de vista previa del IDE congela `requestAnimationFrame` y las
  animaciones CSS** entre llamada y llamada: sólo dibuja cuando pides una
  captura. No sirve para ver movimiento, ni colisiones, ni una animación a
  medias. Para eso está `npm run smoke`.
- **Pointer lock necesita HTTPS o localhost** y es asíncrono: la partida no
  arranca en el mismo instante en que cierras el tutorial.
- **Texturas oscuras sobre colores oscuros** dan negro. Las texturas se dibujan
  en gris claro y el color lo pone el tinte del material.
- **Ruido por canal en pixel art** produce moteado magenta al cuantizar. El gris
  se genera con un solo valor para los tres canales.
- **El viewmodel (la mano) usa `MeshBasicMaterial`**: con material iluminado, las
  antorchas cercanas lo queman a blanco.
- **`innerWidth/innerHeight` valen 0** si la pestaña aún no compuso; `pixelSize()`
  tiene un aspecto de respaldo por eso.
- **Los `.glb` y el `.mp3` de `public/assets/` no existen** a propósito: el juego
  usa respaldos procedurales y esos 404 en consola son normales.

---

## 7. Convenciones de código

- Archivos en minúsculas con guiones: `animal-herd.js`, no `AnimalHerd.js`.
  Un módulo, una responsabilidad, un `export` principal.
- **Techo de 260 líneas por módulo.** `src/game.js` es anterior a la regla: no
  se le pide encoger, pero **no puede crecer** (la prueba lo vigila). Lo que
  haya que añadir sale a un módulo nuevo.
- Los comentarios explican **por qué**, no qué. Si algo parece raro y tiene un
  motivo, ese motivo va escrito: es la única defensa contra que el siguiente lo
  "arregle".
- Nada de `console.log`, `debugger` ni `alert` en `src/`.
- `game.js` está escrito en un estilo muy comprimido. Al editarlo, respétalo:
  no lo reformatees entero, el diff se vuelve ilegible.

---

## 8. Cómo verificar un cambio, según lo que tocaste

| Tocaste… | Comprueba con |
| --- | --- |
| lógica, imports, ajustes | `npm run check` |
| algo que se ve o se juega | `npm run check:full` y mira `artifacts/smoke.png` |
| el HUD (`index.html`) | `npm test` caza los ids; la captura enseña el resto |
| rendimiento | la prueba de humo imprime draw calls y triángulos por cuadro |

Si añades una regla nueva al proyecto, **añade la prueba que la vigila** en
`tests/`. Una regla escrita sólo aquí se incumple en tres cambios.

---

## 9. Publicar

Sitio estático puro: `npm run build` genera `dist/`. `vite.config.js` usa
`base:'./'`, así que los assets resuelven en cualquier ruta.

En Vercel: framework **Vite**, build `npm run build`, salida `dist`. No hace
falta `vercel.json`. Sirve por HTTPS, así que el pointer lock funciona.
