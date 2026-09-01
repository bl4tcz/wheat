import { execSync } from 'node:child_process';
import { existsSync, mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { serveDirectory } from './static-server.mjs';
import { launchBrowser } from './browser.mjs';
import { playFirstMinutes } from './smoke-steps.mjs';

/* Prueba de humo: levanta el build, abre el juego en un Chrome de verdad y
   juega los primeros minutos. Es lo único del arnés que puede afirmar "el
   juego funciona"; el resto sólo lee el código.

   Aquí está la fontanería (servidor, navegador, errores, informe); el guión de
   lo que se juega está en smoke-steps.mjs. */

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(ROOT, 'dist');
const SHOTS = join(ROOT, 'artifacts');
const PORT = Number(process.env.LEGADO_PORT ?? 0);

/* Fallos de red que no son culpa del juego: los modelos .glb son opcionales
   (hay respaldo procedural) y las fuentes vienen de un CDN. */
const EXPECTED_FAILURES = [
  /\/assets\/models\/.*\.glb/,   // modelos opcionales: hay respaldo procedural
  /\/assets\/audio\//,           // música y sfx opcionales: hay respaldo generativo
  /fonts\.(googleapis|gstatic)\.com/,
  /favicon\.ico/,
];
const isExpected = (text) => EXPECTED_FAILURES.some((pattern) => pattern.test(text));

const results = [];
let failures = 0;

async function step(name, run) {
  try {
    const detail = await run();
    results.push({ ok: true, name, detail });
  } catch (error) {
    failures++;
    results.push({ ok: false, name, detail: error.message });
  }
}

/* Siempre reconstruye salvo --no-build: un dist viejo hace que la prueba
   apruebe código que ya no existe, que es peor que no probar nada. */
function ensureBuild() {
  if (process.argv.includes('--no-build') && existsSync(join(DIST, 'index.html'))) return;
  execSync('npm run build', { cwd: ROOT, stdio: 'inherit' });
}

async function run() {
  ensureBuild();
  mkdirSync(SHOTS, { recursive: true });

  const server = await serveDirectory(DIST, PORT);
  const browser = await launchBrowser();
  const context = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  const page = await context.newPage();

  const pageErrors = [];
  const consoleErrors = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));
  page.on('console', (message) => {
    if (message.type() !== 'error') return;
    /* Los 404 no traen la URL en el texto, sólo en la ubicación. */
    const source = `${message.text()} ${message.location()?.url ?? ''}`;
    if (!isExpected(source)) consoleErrors.push(source.trim());
  });
  page.on('requestfailed', (request) => {
    if (!isExpected(request.url())) consoleErrors.push(`petición fallida: ${request.url()}`);
  });

  const snapshot = () => page.evaluate(() => window.__harness?.snapshot() ?? null);
  const visible = (selector) => page.locator(selector).isVisible();

  await playFirstMinutes({ page, server, snapshot, visible, step });
  await step('el juego aguanta un cambio de tamaño de ventana', async () => {
    const before = await snapshot();
    await page.setViewportSize({ width: 900, height: 600 });
    await page.waitForTimeout(700);
    const after = await snapshot();
    if (after.frames <= before.frames) throw new Error('el bucle se paró al redimensionar');
  });

  /* La captura final mira hacia la línea montada por la prueba: es el estado
     que un humano quiere revisar de un vistazo. */
  await page.evaluate(() => window.__harness?.debug?.focusFarm?.(0.6, -0.24));
  await page.waitForTimeout(400);
  const shot = join(SHOTS, 'smoke.png');
  await page.screenshot({ path: shot });

  /* La pastelería (historia 18) merece su propio encuadre: el plano único no
     la alcanza. Se restaura el ancho de captura y se apunta al escaparate. */
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.evaluate(() => window.__harness?.debug?.focusWorld?.(-15.4, 6.6));
  await page.waitForTimeout(400);
  const shotPasteleria = join(SHOTS, 'smoke-pasteleria.png');
  await page.screenshot({ path: shotPasteleria });

  /* La aldea (historia 22) tiene su propio encuadre: la plaza empedrada con el
     mercado, las casas orgánicas y el humo de las chimeneas. */
  await page.evaluate(() => window.__harness?.debug?.focusWorld?.(0, -30, 15));
  await page.waitForTimeout(400);
  const shotAldea = join(SHOTS, 'smoke-aldea.png');
  await page.screenshot({ path: shotAldea });

  await step('no hubo errores de JavaScript', async () => {
    const all = [...pageErrors, ...consoleErrors];
    if (all.length) throw new Error(all.slice(0, 6).join('\n    '));
  });

  await context.close();
  await browser.close();
  await server.close();
  return `${shot}\n  ${shotPasteleria}\n  ${shotAldea}`;
}

const shot = await run().catch((error) => {
  failures++;
  results.push({ ok: false, name: 'arranque del arnés', detail: error.stack ?? error.message });
  return null;
});

for (const result of results) {
  const mark = result.ok ? 'ok  ' : 'FALLA';
  console.log(`${mark} ${result.name}${result.detail ? ` — ${result.detail}` : ''}`);
}
if (shot) console.log(`\ncaptura: ${shot}`);
console.log(`\n${results.length - failures}/${results.length} comprobaciones pasadas`);
process.exit(failures ? 1 : 0);
