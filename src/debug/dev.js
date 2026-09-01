import { mountSprites } from './sprite-gallery.js';
import { mountModels } from './model-viewer.js';

/* Pantallas de debug bajo /dev. Sin partida: son herramientas de desarrollo.
   La mayoría no llevan canvas; el visor de modelos sí, y por eso expone su
   propia limpieza en dev._dispose para que render() pare su bucle al navegar.
   main.js decide aquí antes de arrancar el juego; las ventanas normales
   (#hud, #loading) se apagan para que no se pisen con el panel.

   Entre pantallas se navega con pushState, sin recargar: el HTML compilado
   referencia sus assets con rutas relativas (base './'), y a dos niveles
   como /dev/sprites esas rutas dejarían de resolver. */

const el = (id) => document.getElementById(id);

function render() {
  const dev = el('dev');
  if (dev._dispose) { dev._dispose(); dev._dispose = null; }
  /* Se limpia también el modo pantalla del visor: cada pantalla monta su
     propio estado y su propio display (el visor necesita flex). */
  dev.className = '';
  dev.style.display = 'block';
  dev.textContent = '';
  if (location.pathname === '/dev/sprites') mountSprites(dev, { back: () => go('/dev'), leaveToGame });
  else if (location.pathname === '/dev/models') mountModels(dev, { back: () => go('/dev'), leaveToGame });
  else mountHome(dev);
}

const go = (path) => {
  history.pushState({}, '', path);
  render();
};

const leaveToGame = () => { location.href = '/'; };

function button(label, onClick) {
  const node = document.createElement('button');
  node.className = 'dev-btn';
  node.textContent = label;
  node.addEventListener('click', onClick);
  return node;
}

function mountHome(dev) {
  const title = document.createElement('h1');
  title.textContent = 'Panel de desarrollo';

  const intro = document.createElement('p');
  intro.textContent = 'Herramientas para ver lo que hay dentro del juego.';

  const menu = document.createElement('div');
  menu.className = 'dev-menu';
  const sprites = document.createElement('button');
  sprites.className = 'dev-card';
  const spritesTitle = document.createElement('b');
  spritesTitle.textContent = 'Sprites';
  const spritesHint = document.createElement('span');
  spritesHint.textContent = 'todas las criaturas y plantas con su nombre';
  sprites.append(spritesTitle, spritesHint);
  sprites.addEventListener('click', () => go('/dev/sprites'));
  menu.appendChild(sprites);

  const modelos = document.createElement('button');
  modelos.className = 'dev-card';
  const modelosTitle = document.createElement('b');
  modelosTitle.textContent = 'Modelos 3D';
  const modelosHint = document.createElement('span');
  modelosHint.textContent = 'máquinas y productos de cinta, flotando';
  modelos.append(modelosTitle, modelosHint);
  modelos.addEventListener('click', () => go('/dev/models'));
  menu.appendChild(modelos);

  const play = button('Volver al juego', leaveToGame);

  dev.append(title, intro, menu, play);
}

export function mountDev() {
  document.getElementById('loading').style.display = 'none';
  document.getElementById('hud').style.display = 'none';
  el('dev').style.display = 'block';
  addEventListener('popstate', render);
  render();
}