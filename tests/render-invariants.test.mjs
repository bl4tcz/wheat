import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { STYLE } from '../src/style/settings.js';
import { ROOT, readCss, sourceFiles, stripNoise } from './helpers/project.mjs';

const read = (path) => readFileSync(join(ROOT, path), 'utf8');

/* --- posprocesado ------------------------------------------------------ */

/* El composer trabaja en lineal y sólo el último pase escribe en sRGB: si algo
   se cuela detrás del gamma, la imagen sale lavada y sin ningún error. */
test('la corrección gamma es el último pase del composer', () => {
  const code = read('src/render/post-stack.js');
  const passes = [...code.matchAll(/addPass\(\s*(?:new\s+)?(\w+)/g)].map((m) => m[1]);
  assert.ok(passes.length >= 3, `faltan pases en el composer: ${passes.join(' → ')}`);
  assert.ok(code.includes('GammaCorrectionShader'), 'falta el pase de gamma: sin él todo sale lavado');
  assert.ok(code.includes('ColorGradeShader'), 'falta el grading');
  const gamma = code.match(/const\s+(\w+)\s*=\s*new\s+ShaderPass\(\s*GammaCorrectionShader/);
  assert.ok(gamma, 'el pase de gamma debe asignarse a una variable para poder comprobar su sitio');
  assert.equal(passes.at(-1), gamma[1],
    `el gamma tiene que ser el ÚLTIMO pase; el orden actual es ${passes.join(' → ')}`);
  assert.match(code, new RegExp(`${gamma[1]}\\.renderToScreen\\s*=\\s*true`), 'el último pase debe escribir a pantalla');
});

test('el renderer mantiene el aspecto retro', () => {
  const code = read('src/render/pixel-renderer.js');
  assert.match(code, /antialias:\s*false/, 'el antialias rompe el pixelado');
  assert.match(code, /setPixelRatio\(1\)/, 'con devicePixelRatio > 1 se pierde la baja resolución');
  assert.match(code, /NoToneMapping/, 'el tone mapping filmico apaga el contraste nocturno');
  assert.match(code, /BasicShadowMap/, 'las sombras son duras a propósito');
  assert.match(code, /setSize\([^)]*false\)/, 'el tercer argumento false deja que el CSS escale el canvas');
});

test('el canvas se escala por vecino más cercano', () => {
  assert.match(readCss(), /image-rendering\s*:\s*pixelated/, 'sin esto el upscale sale borroso');
});

/* --- presupuesto de luces --------------------------------------------- */

/* three compila un bucle por luz puntual dentro del shader: pasadas cierta
   cantidad, cada material se recompila y los FPS se desploman. */
test('el número de luces puntuales cabe en el presupuesto', () => {
  const HEARTH = 1;
  const total = STYLE.torch.count + STYLE.limits.machineLights + HEARTH;
  assert.ok(total <= 14, `${total} luces puntuales: pasa de 14 y el renderer se atasca. Usa emisivo + bloom`);
});

test('los ajustes de render se quedan dentro del rango del estilo', () => {
  assert.ok(STYLE.render.height >= 180 && STYLE.render.height <= 480,
    'la resolución interna define el tamaño del píxel: fuera de 180-480 deja de leerse como retro');
  assert.ok(STYLE.render.fov >= 90 && STYLE.render.fov <= 105, 'el FOV de boomer shooter va de 90 a 105');
  assert.ok(STYLE.shading.toonSteps >= 2 && STYLE.shading.toonSteps <= 4, 'más escalones y el sombreado deja de ser plano');
  assert.ok(Number.isInteger(Math.log2(STYLE.render.shadowMapSize)), 'el mapa de sombra debe ser potencia de dos');
  assert.ok(STYLE.render.shadowMapSize <= 2048, 'un mapa grande suaviza el borde y encarece el cuadro');
});

/* --- texturas ---------------------------------------------------------- */

test('las texturas que se repiten llevan mipmaps y filtro Nearest', () => {
  const code = read('src/art/tiling.js');
  assert.match(code, /magFilter\s*=\s*THREE\.NearestFilter/, 'el téxel de cerca tiene que verse cuadrado');
  assert.match(code, /minFilter\s*=\s*THREE\.NearestMipmapNearestFilter/, 'sin mipmaps el suelo centellea en damero');
  assert.match(code, /generateMipmaps\s*=\s*true/, 'sin mipmaps el suelo centellea en damero');
});

/* El posprocesado sí necesita filtrado lineal en sus render targets; lo que no
   puede llevarlo es una textura de la escena. */
test('ninguna textura de la escena usa filtrado lineal', () => {
  const offenders = sourceFiles()
    .filter((file) => !file.path.startsWith('src/render/'))
    .filter((file) => /LinearFilter|LinearMipmap/.test(stripNoise(file.code)))
    .map((file) => file.path);
  assert.deepEqual(offenders, [], `filtrado suavizado (rompe el pixel art):\n  ${offenders.join('\n  ')}`);
});

/* --- sombras ----------------------------------------------------------- */

/* Sólo la luna proyecta: cada luz que proyecta añade una pasada de sombra
   completa. Se buscan las variables que reciben una luz y se mira si alguna
   activa castShadow, en vez de adivinar por el nombre. */
test('sólo la luz de la luna proyecta sombras', () => {
  const casters = [];
  for (const file of sourceFiles()) {
    const code = stripNoise(file.code);
    const lights = new Set(
      [...code.matchAll(/(?:const|let|var)\s+(\w+)\s*=\s*new\s+THREE\.\w*Light\b/g)].map((m) => m[1]),
    );
    for (const [, target] of code.matchAll(/(\w+)\.castShadow\s*=\s*true/g)) {
      if (lights.has(target)) casters.push(`${file.path}: ${target}`);
    }
  }
  assert.ok(casters.length <= 1, `más de una luz proyectando sombra:\n  ${casters.join('\n  ')}`);
});

/* Ninguna luz puntual suelta por el código: el presupuesto se lleva desde
   STYLE, y una luz añadida a mano no aparece en ninguna cuenta. */
test('las luces puntuales salen de los módulos que llevan el presupuesto', () => {
  const ALLOWED = ['src/lighting/torch.js', 'src/world/homestead.js', 'src/game/machines.js'];
  const offenders = sourceFiles()
    .filter((file) => !ALLOWED.includes(file.path))
    .filter((file) => /new\s+THREE\.PointLight/.test(stripNoise(file.code)))
    .map((file) => file.path);
  assert.deepEqual(offenders, [],
    `luces puntuales fuera del presupuesto (usa material emisivo + bloom):\n  ${offenders.join('\n  ')}`);
});
