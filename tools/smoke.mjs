import { execSync } from 'node:child_process';
import { existsSync, mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { serveDirectory } from './static-server.mjs';
import { launchBrowser } from './browser.mjs';

/* Prueba de humo: levanta el build, abre el juego en un Chrome de verdad y
   comprueba que la escena se dibuja y que el HUD responde. Es lo único del
   arnés que puede afirmar "el juego funciona"; el resto sólo lee el código. */

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(ROOT, 'dist');
const SHOTS = join(ROOT, 'artifacts');
const PORT = Number(process.env.LEGADO_PORT ?? 4173);
const BOOT_TIMEOUT = 30_000;
const DRAW_CALL_CEILING = 950;
const LIGHT_CEILING = 14;
/* Suelo de cuadros medido con renderizado por software, que es lo peor que se
   va a encontrar; con GPU real sobra de largo. Sirve para cazar desplomes. */
const MIN_FRAMES = 3;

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

  await step('el juego arranca y expone el arnés', async () => {
    // ?harness=1: sin eso el juego no publica la ventana de diagnóstico
    await page.goto(`${server.url}?harness=1`, { waitUntil: 'load', timeout: BOOT_TIMEOUT });
    await page.waitForFunction(() => Boolean(window.__harness), null, { timeout: BOOT_TIMEOUT });
    const info = await snapshot();
    if (!info) throw new Error('window.__harness no devolvió datos');
    /* Cada luz puntual añade un bucle al shader de CADA material: pasado el
       presupuesto los cuadros se desploman sin que nada dé error. */
    if (info.lights > LIGHT_CEILING) {
      throw new Error(`${info.lights} luces en escena (techo ${LIGHT_CEILING}): usa material emisivo + bloom`);
    }
    return `${info.objects} objetos en escena, ${info.lights} luces`;
  });

  await step('la pantalla de carga desaparece y sale la portada', async () => {
    await page.waitForSelector('#gate.show', { timeout: BOOT_TIMEOUT });
    if (await visible('#loading')) throw new Error('#loading sigue tapando la pantalla');
  });

  await step('WebGL crea el canvas del juego', async () => {
    const size = await page.evaluate(() => {
      const canvas = document.querySelector('canvas');
      return canvas ? { w: canvas.width, h: canvas.height } : null;
    });
    if (!size) throw new Error('no hay canvas: el contexto WebGL no se creó');
    if (size.w < 100 || size.h < 100) throw new Error(`canvas de ${size.w}x${size.h}`);
    return `${size.w}x${size.h} interno`;
  });

  await step('la escena se dibuja de verdad', async () => {
    const before = await snapshot();
    await page.waitForTimeout(1200);
    const after = await snapshot();
    const frames = after.frames - before.frames;
    if (frames <= 0) throw new Error('el bucle de render no avanza');
    if (frames < MIN_FRAMES) throw new Error(`sólo ${frames} cuadros en 1,2 s: algo hundió el rendimiento`);
    if (after.drawCalls < 20) throw new Error(`sólo ${after.drawCalls} draw calls: la escena está vacía`);
    if (after.triangles < 5000) throw new Error(`sólo ${after.triangles} triángulos: falta geometría`);
    /* Techo de rendimiento: cada draw call es una llamada al driver. Si un
       cambio los dispara, el juego se arrastra en máquinas modestas. */
    if (after.drawCalls > DRAW_CALL_CEILING) {
      throw new Error(`${after.drawCalls} draw calls (techo ${DRAW_CALL_CEILING}): agrupa en InstancedMesh`);
    }
    return `${frames} cuadros en 1,2 s · ${after.drawCalls} draw calls y ${after.triangles} triángulos por cuadro`;
  });

  await step('al empezar la partida sale el tutorial', async () => {
    await page.click('#gate');
    await page.waitForSelector('#tutorial.show', { timeout: 10_000 });
    const stepLabel = await page.locator('#tuStep').textContent();
    if (!/^1 \/ \d+$/.test(stepLabel.trim())) throw new Error(`el contador dice "${stepLabel}"`);
    return `paso ${stepLabel.trim()}`;
  });

  await step('el tutorial avanza de paso', async () => {
    const title = await page.locator('#tuTitle').textContent();
    await page.click('#tuNext');
    const next = await page.locator('#tuTitle').textContent();
    if (title === next) throw new Error('el botón Siguiente no cambia de paso');
    return `"${title.trim()}" → "${next.trim()}"`;
  });

  await step('el botón Skip cierra el tutorial y devuelve el control', async () => {
    if ((await page.locator('#tuSkip').textContent()).trim() !== 'Skip') {
      throw new Error('el botón de saltar no dice "Skip"');
    }
    await page.click('#tuSkip');
    await page.waitForSelector('#tutorial.show', { state: 'detached', timeout: 5000 }).catch(async () => {
      if (await visible('#tutorial')) throw new Error('el tutorial sigue abierto');
    });
    const info = await snapshot();
    if (info.tutorialOpen) throw new Error('el juego se quedó con el tutorial abierto');
    /* El control vuelve por el evento de pointer lock, que es asíncrono. */
    await page.waitForFunction(() => window.__harness.snapshot().playing, null, { timeout: 5000 })
      .catch(() => { throw new Error('al cerrar el tutorial la partida no arrancó'); });
  });

  await step('el HUD muestra el oro', async () => {
    const coins = (await page.locator('#hCoins').textContent()).trim();
    if (!/^\d+$/.test(coins)) throw new Error(`#hCoins dice "${coins}"`);
    return `${coins} de oro`;
  });

  /* La carta es donde el Rey da el objetivo: si no llega o no se puede cerrar,
     el jugador se queda sin saber qué hacer o directamente sin control. */
  await step('la carta del Rey llega y se puede cerrar', async () => {
    await page.waitForSelector('#letter.show', { timeout: 15_000 });
    const goal = (await page.locator('#ltGoal').textContent()).trim();
    await page.click('#ltClose');
    await page.waitForFunction(() => !window.__harness.snapshot().letterOpen, null, { timeout: 5000 });
    /* El estado interno no basta: si la carta se queda pintada encima, tapa
       media pantalla y se come los clics del resto de la prueba. */
    await page.waitForSelector('#letter.show', { state: 'hidden', timeout: 5000 })
      .catch(() => { throw new Error('la carta sigue tapando la pantalla aunque el juego la dé por cerrada'); });
    await page.waitForSelector('#boss.show', { timeout: 5000 });
    return goal;
  });

  /* Sin poder apuntar al suelo no hay juego: es el gesto de todo el bucle. */
  await step('el jugador puede mirar al suelo y apuntar a una parcela', async () => {
    for (let i = 0; i < 12; i++) {
      await page.mouse.move(640, 360 + i * 30);
      if ((await snapshot()).aimingTile) return 'parcela bajo el punto de mira';
      await page.waitForTimeout(120);
    }
    throw new Error('mirando abajo no se apunta a ninguna parcela');
  });

  /* Arar es la primera acción del juego y la que enseña el tutorial. */
  await step('mantener el clic ara la parcela apuntada', async () => {
    await page.evaluate(() => { window.__harness.debug.addCoins(200); window.__harness.debug.focusFarm(); });
    await page.waitForTimeout(300);
    const before = await snapshot();
    if (before.aimingState !== 'untreated') throw new Error(`la parcela apuntada está "${before.aimingState}"`);
    await page.mouse.down();
    await page.waitForTimeout(500);
    await page.mouse.up();
    const after = await snapshot();
    if (after.aimingState !== 'tilled') throw new Error(`tras arar sigue en "${after.aimingState}"`);
    if (after.coins >= before.coins) throw new Error('arar no cobró nada');
    return `arada por ${before.coins - after.coins} de oro`;
  });

  await step('se compra una máquina en el taller y se coloca en la granja', async () => {
    await page.keyboard.press('Tab');
    await page.waitForSelector('#catalog.show', { timeout: 5000 });
    await page.click('#machShop .item');
    await page.waitForFunction(() => window.__harness.snapshot().placing, null, { timeout: 5000 });
    // el taller se cierra y el puntero vuelve a capturarse: sin eso el clic se ignora
    await page.waitForFunction(() => window.__harness.snapshot().playing, null, { timeout: 5000 });
    /* Con el puntero capturado, mover el ratón gira la cámara: por eso se
       recoloca la vista y se pulsa sin desplazar. */
    await page.evaluate(() => window.__harness.debug.focusFarm());
    await page.waitForTimeout(200);
    const before = await snapshot();
    await page.mouse.down();
    await page.waitForTimeout(120);
    await page.mouse.up();
    await page.waitForTimeout(400);
    const after = await snapshot();
    if (after.machines !== before.machines + 1) throw new Error('el clic no dejó la máquina puesta');
    if (after.coins >= before.coins) throw new Error('la máquina no se cobró');
    return `${after.machines} máquina puesta por ${before.coins - after.coins} de oro`;
  });

  /* La primera cosechadora dispara el relato que explica cómo funciona todo. */
  await step('la primera cosechadora cuenta su historia y devuelve el control', async () => {
    await page.waitForSelector('#story.show', { timeout: 5000 });
    const title = (await page.locator('#stT').textContent()).trim();
    await page.click('#stClose');
    await page.waitForFunction(() => window.__harness.snapshot().playing, null, { timeout: 5000 });
    return `"${title}"`;
  });

  await step('desarmar una máquina devuelve el oro', async () => {
    await page.waitForFunction(() => window.__harness.snapshot().aimingMachine, null, { timeout: 5000 })
      .catch(() => { throw new Error('la máquina recién puesta no queda bajo el punto de mira'); });
    const before = await snapshot();
    await page.mouse.down({ button: 'right' });
    /* El progreso se acumula por cuadro, y con render por software el navegador
       da pocos cuadros: se espera al resultado, no a un reloj. */
    await page.waitForFunction((n) => window.__harness.snapshot().machines < n, before.machines, { timeout: 15_000 })
      .catch(() => {});
    await page.mouse.up({ button: 'right' });
    const after = await snapshot();
    if (after.machines !== before.machines - 1) throw new Error('mantener el clic derecho no la desarmó');
    if (after.coins <= before.coins) throw new Error('no devolvió el oro');
    return `devueltos ${after.coins - before.coins} de oro`;
  });

  await step('Tab abre y cierra el taller', async () => {
    await page.keyboard.press('Tab');
    await page.waitForSelector('#catalog.show', { timeout: 5000 });
    const items = await page.locator('#machShop .item').count();
    if (items < 1) throw new Error('el taller salió sin máquinas');
    await page.click('#catClose');
    if (await visible('#catalog.show')) throw new Error('el taller no se cerró');
    return `${items} máquina(s) en venta`;
  });

  await step('el juego aguanta un cambio de tamaño de ventana', async () => {
    const before = await snapshot();
    await page.setViewportSize({ width: 900, height: 600 });
    await page.waitForTimeout(700);
    const after = await snapshot();
    if (after.frames <= before.frames) throw new Error('el bucle se paró al redimensionar');
  });

  const shot = join(SHOTS, 'smoke.png');
  await page.screenshot({ path: shot });

  await step('no hubo errores de JavaScript', async () => {
    const all = [...pageErrors, ...consoleErrors];
    if (all.length) throw new Error(all.slice(0, 6).join('\n    '));
  });

  await context.close();
  await browser.close();
  await server.close();
  return shot;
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
