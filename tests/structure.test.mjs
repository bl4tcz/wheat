import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, readHtml, reachableFrom, rel, sourceFiles, stripComments } from './helpers/project.mjs';

const files = sourceFiles();
const lines = (code) => code.replace(/\n$/, '').split('\n').length;

const testFiles = () => readdirSync(join(ROOT, 'tests'))
  .filter((name) => name.endsWith('.test.mjs'))
  .map((name) => join(ROOT, 'tests', name));

/* El HTML, el CSS y el propio arnés cuentan igual que el código del juego. */
const ownedAssets = () => [
  'index.html', 'src/style/hud.css',
  'tools/smoke.mjs', 'tools/verify.mjs', 'tools/browser.mjs', 'tools/static-server.mjs',
  'tests/helpers/project.mjs',
].map((path) => ({ path, code: readFileSync(join(ROOT, path), 'utf8') }));

/* Techo por archivo, sin excepciones: ningún archivo del proyecto pasa de 300
   líneas. Lo que no quepa sale a un módulo nuevo de src/<área>/. Un archivo de
   700 líneas no lo lee nadie entero, y el que lo edita a ciegas rompe cosas. */
const MAX_LINES = 300;

test('ningún archivo del proyecto pasa de 300 líneas', () => {
  const tooLong = [...files, ...ownedAssets()]
    .filter((file) => lines(file.code) > MAX_LINES)
    .map((file) => `${file.path}: ${lines(file.code)} líneas`);
  assert.deepEqual(tooLong, [], `archivos demasiado largos, parte en módulos:\n  ${tooLong.join('\n  ')}`);
});

test('los nombres de archivo van en minúsculas con guiones', () => {
  const wrong = files
    .map((file) => file.path.split('/').pop())
    .filter((name) => !/^[a-z0-9]+(-[a-z0-9]+)*\.js$/.test(name));
  assert.deepEqual(wrong, [], `nombres fuera de convención:\n  ${wrong.join('\n  ')}`);
});

/* Un módulo que nadie importa es código que el siguiente agente leerá, copiará
   y mantendrá para nada. O se usa o se borra.
   Cuenta como usado el que tenga prueba propia: escribir el módulo con su
   prueba antes de engancharlo al juego es una forma legítima de trabajar, y un
   módulo probado no es código muerto. */
test('todos los módulos son alcanzables desde src/main.js o desde una prueba', () => {
  const roots = [join(ROOT, 'src', 'main.js'), ...testFiles()];
  const reachable = new Set(roots.flatMap((root) => [...reachableFrom(root)].map(rel)));
  const orphans = files.map((file) => file.path).filter((path) => !reachable.has(path));
  assert.deepEqual(orphans, [], `módulos que nadie importa (bórralos, úsalos o pruébalos):\n  ${orphans.join('\n  ')}`);
});

test('index.html carga el punto de entrada como módulo', () => {
  assert.match(readHtml(), /<script\s+type="module"\s+src="\/src\/main\.js"><\/script>/,
    'el juego entra por src/main.js con type="module"');
});

/* Se buscan sin comentarios: un comentario que diga "no dejes console.log()"
   no puede hacer fallar la prueba, o nadie volvería a fiarse de ella. */
function offendersOf(pattern) {
  const found = [];
  for (const file of files) {
    const line = stripComments(file.code).split('\n').findIndex((text) => pattern.test(text));
    if (line >= 0) found.push(`${file.path}:${line + 1}`);
  }
  return found;
}

test('no quedan restos de depuración en el código', () => {
  const offenders = offendersOf(/\bdebugger\b|\bconsole\.log\(|\balert\(/);
  assert.deepEqual(offenders, [], `restos de depuración:\n  ${offenders.join('\n  ')}`);
});

/* El proyecto usa módulos ES nativos sin transpilar: un require() lo rompe. */
test('todo el código son módulos ES', () => {
  const offenders = offendersOf(/\brequire\(|\bmodule\.exports\b/);
  assert.deepEqual(offenders, [], `CommonJS en un proyecto de módulos ES:\n  ${offenders.join('\n  ')}`);
});
