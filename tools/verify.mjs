import { spawnSync } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { findBrowser } from './browser.mjs';

/* Una sola puerta de entrada: `npm run check`. Si esto sale en verde el cambio
   se puede entregar; si sale en rojo, no. Nada más que recordar. */

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const full = process.argv.includes('--full');

/* Se lanza cada etapa como una línea de shell entera: en Windows npm es un
   .cmd y Node ya no lo ejecuta sin shell. */
const STAGES = [
  { name: 'lint', why: 'variables muertas, imports rotos, restos de depuración', run: 'npm run lint' },
  { name: 'contratos', why: 'ids del HUD, ajustes, API de three, invariantes de render', run: 'npm test' },
  { name: 'build', why: 'el bundle de producción compila', run: 'npm run build' },
];

const SMOKE = { name: 'humo', why: 'el juego arranca y dibuja en un navegador real', run: 'npm run smoke -- --no-build' };

const stages = [...STAGES];
if (full) {
  if (findBrowser()) stages.push(SMOKE);
  else console.log('· sin Chrome ni Edge instalado: se omite la prueba de humo\n');
}

const failed = [];
for (const stage of stages) {
  console.log(`\n─── ${stage.name} (${stage.why})`);
  const result = spawnSync(stage.run, { cwd: ROOT, stdio: 'inherit', shell: true });
  if (result.error) console.log(`no se pudo ejecutar: ${result.error.message}`);
  if (result.status !== 0) failed.push(stage.name);
}

console.log('\n═══════════════════════════════════');
if (failed.length) {
  console.log(`falla: ${failed.join(', ')}`);
  console.log('arréglalo antes de dar el cambio por bueno.');
  process.exit(1);
}
console.log(full ? 'todo en verde (con prueba de humo)' : 'todo en verde');
if (!full) console.log('para probarlo además en un navegador real: npm run check:full');
process.exit(0);
