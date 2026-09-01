import { pixelCanvas, paintRects } from './pixel-canvas.js';
import { makeRng } from '../world/rng.js';

/* Texturas pixel art de los objetos de cinta: cinta-modelos.js las envuelve
   con spriteTexture (Nearest, sin mipmaps) y las tiñe con el toon material.
   Van a color directo, como los sprites del campo; cada pieza es un lienzo
   pequeño y el filtro lo amplía después. Donde el UV es una sola superficie
   (esfera, cilindro) el sombreado se hornea en la textura: un huevo liso se
   ve redondo sin añadirle caras. */

/* --- trigo: caña con fibra y espiga con grano --- */
const PAJA = ['#c8903e', '#d8a04c', '#9c6b26'];
const GRANO = ['#d8a12a', '#f0c65a', '#a8781c'];

export function cañaCanvas() {
  return pixelCanvas(16, 24, (ctx, w, h) => {
    paintRects(ctx, [
      [0, 0, w, h, PAJA[0]],
      [2, 0, 1, h, PAJA[1]], [6, 0, 1, h, PAJA[1]], [11, 0, 1, h, PAJA[1]],
      [4, 0, 1, h, PAJA[2]], [8, 0, 1, h, PAJA[2]], [13, 0, 1, h, PAJA[2]],
      [0, h - 3, w, 3, PAJA[2]],
    ]);
  });
}

export function espigaCanvas() {
  return pixelCanvas(12, 16, (ctx, w, h) => {
    paintRects(ctx, [[0, 0, w, h, GRANO[0]]]);
    /* dos hileras de granos alternadas, como la mazorca real: sobre la esfera
       estirada del modelo se leen como hileras, no como motas sueltas. */
    for (let y = 2; y < h - 3; y += 2) {
      const tono = (y / 2) % 2 === 0 ? GRANO[1] : GRANO[2];
      ctx.fillStyle = tono;
      ctx.fillRect(2, y, 2, 1);
      ctx.fillRect(8, y, 2, 1);
      ctx.fillRect(5, y + 1, 2, 1);
    }
    /* las barbas que asoman en la punta y en la base de la espiga */
    paintRects(ctx, [[5, 0, 2, 2, GRANO[2]], [5, h - 3, 2, 3, GRANO[2]]]);
  });
}

/* --- harina: saco de tela con su etiqueta y la hogaza que anuncia --- */
const SACO = ['#f6eed8', '#d6bf97', '#e6d6b4', '#fbf5e2', '#fdfaf1', '#c9b48a', '#8a5a30', '#5f3a1e'];

export function sacoCanvas() {
  return pixelCanvas(24, 32, (ctx, w, h) => {
    paintRects(ctx, [
      [0, 0, w, h, SACO[0]],
      [4, 0, 1, h, SACO[1]], [19, 0, 1, h, SACO[1]],
      [0, h - 6, w, 6, SACO[2]], [0, 0, w, 3, SACO[3]],
      /* la etiqueta, enmarcada */
      [5, 10, 14, 13, SACO[4]],
      [5, 10, 14, 1, SACO[5]], [5, 23, 14, 1, SACO[5]],
      [5, 10, 1, 13, SACO[5]], [18, 10, 1, 13, SACO[5]],
    ]);
    /* la hogaza con su corte */
    paintRects(ctx, [
      [11, 17, 2, 1, SACO[6]], [10, 18, 4, 1, SACO[6]], [9, 19, 6, 1, SACO[6]],
      [8, 20, 8, 2, SACO[6]],
      [11, 19, 1, 3, SACO[7]], [9, 20, 3, 1, SACO[7]],
    ]);
  });
}

/* --- pan: costra horneada, rajas con su labio claro y harina en la cima --- */
const COSTRA = ['#b9753a', '#cf9a5a', '#8a4a22', '#6e3a18', '#ecd9bd'];

export function cortezaCanvas() {
  const rng = makeRng(313);
  return pixelCanvas(32, 32, (ctx, w, h) => {
    const rects = [
      /* horneado de la costra: cima clara, base y costados tostados */
      [0, 0, w, h, COSTRA[0]],
      [0, 0, w, 7, COSTRA[1]],
      [0, h - 7, w, 7, COSTRA[2]],
      [0, 0, 4, h, COSTRA[2]],
      [w - 4, 0, 4, h, COSTRA[2]],
      [1, 8, 2, 16, COSTRA[2]], [w - 3, 8, 2, 16, COSTRA[2]],
    ];
    /* motas de la costra: brillos y sombras picados sobre toda la hogaza */
    for (let i = 0; i < 44; i++) {
      const x = 2 + ((rng() * (w - 4)) | 0);
      const y = 3 + ((rng() * (h - 6)) | 0);
      rects.push([x, y, 1, 1, rng() > 0.5 ? COSTRA[1] : COSTRA[2]]);
    }
    /* las rajas: un corte central y dos laterales con el labio claro a la
       derecha; coinciden con las cajas oscuras que el modelo asoma sobre la
       cima (cinta-modelos.js), así el relieve y el color hablan de lo mismo. */
    const raja = (x) => {
      rects.push([x, 5, 2, 13, COSTRA[3]]);
      rects.push([x + 2, 5, 1, 13, COSTRA[4]]);
    };
    raja(15);
    raja(8);
    raja(22);
    rects.push([15, 18, 2, 2, COSTRA[3]]);
    /* harina espolvoreada sobre la cima, más densa arriba que abajo */
    for (let i = 0; i < 26; i++) {
      const x = 2 + ((rng() * (w - 4)) | 0);
      const y = 1 + ((rng() * 18) | 0);
      rects.push([x, y, 1, 1, COSTRA[4]]);
    }
    paintRects(ctx, rects);
  });
}

/* --- huevo: sombreado horneado de arriba abajo con motas tenues --- */
const CASCARA = ['#fff6df', '#f6eccb', '#e8d9b8', '#d8c49a'];

export function cascaraCanvas() {
  const rng = makeRng(257);
  return pixelCanvas(16, 16, (ctx, w, h) => {
    const rects = [
      [0, 0, w, 4, CASCARA[0]],
      [0, 4, w, 5, CASCARA[1]],
      [0, 9, w, 7, CASCARA[2]],
    ];
    for (let i = 0; i < 6; i++) {
      rects.push([(rng() * 14) | 0, 2 + ((rng() * 12) | 0), 1, 1, CASCARA[3]]);
    }
    paintRects(ctx, rects);
  });
}

/* --- leche: cartón pálido con la gota impresa; la franja azul es relieve --- */
const CARTON = ['#e8f6f2', '#f2fbf7', '#57a8c9', '#d9ece6'];

export function cartonCanvas() {
  return pixelCanvas(16, 24, (ctx, w, h) => {
    paintRects(ctx, [
      [0, 0, w, h, CARTON[0]],
      [0, 0, 1, h, CARTON[3]], [15, 0, 1, h, CARTON[3]],
      [0, 0, w, 3, CARTON[1]], [0, h - 3, w, 3, CARTON[1]],
      /* la gota de leche, el logo del cartón */
      [7, 6, 2, 2, CARTON[2]], [6, 8, 4, 2, CARTON[2]], [7, 10, 2, 2, CARTON[2]],
    ]);
  });
}

/* --- tarta: capa rosa con remolino y capa crema con los goteos --- */
const TARTA_ROSA = ['#e87fa0', '#f29bb6', '#d06a8c'];

export function tartaRosaCanvas() {
  return pixelCanvas(16, 16, (ctx, w, h) => {
    paintRects(ctx, [
      [0, 0, w, h, TARTA_ROSA[0]],
      [4, 3, 3, 1, TARTA_ROSA[1]], [3, 4, 4, 1, TARTA_ROSA[1]],
      [6, 5, 3, 1, TARTA_ROSA[1]], [5, 6, 4, 1, TARTA_ROSA[1]],
      [3, 9, 5, 1, TARTA_ROSA[2]], [9, 8, 4, 1, TARTA_ROSA[2]], [8, 12, 4, 1, TARTA_ROSA[2]],
    ]);
  });
}

const TARTA_CREMA = ['#fff3e0', '#ffe9c4', '#f7dcb2', '#f5d9ae'];

export function tartaCremaCanvas() {
  return pixelCanvas(24, 16, (ctx, w, h) => {
    paintRects(ctx, [[0, 0, w, h, TARTA_CREMA[0]], [0, 0, w, 2, TARTA_CREMA[1]]]);
    /* los goteos cuelgan del borde inferior, en disposición fija */
    for (let x = 1; x < w; x += 4) {
      const alto = 2 + ((x * 7) % 3);
      ctx.fillStyle = TARTA_CREMA[2];
      ctx.fillRect(x, h - 1, 3, 1);
      ctx.fillRect(x + 1, h - alto, 1, alto);
    }
    paintRects(ctx, [
      [6, 5, 4, 1, TARTA_CREMA[3]], [8, 6, 3, 1, TARTA_CREMA[3]],
      [12, 4, 3, 1, TARTA_CREMA[3]], [4, 8, 3, 1, TARTA_CREMA[3]],
    ]);
  });
}