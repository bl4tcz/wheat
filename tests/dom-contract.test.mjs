import test from 'node:test';
import assert from 'node:assert/strict';
import { matchAll, readHtml, sourceFiles } from './helpers/project.mjs';

/* El HUD vive en index.html y el juego lo maneja por id. Es el punto donde más
   fácil se rompe todo: se renombra un id en el HTML, el juego sigue
   compilando, y el fallo sólo aparece al abrir el navegador. */
const html = readHtml();
const files = sourceFiles();

const htmlIds = matchAll(html, /\sid="([A-Za-z0-9_-]+)"/g);
const idSet = new Set(htmlIds);

function referencesIn(pattern) {
  const found = [];
  for (const file of files) {
    for (const id of matchAll(file.code, pattern)) found.push({ id, path: file.path });
  }
  return found;
}

test('index.html no repite ningún id', () => {
  const seen = new Set();
  const duplicated = htmlIds.filter((id) => (seen.has(id) ? true : (seen.add(id), false)));
  assert.deepEqual(duplicated, [], `ids repetidos en index.html: ${duplicated.join(', ')}`);
});

test('todo getElementById apunta a un id que existe en index.html', () => {
  const missing = referencesIn(/getElementById\(\s*['"]([A-Za-z0-9_-]+)['"]\s*\)/g)
    .filter(({ id }) => !idSet.has(id))
    .map(({ id, path }) => `${path} → #${id}`);
  assert.deepEqual(missing, [], `ids que el juego busca y el HTML no tiene:\n  ${missing.join('\n  ')}`);
});

test('todo querySelector de id apunta a un id que existe en index.html', () => {
  const missing = referencesIn(/querySelector(?:All)?\(\s*['"]#([A-Za-z0-9_-]+)['"]/g)
    .filter(({ id }) => !idSet.has(id))
    .map(({ id, path }) => `${path} → #${id}`);
  assert.deepEqual(missing, [], `selectores rotos:\n  ${missing.join('\n  ')}`);
});

/* Cada paso del tutorial enmarca un trozo del HUD por id; si ese id desaparece
   el paso se salta en silencio y el jugador nuevo se queda sin explicación. */
test('cada paso del tutorial apunta a un id que existe', () => {
  const missing = referencesIn(/target:\s*['"]([A-Za-z0-9_-]+)['"]/g)
    .filter(({ id }) => !idSet.has(id))
    .map(({ id, path }) => `${path} → #${id}`);
  assert.deepEqual(missing, [], `pasos del tutorial sin destino:\n  ${missing.join('\n  ')}`);
});

test('el tutorial conserva sus controles', () => {
  for (const id of ['tutorial', 'tuBox', 'tuCard', 'tuTitle', 'tuText', 'tuStep', 'tuNext', 'tuSkip']) {
    assert.ok(idSet.has(id), `falta #${id} en index.html`);
  }
});

/* #tutorial recibe clics; dentro de #hud no los recibiría (pointer-events:none)
   y el botón Skip dejaría de funcionar sin dar ningún error. */
test('los modales viven fuera del #hud', () => {
  const hudStart = html.indexOf('<div id="hud"');
  const hudEnd = html.indexOf('<div class="flash', hudStart);
  const hud = html.slice(hudStart, hudEnd);
  for (const id of ['tutorial', 'catalog', 'letter', 'choice', 'gate', 'story']) {
    assert.ok(!hud.includes(`id="${id}"`), `#${id} está dentro de #hud: no recibirá clics`);
  }
});
