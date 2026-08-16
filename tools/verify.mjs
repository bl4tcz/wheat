import { spawnSync } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { findBrowser } from './browser.mjs';

/* Una sola puerta de entrada: `npm run check`. Si esto sale en verde el cambio
   se puede entregar; si sale en rojo, no. Nada más que recordar. */

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const full = process.argv.includes('--full');

const STAGES = [
  { name: 'lint', why: 'variables muertas, imports rotos, restos de depuración', run: 'npm run lint' },
  { name: 'contratos', why: 'ids del HUD, ajustes, API de three, invariantes de render', run: 'npm test' },
  { name: 'build', why: 'el bundle de producción compila', run: 'npm run build' },
];

const SMOKE = { name: 'humo', why: 'el juego arranca y dibuja en un navegador real', run: 'npm run smoke -- --no-build' };

const stages = [...STAGES];
let smokeSkipped = false;
if (full) {
  if (findBrowser()) stages.push(SMOKE);
  else smokeSkipped = true;
}

const failed = [];
for (const stage of stages) {
  console.log(`\n─── ${stage.name} (${stage.why})`);
  const result = spawnSync(stage.run, { cwd: ROOT, stdio: 'inherit', shell: true });
  if (result.error) console.log(`no se pudo ejecutar: ${result.error.message}`);
  if (result.status === 0) continue;
  failed.push(stage.name);
  /* Se para en seco: seguir sólo sirve para probar contra un dist viejo y
     acabar con un informe medio verde que no significa nada. */
  console.log(`\n· "${stage.name}" ha fallado: no se ejecutan las etapas siguientes.`);
  break;
}

console.log('\n═══════════════════════════════════');
if (failed.length) {
  console.log(`falla: ${failed.join(', ')}`);
  console.log('arréglalo antes de dar el cambio por bueno.');
  process.exit(1);
}
/* Sin navegador, check:full NO puede afirmar que el juego funciona. Salir en
   verde ahí sería la peor mentira que puede contar un arnés. */
if (smokeSkipped) {
  console.log('etapas estáticas en verde, PERO la prueba de humo no se ha ejecutado:');
  console.log('no se ha encontrado Chrome ni Edge. Instala uno o apunta LEGADO_BROWSER al ejecutable.');
  process.exit(1);
}
console.log(full ? 'todo en verde (con prueba de humo)' : 'todo en verde');
if (!full) console.log('para probarlo además en un navegador real: npm run check:full');
process.exit(0);
