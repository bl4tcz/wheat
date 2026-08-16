import { readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
export const SRC = join(ROOT, 'src');

/** Ruta relativa a la raíz, siempre con barras normales (Windows incluido). */
export const rel = (absolute) => relative(ROOT, absolute).split(sep).join('/');

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
}

/** Todos los módulos del juego, con su código ya leído. */
export function sourceFiles() {
  return walk(SRC)
    .filter((file) => file.endsWith('.js'))
    .map((file) => ({ path: rel(file), abs: file, code: readFileSync(file, 'utf8') }));
}

export function readHtml() {
  return readFileSync(join(ROOT, 'index.html'), 'utf8');
}

export function readCss() {
  return readFileSync(join(ROOT, 'src', 'style', 'hud.css'), 'utf8');
}

export function readJson(name) {
  return JSON.parse(readFileSync(join(ROOT, name), 'utf8'));
}

/* Quita sólo los comentarios. Es lo que hay que usar cuando la búsqueda mira
   DENTRO de las cadenas: ids del HUD, rutas de import, nombres de clase. */
export function stripComments(code) {
  return code
    .replace(/\/\*[\s\S]*?\*\//g, ' ')
    .replace(/(^|[^:])\/\/[^\n]*/g, '$1 ');
}

/* Quita comentarios y además vacía las cadenas. Para buscar patrones
   prohibidos: si no, un comentario que menciona Math.random hace fallar la
   prueba y el arnés pierde toda la credibilidad.
   Ojo: esto también vacía 'mi-id', así que NO sirve para buscar literales. */
export function stripNoise(code) {
  return stripComments(code)
    .replace(/`(?:\\.|[^`\\])*`/g, '``')
    .replace(/'(?:\\.|[^'\\\n])*'/g, "''")
    .replace(/"(?:\\.|[^"\\\n])*"/g, '""');
}

/** Todas las coincidencias del grupo 1 de una expresión regular global. */
export function matchAll(code, regex) {
  return [...code.matchAll(regex)].map((m) => m[1]);
}

/** Importaciones de un módulo: `from '...'` y `import '...'` a secas. */
export function importsOf(source) {
  const code = stripComments(source);
  const specifiers = [];
  for (const match of code.matchAll(/\bfrom\s*['"]([^'"]+)['"]/g)) specifiers.push(match[1]);
  for (const match of code.matchAll(/\bimport\s*['"]([^'"]+)['"]/g)) specifiers.push(match[1]);
  return specifiers;
}

/** Comprueba que el nombre existe en disco con exactamente esas mayúsculas.
    Windows y macOS no distinguen, pero el servidor que sirve el build sí. */
export function existsCaseSensitive(absolute) {
  const dir = dirname(absolute);
  const name = absolute.split(sep).pop();
  try {
    return readdirSync(dir).includes(name);
  } catch {
    return false;
  }
}

/** Grafo de módulos alcanzables desde una entrada, siguiendo imports relativos. */
export function reachableFrom(entryAbs) {
  const seen = new Set();
  const pending = [entryAbs];
  while (pending.length) {
    const file = pending.pop();
    if (seen.has(file)) continue;
    seen.add(file);
    let code;
    try {
      code = readFileSync(file, 'utf8');
    } catch {
      continue;
    }
    for (const specifier of importsOf(code)) {
      if (!specifier.startsWith('.')) continue;
      pending.push(resolve(dirname(file), specifier));
    }
  }
  return seen;
}
