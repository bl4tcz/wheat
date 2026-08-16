import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { ROOT, existsCaseSensitive, importsOf, readJson, rel, sourceFiles } from './helpers/project.mjs';

const files = sourceFiles();
const pkg = readJson('package.json');
const declared = new Set([...Object.keys(pkg.dependencies ?? {}), ...Object.keys(pkg.devDependencies ?? {})]);

test('cada import relativo apunta a un archivo que existe', () => {
  const broken = [];
  for (const file of files) {
    for (const specifier of importsOf(file.code)) {
      if (!specifier.startsWith('.')) continue;
      const target = resolve(dirname(file.abs), specifier);
      if (!existsSync(target)) broken.push(`${file.path} → ${specifier}`);
    }
  }
  assert.deepEqual(broken, [], `imports rotos:\n  ${broken.join('\n  ')}`);
});

/* Windows no distingue mayúsculas y el servidor de producción sí: un import de
   './Rng.js' funciona en local y devuelve 404 en el despliegue. */
test('cada import relativo respeta mayúsculas y minúsculas del archivo real', () => {
  const wrong = [];
  for (const file of files) {
    for (const specifier of importsOf(file.code)) {
      if (!specifier.startsWith('.')) continue;
      const target = resolve(dirname(file.abs), specifier);
      if (existsSync(target) && !existsCaseSensitive(target)) wrong.push(`${file.path} → ${specifier}`);
    }
  }
  assert.deepEqual(wrong, [], `mayúsculas que no coinciden con el disco:\n  ${wrong.join('\n  ')}`);
});

test('cada import de paquete está declarado en package.json y existe en node_modules', () => {
  const missing = [];
  for (const file of files) {
    for (const specifier of importsOf(file.code)) {
      if (specifier.startsWith('.')) continue;
      const [name, ...subpath] = specifier.split('/');
      if (!declared.has(name)) {
        missing.push(`${file.path} → ${specifier} (no está en package.json)`);
        continue;
      }
      if (!subpath.length) continue;
      const onDisk = join(ROOT, 'node_modules', name, ...subpath);
      if (!existsSync(onDisk)) missing.push(`${file.path} → ${specifier} (esa ruta no existe en el paquete)`);
    }
  }
  assert.deepEqual(missing, [], `dependencias sin declarar o rutas inexistentes:\n  ${missing.join('\n  ')}`);
});

test('el punto de entrada del HTML es el que existe en disco', () => {
  const entry = join(ROOT, 'src', 'main.js');
  assert.ok(existsSync(entry), `falta ${rel(entry)}`);
});
