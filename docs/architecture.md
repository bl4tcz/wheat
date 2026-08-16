# Arquitectura

Cómo encaja cada pieza. Las reglas que no se pueden romper están en
[`AGENTS.md`](../AGENTS.md); esto es el mapa para orientarse.

---

## Arranque

```
index.html  →  src/main.js  →  Assets.load()  →  startGame()  →  init()  →  loop()
```

`Assets.load()` intenta cargar los `.glb` de `public/assets/models/`. No están
en el repositorio a propósito: cada slot que falta se queda en `null` y el juego
usa su modelo procedural. Por eso `main.js` arranca el juego tanto si la carga
va bien como si falla.

`init()` (en `game.js`) monta escena, cámara, renderer, luces y terreno, y luego
va pidiendo su parte a cada sistema: `createFarm`, `createScenery`,
`createMachines`, `createAiming`, `createStatus`, `createPanels`. Publica
`window.__harness` y entra en el bucle.

`game.js` sostiene el estado de la partida (oro, edad, mejoras, entrega en
curso), las acciones del jugador (`doWork`, colocar y quitar máquinas) y el
orden en que se llaman los sistemas. Lo que ya no hace es construir el mundo ni
dibujar el HUD: eso vive en sus módulos, y por eso cabe en 300 líneas.

## El bucle

`loop(now)` en `game.js`, un solo `requestAnimationFrame`, con `dt` recortado a
50 ms para que una pestaña que vuelve del fondo no dé un salto:

1. movimiento del jugador y colisiones
2. crecimiento del trigo y trabajo en curso
3. balanceo de cámara y viewmodel
4. simulación por tics: máquinas, venta automática, entrega del Rey, edad
5. apuntado (raycast al centro de la pantalla) y borrado mantenido
6. *(fuera del `if`, siempre)* humo, cintas, partículas, viento, antorchas y
   `for (const a of ambience) a.update(clock, dt)`
7. `updateAudio(dt)`, `syncHUD()`, `composer.render()`

Del punto 6 en adelante corre también con la partida en pausa: por eso las
nubes siguen moviéndose detrás de un modal y la escena no se congela mientras
lees una carta.

`ambience` es la lista de todo lo que sólo necesita saber qué hora es. Un
sistema nuevo de ambiente se apunta ahí y no toca nada más.

## Render

```
escena → RenderPass → UnrealBloomPass → ColorGradeShader → GammaCorrection → pantalla
```

- **Resolución interna baja.** `createPixelRenderer()` llama a
  `setSize(w, h, false)`: el búfer va a 640×360 (altura de `STYLE.render.height`,
  ancho según el aspecto real) y el CSS lo estira con
  `image-rendering: pixelated`. El escalado por vecino más cercano es el efecto,
  no un accidente.
- **Sombreado toon.** `toonMaterial()` usa `MeshToonMaterial` con un mapa de
  gradiente de tres escalones generado como `DataTexture` con filtro Nearest.
- **Sombras duras.** `BasicShadowMap`, mapa de 1024, y sólo la luna proyecta.
- **Gamma al final.** El composer trabaja en lineal; el último pase es el que
  escribe en sRGB. Si añades un pase, va **antes** del de gamma.

## Luz

`buildNightRig()` deja la escena en noche: hemisférica tenue, direccional de
luna (la única que proyecta sombra) y niebla. Las luces puntuales son las 8
antorchas de la valla, el hogar de la casa y hasta 4 de máquina: **13 en
total**, y ese es el presupuesto. Todo lo demás que brilla —ventanas, brasas,
luciérnagas, trigo maduro— es material emisivo que enciende el bloom, y eso no
cuesta ninguna luz.

## Mundo

Todo se genera con `makeRng(semilla)`, así que la granja es idéntica en cada
partida.

- **Terreno** (`world/terrain.js`): malla con altura por ruido en capas. Una
  máscara de "llanura" aplana la granja, el patio de la casa, el camino y la
  aldea — el relieve es paisaje, no obstáculo. `terrain.heightAt(x,z)` es la
  fuente de verdad para posar cualquier cosa en el suelo.
- **Granja** (`world/farm.js`): rejilla de `CFG.grid × CFG.grid` parcelas de
  `CFG.tile` metros, con el estado de cada una y su mata de trigo. Anillos
  concéntricos de dureza creciente: cuanto más lejos del centro, más cuesta
  arar. `worldXZ(i,j)` traduce índice de parcela a coordenadas del mundo.
- **Edificios** (`world/cottage*.js`, `homestead`, `village`, `castle`):
  arquitectura de entramado de madera al estilo de la Colonia Tovar, a escala
  real respecto al jugador. Las casas lejanas usan un nivel de detalle
  simplificado; con el detalle completo la aldea costaba unos mil draw calls.
- **Vegetación y criaturas**: sprites 2D. Plantas en cruz (dos planos que se
  cruzan, se ven bien desde cualquier ángulo); árboles, animales y bichos en un
  quad que gira hacia la cámara. Las normales apuntan arriba a propósito: así la
  luz de la luna les llega igual al girar y no se oscurecen de perfil.
- **Viento** (`world/wind.js`): balanceo inyectado en el vertex shader vía
  `onBeforeCompile`, compartiendo un único uniform de tiempo. Coste en CPU: cero.
  Con `customProgramCacheKey` para que Three no recompile de más.
- **Colisiones** (`world/obstacles.js`): círculos con empuje hacia fuera. Casa,
  pozo y máquinas se registran ahí; ni el jugador ni los animales los atraviesan.

## Dibujo procedural (`src/art/`)

El pixel art se pinta sobre canvas pequeños (de 8 a 88 px) y se pasa a textura con
filtro Nearest. Las texturas se generan en gris claro y el color lo pone el
tinte del material: así el mismo dibujo sirve para las cuatro durezas de suelo,
y evita el error de multiplicar textura oscura por color oscuro y obtener negro.
`addOutline()` añade el contorno negro de un píxel que separa las figuras del
fondo nocturno.

## Máquinas y trabajo

`game/machines.js` lleva la vida de cada máquina: colocarla (con su colisión, su
humo y su luz de horno), quitarla (devolviendo el oro), simular un tic y animar
lo que gira. Todas sacan y dejan en el mismo depósito, así que no hay que
conectar nada entre ellas: la cinta del molino a la panadería es decorativa.

`game/aiming.js` lanza un rayo desde el centro de la pantalla cada cuadro y de
ahí sale todo lo que el jugador ve: el cursor, el texto de acción, la
herramienta en la mano y los cuadros resaltados. `game/rates.js` reúne, como
funciones puras, todo lo que las mejoras cambian.

## Interfaz

El esqueleto del HUD está en `index.html` y los estilos en `src/style/hud.css`;
`game.js` lo maneja por `id`. Pixel art rígido: `Press Start 2P` y `VT323`, sin
suavizado de fuente, sin radios, bordes negros gruesos y sombras sin desenfoque.

- `ui/hud.js` — avisos, números que suben, cursor, texto de acción y ficha de
  máquina. No sabe nada del estado de la partida.
- `ui/status.js` — marcadores permanentes: oro, años de vida, herencia y la
  barra de la entrega al Rey.
- `ui/panels.js` — portada, tutorial, taller, carta del Rey, relato y elección
  de mejora. Sólo puede haber una abierta a la vez y todas paran la partida;
  este módulo lleva la cuenta. La carta reintenta abrirse si pilla otra
  ventana abierta, para no pisarse con ella.
- `ui/tutorial.js` recorre cinco partes del HUD, las enmarca y las explica. Vive
  **fuera** de `#hud` porque `#hud` no recibe clics.

## Audio

`audio.js` sintetiza música y efectos con WebAudio si no hay archivos en
`public/assets/audio/`. El contexto se crea con el primer clic, como exigen los
navegadores.

## Arnés de pruebas

- `tests/` — contratos que se leen del código, sin navegador (rápido).
- `src/harness.js` — publica `window.__harness.snapshot()` con cuadros dibujados,
  draw calls, triángulos, objetos, luces y estado de partida. Envuelve
  `renderer.render` para contar sólo la pasada de la escena: los pases de
  posprocesado pisan los contadores de Three y darían "1 draw call".
  También expone `debug.addCoins()` y `debug.focusFarm()`, atajos para que la
  prueba llegue en segundos a partes que jugando costarían minutos.
- `tools/smoke.mjs` — sirve `dist/`, abre Chrome (o Edge) ya instalado con
  `playwright-core`, juega los primeros pasos y guarda `artifacts/smoke.png`.
- `tools/verify.mjs` — encadena todo detrás de `npm run check`.
