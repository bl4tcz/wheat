import test from 'node:test';
import assert from 'node:assert/strict';
import { matchAll, readCss, readHtml, sourceFiles, stripComments } from './helpers/project.mjs';
import { TUTORIAL } from '../src/ui/tutorial-steps.js';

/* El HUD vive en index.html y el juego lo maneja por id y por clase. Es el
   punto donde más fácil se rompe todo: se renombra un id en el HTML, el juego
   sigue compilando, y el fallo sólo aparece al abrir el navegador. */
const html = readHtml();
const css = readCss();
/* Sólo se quitan los comentarios: aquí se busca dentro de las cadenas. */
const files = sourceFiles().map((file) => ({ ...file, code: stripComments(file.code) }));

const htmlIds = matchAll(html, /\sid=["']([A-Za-z0-9_-]+)["']/g);
const idSet = new Set(htmlIds);

function referencesIn(pattern) {
  const found = [];
  for (const file of files) {
    for (const id of matchAll(file.code, pattern)) found.push({ id, path: file.path });
  }
  return found;
}

const report = (list) => list.map(({ id, path }) => `${path} → #${id}`);

test('index.html no repite ningún id', () => {
  const seen = new Set();
  const duplicated = htmlIds.filter((id) => (seen.has(id) ? true : (seen.add(id), false)));
  assert.deepEqual(duplicated, [], `ids repetidos en index.html: ${duplicated.join(', ')}`);
});

/* Casi todo el HUD se pide con el atajo `el('...')` que definen los módulos de
   ui/; buscar sólo getElementById dejaba fuera cuatro de cada cinco ids. */
test('todo id que el juego busca existe en index.html', () => {
  const missing = [
    ...referencesIn(/getElementById\(\s*['"]([A-Za-z0-9_-]+)['"]\s*\)/g),
    ...referencesIn(/\bel\(\s*['"]([A-Za-z0-9_-]+)['"]\s*\)/g),
  ].filter(({ id }) => !idSet.has(id));
  assert.deepEqual(report(missing), [], `ids que el juego busca y el HTML no tiene:\n  ${report(missing).join('\n  ')}`);
});

/* Vale cualquier selector que empiece por id, incluido `#agebar>i`. */
test('todo querySelector de id apunta a un id que existe en index.html', () => {
  const missing = referencesIn(/querySelector(?:All)?\(\s*['"]#([A-Za-z0-9_-]+)/g)
    .filter(({ id }) => !idSet.has(id));
  assert.deepEqual(report(missing), [], `selectores rotos:\n  ${report(missing).join('\n  ')}`);
});

/* Cada paso del tutorial enmarca un trozo del HUD por id; si ese id desaparece
   el paso se salta en silencio y el jugador nuevo se queda sin explicación. */
test('cada paso del tutorial apunta a un id que existe', () => {
  const missing = TUTORIAL.filter((step) => !idSet.has(step.target)).map((step) => `#${step.target}`);
  assert.deepEqual(missing, [], `pasos del tutorial sin destino: ${missing.join(', ')}`);
});

test('el tutorial conserva sus controles', () => {
  for (const id of ['tutorial', 'tuBox', 'tuCard', 'tuTitle', 'tuText', 'tuStep', 'tuNext', 'tuSkip']) {
    assert.ok(idSet.has(id), `falta #${id} en index.html`);
  }
});

/* Las clases se escriben desde JS y se definen en el CSS: renombrar una es tan
   silencioso como renombrar un id, y deja el HUD sin enseñar lo que pasa. */
test('cada clase que el juego enciende está definida en hud.css', () => {
  const used = new Set();
  for (const file of files) {
    for (const call of file.code.matchAll(/classList\.(?:add|remove|toggle)\(([^)]*)\)/g)) {
      for (const name of matchAll(call[1], /['"]([A-Za-z0-9_-]+)['"]/g)) used.add(name);
    }
  }
  const missing = [...used].filter((name) => !new RegExp(`\\.${name}\\b`).test(css) && !html.includes(name));
  assert.deepEqual(missing, [], `clases que el juego usa y el CSS no define:\n  ${missing.join('\n  ')}`);
});

/* #tutorial recibe clics; dentro de #hud no los recibiría (pointer-events:none)
   y el botón Skip dejaría de funcionar sin dar ningún error. */
test('los modales viven fuera del #hud', () => {
  const hudStart = html.indexOf('<div id="hud"');
  assert.ok(hudStart >= 0, 'no se encuentra el #hud en index.html');
  const hud = html.slice(hudStart, closingTag(html, hudStart));
  const modals = matchAll(html, /<div[^>]*class="veil"[^>]*id="([A-Za-z0-9_-]+)"/g);
  for (const id of [...modals, 'tutorial', 'gate']) {
    assert.ok(!hud.includes(`id="${id}"`), `#${id} está dentro de #hud: no recibirá clics`);
  }
});

/* El HUD ignora el ratón para no tapar la mira; los botones que sí viven
   dentro lo recuperan a mano y sin eso quedan muertos sin ningún síntoma. */
test('el HUD deja pasar el ratón y sus botones lo recuperan', () => {
  assert.match(css, /#hud\s*\{[^}]*pointer-events\s*:\s*none/, '#hud debe llevar pointer-events:none');
  assert.match(css, /pointer-events\s*:\s*auto/, 'los botones del HUD necesitan pointer-events:auto');
  for (const id of ['catBtn', 'muteBtn']) {
    assert.ok(new RegExp(`#${id}[^{]*\\{[^}]*pointer-events\\s*:\\s*auto`, 's').test(css)
      || /#(catBtn|muteBtn)[^{]*,[^{]*#(catBtn|muteBtn)[^{]*\{[^}]*pointer-events\s*:\s*auto/s.test(css),
      `#${id} está dentro del HUD y no recupera pointer-events:auto`);
  }
});

/* Cuenta divs de apertura y cierre desde el inicio de la etiqueta. */
function closingTag(source, start) {
  let depth = 0;
  const tags = [...source.slice(start).matchAll(/<(\/?)div\b/g)];
  for (const tag of tags) {
    depth += tag[1] ? -1 : 1;
    if (depth === 0) return start + tag.index;
  }
  return source.length;
}
