import { pixelCanvas } from './pixel-canvas.js';

/* Texturas del viewmodel (mano, antebrazo y herramientas) con relieve
   horneado. El viewmodel va en MeshBasicMaterial —pegado a la cámara, una
   antorcha cercana lo reventaría a blanco y el material iluminado no es
   opción— así que el relieve no puede venir de la luz: se dibuja. Luz desde
   arriba a la izquierda, sombra abajo a la derecha, y poco más: a la escala
   a la que se ve la mano (el tercio inferior de 640x360) el detalle fino se
   convierte en ruido, así que menos es más. Se dibujan en gris claro y el
   color lo pone el tinte del material (regla del proyecto: gris + tinte,
   nunca textura oscura que multiplique a negro). */

const TILE = 16;

function grey(v) {
  const c = Math.max(0, Math.min(255, v | 0));
  return `rgb(${c},${c},${c})`;
}

/* Piel: un pliegue de la palma y la caída de luz, nada más. */
export function vmSkinCanvas() {
  return pixelCanvas(24, 24, (ctx, w, h) => {
    ctx.fillStyle = grey(196);
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = grey(222);
    ctx.fillRect(0, 0, w, 3);
    ctx.fillRect(0, 0, 5, h);
    ctx.fillStyle = grey(168);
    ctx.fillRect(0, h - 3, w, 3);
    ctx.fillRect(w - 5, 0, 5, h);
    ctx.fillStyle = grey(176);
    ctx.fillRect(0, 12, w, 2);
    ctx.fillStyle = grey(214);
    ctx.fillRect(0, 14, w, 1);
  });
}

/* Antebrazo: tela tejida, hebras verticales alternadas. */
export function vmSleeveCanvas() {
  return pixelCanvas(TILE, TILE, (ctx, w, h) => {
    ctx.fillStyle = grey(170);
    ctx.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 2) {
      ctx.fillStyle = grey(190);
      ctx.fillRect(x, 0, 1, h);
      ctx.fillStyle = grey(150);
      ctx.fillRect(x + 1, 0, 1, h);
    }
  });
}

/* Mango de madera: veta, brillo de borde arriba y sombra abajo. */
export function vmWoodCanvas() {
  return pixelCanvas(TILE, TILE, (ctx, w, h) => {
    ctx.fillStyle = grey(150);
    ctx.fillRect(0, 0, w, h);
    for (const y of [4, 8, 12]) {
      ctx.fillStyle = grey(116);
      ctx.fillRect(0, y, w, 1);
      ctx.fillStyle = grey(172);
      ctx.fillRect(0, y + 1, w, 1);
    }
    ctx.fillStyle = grey(196);
    ctx.fillRect(0, 0, w, 1);
    ctx.fillRect(0, 0, 1, h);
    ctx.fillStyle = grey(108);
    ctx.fillRect(0, h - 1, w, 1);
    ctx.fillRect(w - 1, 0, 1, h);
  });
}

/* Hoja de metal: bisel en diagonal y filo sombreado. */
export function vmMetalCanvas() {
  return pixelCanvas(32, TILE, (ctx, w, h) => {
    ctx.fillStyle = grey(200);
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = grey(238);
    for (let y = 0; y < 9; y++) ctx.fillRect(y, y, 7, 1);
    ctx.fillStyle = grey(160);
    ctx.fillRect(0, 10, w, 3);
    ctx.fillStyle = grey(142);
    ctx.fillRect(0, h - 3, w, 3);
  });
}

/* Bolsa: latón con canto iluminado y sombreado. */
export function vmBrassCanvas() {
  return pixelCanvas(20, TILE, (ctx, w, h) => {
    ctx.fillStyle = grey(172);
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = grey(204);
    ctx.fillRect(0, 0, w, 2);
    ctx.fillRect(0, 0, 2, h);
    ctx.fillStyle = grey(128);
    ctx.fillRect(0, h - 2, w, 2);
    ctx.fillRect(w - 2, 0, 2, h);
  });
}

/* Metadatos para los contratos: el dibujo no se puede probar en node, pero sí
   que cada superficie declara su lienzo y que las proporciones son sanas. */
export const VM_TEXTURES = {
  skin:   { w: 24, h: 24 },
  sleeve: { w: 16, h: 16 },
  wood:   { w: 16, h: 16 },
  metal:  { w: 32, h: 16 },
  brass:  { w: 20, h: 16 },
};