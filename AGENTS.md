# AGENTS.md — cómo trabajar en este repositorio

Contrato para cualquier agente (Claude Code, Cursor, Copilot, Codex…) que toque
este proyecto. Léelo entero antes del primer cambio: el juego tiene reglas que
no se deducen leyendo el código, y romperlas **no produce ningún error** — sólo
un juego que se ve mal.

Las reglas de este proyecto están en un solo sitio, compartidas con cualquier
otro agente:

@AGENTS.md

Las reglas de código completas están en el §7 de ese archivo, y el §8 dice
quién vigila cada una. Resumen de lo que no se negocia:

1. Antes de atacar un plan, la historia va escrita primero en `docs/stories/`
   siguiendo su plantilla (§0). No hay código sin historia.
2. `npm run check` en verde antes de dar nada por terminado. Si el cambio se ve
   o se juega, `npm run check:full`.
3. Three.js está clavado en r128: la API moderna no falla, se ignora en
   silencio.
4. Módulos de 300 líneas como mucho, export por nombre, sin clases: el estado
   vive en fábricas `createAlgo()`.
5. Todo en español, y en la interfaz sin palabras raras.
6. Regla nueva, prueba nueva. Si no se puede automatizar, dilo.


---

## 0. Antes de atacar un plan

El **primer paso de todo agente antes de tocar código** es escribir en
`docs/stories/` la historia que va a atacar, siguiendo la plantilla de
[`docs/stories/README.md`](docs/stories/README.md), y recién después proceder.

- **La historia es el plan.** No existe código sin historia escrita primero:
  narrativa, criterios de aceptación (cada regla nueva con su contrato),
  casos límite y la tabla de estimación. Si la historia ya existe en
  `docs/stories/`, se lee primero y se actualiza su estado en la cabecera.
- **Estimación antes de empezar.** La tabla de la historia se completa con
  `Est. hours` cargado y `Started` anotado antes del primer cambio de código;
  `Finished` y `Actual hours` se rellenan al terminar. Una historia no cierra
  con la tabla incompleta.
- **Si el criterio resulta irreal**, se edita la historia (dejando constancia)
  antes de desviarse: nunca se implementa algo distinto a lo escrito sin que
  quede registrado en el archivo.
- **La historia describe comportamiento, no implementación.** Dónde vive cada
  número o texto se decide al implementar (ver §7.4), no se adelanta aquí.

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

Juego incremental *cozy* en primera persona. Eres un aldeano: aras,
siembras y recoges trigo, compras máquinas de vapor que trabajan solas y cumples
las cuotas del Rey.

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

`npm run smoke` juega los primeros minutos en un Chrome de verdad (arranca,
salta el tutorial, cierra la carta del Rey, ara una parcela, compra y coloca
una cosechadora, la desarma) y deja una captura en `artifacts/smoke.png`.
Míralas: es la forma más rápida de ver si un cambio visual salió como
esperabas. No descarga navegadores: usa el Chrome o el Edge ya instalados.

---

## 4. Mapa del repositorio

```
index.html          sólo el esqueleto del HUD y los modales. El juego los
                    maneja por id.
src/
  main.js           entrada: carga assets opcionales y arranca
  game.js           bucle, estado de la partida y cómo se conectan los sistemas
  config.js         CFG: precios, ritmos y tamaños del mundo
  assets.js         GLTF y texturas opcionales; si faltan, respaldo procedural
  audio.js          música generativa y efectos (WebAudio)
  harness.js        window.__harness: diagnóstico para tools/smoke.mjs
  style/            STYLE (números visuales), PALETTE (colores), hud.css
  render/           renderer pixelado, posprocesado, gradiente toon
  materials/        material toon compartido
  lighting/         rig nocturno y antorchas
  sky/              cielo, estrellas, luna, estrellas fugaces, nubes
  world/            terreno, granja, paisaje, edificios, vegetación, animales,
                    bichos con nombre, colisiones, ruido con semilla
  game/             reglas: máquinas, apuntado, tarifas, textos
  view/             viewmodel (la mano y las herramientas)
  art/              dibujo procedural de pixel art sobre canvas
  vfx/              partículas 2D, luciérnagas, humo
  ui/               iconos, HUD, marcadores, paneles, taller, tutorial
tests/              contratos verificables (node --test)
tools/              verify, smoke, servidor estático, localizador de navegador
docs/architecture.md  cómo encaja cada sistema, con detalle
```

Regla de sitio: **lo nuevo va en un módulo nuevo** dentro de la carpeta que le
toca. `game.js` sólo conecta sistemas; no es donde se escriben.

En `docs/stories/` vive el plan del juego: la épica 00 y las historias 01–17
describen el rework de producción física (cintas de verdad y fin del depósito
común), casi todo ya implementado. **Antes de atacar un cambio, se escribe ahí
la historia (§0)** siguiendo la plantilla de `docs/stories/README.md`, y se
consultan las historias que tocan lo mismo antes de tocar máquinas o economía.

### Cómo añadir una máquina nueva (toca ocho sitios y ninguno avisa)

1. `config.js` → `CFG.mach.<tipo>` (precio) y `MACHINE_RADIUS.<tipo>` (colisión)
2. `game/definitions.js` → `machDef` (ficha del taller), `MACHINE_INFO` (ficha
   al apuntarla) y `MACHINE_NAMES` (avisos)
3. `world/machine-mesh.js` → su rama en `makeMachineMesh`
4. `game/machines.js` → `canPlace`, `coverage` y `rate`
5. `ui/panels.js` → la cadena de desbloqueo del taller (un tipo nuevo cae en el
   último caso y exige tener un molino)

Falta uno y no salta ningún error: sin precio, `coins -= undefined` deja el oro
en `NaN` para el resto de la partida. `npm test` cruza esas tablas y lo caza.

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

**Sólo hay una ventana abierta a la vez** y todas pausan al jugador — la
granja sigue trabajando de fondo (historia 26): la pausa congela la mano y la
mira, nunca las máquinas. Quien las abre y cierra es `src/ui/panels.js`, que
lleva la cuenta: si dos se pisan, el jugador se queda sin control y sin
entender por qué. (La excepción es el modal de final, `#end`, que abre
`ui/status.js` porque ya no hay partida a la que volver.)

**El HUD ignora el ratón** (`#hud { pointer-events: none }`) para no tapar la
mira. Los dos botones que viven dentro —`#catBtn` y `#muteBtn`— lo recuperan a
mano en el CSS. Un botón nuevo ahí dentro sin `pointer-events:auto` queda
muerto sin ningún síntoma.

**Los números visuales viven en `src/style/settings.js`** y los colores en
`palette.js`. Nadie define su propio FOV ni su propio tamaño de sombra. Leer
`STYLE.algo.inexistente` devuelve `undefined` sin quejarse y el efecto
desaparece. → `tests/settings-contract.test.mjs`

**El pase de corrección gamma es siempre el último** del composer: la cadena
trabaja en lineal y sólo el último pase escribe en sRGB. Sin él todo sale
lavado. → `tests/render-invariants.test.mjs`

**Presupuesto de luces puntuales: 13.** Three compila un bucle por luz dentro
de cada shader; pasado el presupuesto los cuadros se desploman sin que nada dé
error. Son 8 antorchas (`STYLE.torch.count`) + 1 hogar (`world/homestead.js`) +
4 de máquina (`STYLE.limits.machineLights`). Todo lo demás que brilla se hace
con material emisivo + bloom, que no cuesta ninguna luz. Las luces puntuales
sólo se crean en esos tres módulos: una añadida en cualquier otro sitio no
aparece en ninguna cuenta.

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
- **`window.__harness` sólo existe con `?harness=1`** en la URL. Es lo que usa
  la prueba de humo para mirar dentro (cuadros dibujados, draw calls, estado de
  la partida) y para saltarse esperas. La partida normal no lo lleva.
- **`STYLE.night.dayMode` sólo cambia el rig de luces**: el cielo, la luna y la
  niebla siguen siendo nocturnos.

---

## 7. Reglas de código

Esto es la lista completa. Lo que no está aquí, no es regla: si tu forma de
trabajar habitual dice otra cosa (escribir en inglés, 200 líneas por archivo,
una clase por concepto), **manda este archivo**.

### 7.1 Forma de un módulo

- **Exporta por nombre. Nunca `export default`.** Así el mismo nombre se busca
  igual en todo el repositorio. *(lo vigila el lint)*
- **No hay clases.** El estado vive en el cierre de una fábrica: una función
  `createAlgo(...)` que construye lo suyo y devuelve un objeto con lo que se
  puede hacer desde fuera. Hay 35 así y ninguna clase. *(lo vigila el lint)*
- **Un archivo, una responsabilidad.** Lo normal es un solo `export`; varios
  sólo cuando son piezas de lo mismo (`art/building-art.js` exporta sus seis
  texturas de edificio).
- **Los argumentos van en un objeto de opciones** en cuanto pasan de dos:
  `createTerrain(scene, {size, segments, flatness, carve, map, color})`, no
  siete parámetros sueltos que hay que contar para leer una llamada.
- **Nada de `async`/`await` ni promesas dentro del juego.** El único `await` del
  proyecto está en `assets.js`, esperando a los modelos opcionales antes de
  arrancar. El bucle es síncrono de principio a fin.
- **`try/catch` sólo donde el navegador puede negarse**: pointer lock
  (`game.js`), el contexto de audio (`audio.js`) y `localStorage`
  (`game/autoguardado.js` — modo privado o cuota llena: se juega sin guardar).
  No se usa para tapar errores propios: si algo falla, que se vea.

### 7.2 Sistemas que se actualizan cada cuadro

- Lo que sólo necesita saber qué hora es se apunta a `ambience` y expone
  **`update(segundos, dt)`** — en ese orden. Es el contrato que comparten cielo,
  luna, agua, luciérnagas y nubes; darle la vuelta hace que todo se mueva a
  destiempo sin dar ningún error.
- Los sistemas con más estado (ganado, bichos, aldea) se actualizan a mano desde
  el bucle y cada uno tiene su firma.

### 7.3 Nombres

| Qué | Cómo | Ejemplo |
| --- | --- | --- |
| Archivos | minúsculas con guiones | `animal-herd.js` |
| Funciones y variables | camelCase | `sweepCoverage` |
| Constantes de módulo | MAYÚSCULAS con guión bajo | `FLEE_DISTANCE` |
| Fábricas | `createAlgo` | `createMachines` |
| Constructores de malla | `buildAlgo` / `makeAlgo` | `buildCottage` |
| Tablas de datos exportadas | como ya se llaman | `CFG`, `STYLE`, `PALETTE` |

*(el lint vigila camelCase; una prueba vigila los nombres de archivo)*

### 7.4 Números y textos

- **Ningún número mágico suelto.** Si es visual va a `style/settings.js`; si es
  de juego, a `config.js`; si sólo lo usa un módulo, a una constante con nombre
  en su cabecera.
- **Ningún texto del jugador escrito donde caiga.** Van en
  `game/definitions.js`, salvo los avisos cortos de una sola acción.
- **En la interfaz se escribe como se habla.** Nada de "siega" ni "trilladora":
  recoger, sembrar, arar, cosechadora. Si el jugador tiene que buscar una
  palabra en el diccionario, la palabra está mal elegida.

### 7.5 Comentarios

- **En español, y explican el porqué.** El qué ya se lee en el código.
- Si algo parece raro y tiene un motivo, ese motivo va escrito: es la única
  defensa contra que el siguiente lo "arregle" y vuelva a romperlo. Casi todas
  las trampas del §6 están escritas así en el código.
- Nada de comentarios que repiten la línea de abajo, ni bloques de código
  comentado: para eso está el historial de git.

### 7.6 Lo que no se hace

- `console.log`, `debugger`, `alert` *(lint y contratos)*
- `var` *(lint)*; `let` sólo si de verdad se reasigna *(lint)*
- `require()` / `module.exports`: módulos ES nativos, sin transpilar *(contratos)*
- tabuladores; se indenta con dos espacios *(lint)*
- dependencias nuevas en tiempo de ejecución: `three` es la única
- pasar de **300 líneas** en cualquier archivo de `src/`, `index.html`, el CSS o
  el propio arnés *(contratos)*. Si no cabe, se parte el archivo; el techo no se
  sube.

### 7.7 Y una excepción

`game.js` está escrito en un estilo muy comprimido, de varias sentencias por
línea. Es anterior al resto y se queda así: al editarlo, respétalo y no lo
reformatees entero, o el diff se vuelve ilegible y no hay quien lo revise.

---

## 8. Qué vigila cada comando

Ninguna regla vale si nadie la comprueba. Este es el reparto real:

| Vigila | Reglas |
| --- | --- |
| `npm run lint` | export por nombre · sin clases · sin `var` · `const` si no se reasigna · camelCase · sin tabuladores · sin `console.log`/`debugger`/`alert` · variables e imports muertos · `==` sospechosos |
| `npm test` | ids y clases del HUD · pasos del tutorial · claves de `STYLE` y `PALETTE` · API de r128 · determinismo del mundo · orden del posprocesado · presupuesto de luces · filtrado de texturas · tablas de máquinas · tarifas · imports (existencia y mayúsculas) · módulos huérfanos · nombres de archivo · techo de 300 líneas · módulos ES |
| `npm run smoke` | que el juego arranque, dibuje y se deje jugar: tutorial, carta del Rey, arar, comprar, colocar, desarmar · techo de draw calls y de luces · suelo de cuadros por segundo · cero errores de JavaScript |
| Nadie — queda en ti | que cada cambio ataque una historia escrita en `docs/stories/` (§0) con su estimación completa · que los comentarios expliquen el porqué · que los textos suenen a criollo · que los números vayan a `STYLE`/`CFG` · que cada archivo tenga una sola responsabilidad |

Si añades una regla nueva, **añade también quién la vigila**. Una regla escrita
sólo aquí se incumple en tres cambios; y si no se puede automatizar, ponla en la
última fila para que nadie crea que hay una red que no existe.

---

## 9. Cómo verificar un cambio, según lo que tocaste

| Tocaste… | Comprueba con |
| --- | --- |
| lógica, imports, ajustes | `npm run check` |
| algo que se ve o se juega | `npm run check:full` y mira `artifacts/smoke.png` |
| el HUD (`index.html` o `hud.css`) | `npm test` caza ids y clases; la captura enseña el resto |
| rendimiento | la prueba de humo imprime draw calls, triángulos y cuadros |


---

## 10. Publicar

Sitio estático puro: `npm run build` genera `dist/`. `vite.config.js` usa
`base:'./'`, así que los assets resuelven en cualquier ruta.

En Vercel: framework **Vite**, build `npm run build`, salida `dist`. No hace
falta `vercel.json`. Sirve por HTTPS, así que el pointer lock funciona.
