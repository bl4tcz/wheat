/* Lienzo diminuto sin suavizado: aquí se dibuja el pixel art a su resolución
   real (16-26 px), y es el filtrado Nearest el que lo amplía después. */
export function pixelCanvas(width, height, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  draw(ctx, width, height);
  return canvas;
}

/* Lista de rectángulos [x, y, ancho, alto, color] — la forma más directa de
   componer un sprite legible sin salirse de la rejilla. */
export function paintRects(ctx, rects) {
  for (const [x, y, w, h, color] of rects) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  }
}
