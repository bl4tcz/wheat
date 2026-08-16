import { existsSync } from 'node:fs';
import { chromium } from 'playwright-core';

/* Chrome/Edge ya instalados en la máquina: playwright-core no descarga
   navegadores, así que el arnés no arrastra 300 MB ni depende de la red. */
const CANDIDATES = [
  /* Las dos primeras las pone cualquier imagen de integración continua. */
  process.env.LEGADO_BROWSER,
  process.env.CHROME_PATH,
  process.env.PUPPETEER_EXECUTABLE_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  `${process.env.LOCALAPPDATA ?? ''}/Google/Chrome/Application/chrome.exe`,
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  '/usr/bin/google-chrome',
  '/usr/bin/google-chrome-stable',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
  '/snap/bin/chromium',
  '/usr/bin/microsoft-edge',
  '/usr/bin/microsoft-edge-stable',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Chromium.app/Contents/MacOS/Chromium',
  '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
].filter(Boolean);

/* Sin GPU real hace falta el renderizador por software; si no, el canvas WebGL
   no se crea y el juego parece roto cuando lo que falta son flags. */
const FLAGS = [
  '--use-gl=angle',
  '--use-angle=swiftshader',
  '--enable-unsafe-swiftshader',
  '--disable-gpu-sandbox',
  '--disable-dev-shm-usage',   // en Docker /dev/shm es diminuto y Chrome se cuelga
  '--mute-audio',
  '--autoplay-policy=no-user-gesture-required',
];

export function findBrowser() {
  return CANDIDATES.find((path) => existsSync(path)) ?? null;
}

export async function launchBrowser({ headless = true } = {}) {
  const executablePath = findBrowser();
  if (!executablePath) {
    throw new Error(
      'No se encontró Chrome ni Edge. Instala uno, o apunta LEGADO_BROWSER al ejecutable.',
    );
  }
  return chromium.launch({ executablePath, headless, args: FLAGS });
}
