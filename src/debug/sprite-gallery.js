import { SPRITE_GROUPS } from './sprite-catalog.js';

/* Galería de /dev/sprites: todos los sprites del juego con su nombre, uno por
   tarjeta. Las criaturas muestran sus cuadros en fila; plantas y árboles van a
   cuadro fijo. Un clic abre el sprite en grande, con todos sus cuadros. */

const ZOOM_MAX = 320;

/* Un canvas en una tarjeta: se pinta en su resolución real y el CSS lo amplía
   sin interpolar, que es lo que mantiene el pixel art intacto. */
function imgFromCanvas(canvas) {
  const image = document.createElement('img');
  image.src = canvas.toDataURL();
  return image;
}

function framesOf(sprite) {
  const count = sprite.frames || 1;
  const frames = [];
  for (let frame = 0; frame < count; frame++) {
    const wrapper = document.createElement('div');
    wrapper.className = 'dev-frame';
    wrapper.appendChild(imgFromCanvas(sprite.canvas(frame)));
    frames.push(wrapper);
  }
  return frames;
}

/* El zoom repinta el canvas original en un lienzo mayor por vecino más
   cercano, a escala entera: el pixel art queda nítido a cualquier tamaño,
   sin que el navegador interpole nada. */
function zoomedCanvas(canvas) {
  const scale = Math.max(1,
    Math.min(Math.floor(ZOOM_MAX / canvas.width), Math.floor(ZOOM_MAX / canvas.height)));
  const zoomed = document.createElement('canvas');
  zoomed.width = canvas.width * scale;
  zoomed.height = canvas.height * scale;
  const ctx = zoomed.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(canvas, 0, 0, zoomed.width, zoomed.height);
  return zoomed;
}

/* Capa de detalle sobre toda la pantalla: el sprite en grande y, si tiene
   varios cuadros, todos en fila con su número. Se cierra clicando fuera,
   con Escape o con el botón. */
function openZoom(sprite) {
  const overlay = document.createElement('div');
  overlay.className = 'dev-zoom';

  const card = document.createElement('div');
  card.className = 'dev-zoom-card';
  const name = document.createElement('div');
  name.className = 'dev-zoom-name';
  name.textContent = sprite.nombre;

  const frames = document.createElement('div');
  frames.className = 'dev-zoom-frames';
  const count = sprite.frames || 1;
  for (let frame = 0; frame < count; frame++) {
    const cell = document.createElement('div');
    cell.className = 'dev-zoom-frame';
    cell.appendChild(zoomedCanvas(sprite.canvas(frame)));
    if (count > 1) {
      const caption = document.createElement('div');
      caption.className = 'dev-zoom-cap';
      caption.textContent = `Cuadro ${frame + 1}`;
      cell.appendChild(caption);
    }
    frames.appendChild(cell);
  }

  const close = document.createElement('button');
  close.className = 'dev-btn';
  close.textContent = 'Cerrar';
  const onKey = (event) => { if (event.key === 'Escape') onClose(); };
  const onClose = () => {
    overlay.remove();
    removeEventListener('keydown', onKey);
  };
  close.addEventListener('click', onClose);
  overlay.addEventListener('click', (event) => { if (event.target === overlay) onClose(); });

  card.append(name, frames, close);
  overlay.appendChild(card);
  document.body.appendChild(overlay);
  addEventListener('keydown', onKey);
}

function spriteCard(sprite) {
  const card = document.createElement('div');
  card.className = 'dev-sprite';
  card.title = 'Ver en grande';
  const box = document.createElement('div');
  box.className = 'dev-spr';
  box.append(...framesOf(sprite));
  const name = document.createElement('div');
  name.className = 'dev-name';
  name.textContent = sprite.nombre;
  card.append(box, name);
  card.addEventListener('click', () => openZoom(sprite));
  return card;
}

export function mountSprites(dev, { back, leaveToGame } = {}) {
  const header = document.createElement('div');
  header.className = 'dev-top';
  const backBtn = document.createElement('button');
  backBtn.className = 'dev-btn';
  backBtn.textContent = '← Menú';
  backBtn.addEventListener('click', back);
  const play = document.createElement('button');
  play.className = 'dev-btn';
  play.textContent = 'Al juego';
  play.addEventListener('click', leaveToGame);
  header.append(backBtn, play);

  const title = document.createElement('h1');
  title.textContent = 'Sprites';
  const hint = document.createElement('p');
  hint.textContent = 'Haz clic en un sprite para verlo en grande.';

  dev.append(header, title, hint);
  for (const group of SPRITE_GROUPS) {
    const heading = document.createElement('h2');
    heading.textContent = group.nombre;
    const grid = document.createElement('div');
    grid.className = 'dev-grid';
    for (const sprite of group.sprites) grid.appendChild(spriteCard(sprite));
    dev.append(heading, grid);
  }
}