const NEIGHBOURS = [[1, 0], [-1, 0], [0, 1], [0, -1]];

function toRgb(hex) {
  return [(hex >> 16) & 255, (hex >> 8) & 255, hex & 255];
}

/* Contorno negro de un píxel alrededor de la silueta. Es lo que separa a las
   criaturas del fondo en Guns 'n Goblins: sin él, el sprite se disuelve en la
   penumbra del bosque. */
export function addOutline(canvas, hex) {
  const ctx = canvas.getContext('2d');
  const { width, height } = canvas;
  const source = ctx.getImageData(0, 0, width, height);
  const result = ctx.createImageData(width, height);
  result.data.set(source.data);
  const [r, g, b] = toRgb(hex);
  const alphaAt = (x, y) => source.data[(y * width + x) * 4 + 3];

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (alphaAt(x, y) > 0) continue;
      const touches = NEIGHBOURS.some(([dx, dy]) => {
        const nx = x + dx;
        const ny = y + dy;
        return nx >= 0 && ny >= 0 && nx < width && ny < height && alphaAt(nx, ny) > 0;
      });
      if (!touches) continue;
      const i = (y * width + x) * 4;
      result.data[i] = r;
      result.data[i + 1] = g;
      result.data[i + 2] = b;
      result.data[i + 3] = 255;
    }
  }
  ctx.putImageData(result, 0, 0);
  return canvas;
}
