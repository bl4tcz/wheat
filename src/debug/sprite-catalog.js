import { animalCanvas } from '../art/animal-art.js';
import { duendeCanvas, DUENDE_FRAMES } from '../art/duende-art.js';
import { panaderoCanvas, PANADERO_FRAMES } from '../art/panadero-art.js';
import { pasteleroCanvas, PASTELERO_FRAMES } from '../art/pastelero-art.js';
import { grassTuftCanvas, wheatCanvas, flowerCanvas } from '../art/plant-art.js';
import { treeCanvas, TREE_VARIANTS } from '../art/tree-art.js';

/* Catálogo de los sprites 2D del mundo para la pantalla de debug /dev/sprites.
   Cada entrada lleva el nombre que se enseña y la función que dibuja su canvas
   sobre la rejilla del juego: los animales exponen sus tres cuadros, el duende
   sus tres variantes y el resto un cuadro fijo. */

const ANIMALS = ['cow', 'sheep', 'pig', 'hen', 'mouse', 'cat', 'chick'];
const ANIMAL_NAMES = {
  cow: 'Vaca', sheep: 'Oveja', pig: 'Cerdo', hen: 'Gallina',
  mouse: 'Ratón', cat: 'Gato', chick: 'Pollito',
};

/* El duende vive en su propio módulo y son tres sprites: andando, quieto y
   cargando. Cada variante muestra sus cuadros (4, 1 y 4). */
const DUENDES = [
  { nombre: 'Duende andando', variante: 'paso' },
  { nombre: 'Duende quieto', variante: 'descanso' },
  { nombre: 'Duende cargando', variante: 'carga' },
];

/* El panadero es el duende de la panadería: horneando, andando y quieto. */
const PANADEROS = [
  { nombre: 'Panadero horneando', variante: 'hornea' },
  { nombre: 'Panadero andando', variante: 'paso' },
  { nombre: 'Panadero quieto', variante: 'descanso' },
];

/* El pastelero es el duende de la pastelería: decorando, andando y quieto. */
const PASTELEROS = [
  { nombre: 'Pastelero decorando', variante: 'decorar' },
  { nombre: 'Pastelero andando', variante: 'paso' },
  { nombre: 'Pastelero quieto', variante: 'descanso' },
];

/* Las semillas son las mismas que usa el mundo (src/world/*): así la galería
   muestra exactamente la variante que se ve en la partida. */
const GRASS_SEEDS = [73, 90, 107];
const TREE_SEED = 3;
const FLOWERS = [
  ['#e8e2d0', '#e8c44a', 'Flor blanca'],
  ['#e8c44a', '#a87a1e', 'Flor amarilla'],
  ['#d9584a', '#e8c44a', 'Flor roja'],
  ['#a87ad9', '#e8e2d0', 'Flor morada'],
];

export const SPRITE_GROUPS = [
  {
    nombre: 'Criaturas',
    sprites: [
      ...ANIMALS.map((kind) => ({
        nombre: ANIMAL_NAMES[kind],
        frames: 3,
        canvas: (frame) => animalCanvas(kind, frame),
      })),
      ...DUENDES.map(({ nombre, variante }) => ({
        nombre,
        frames: DUENDE_FRAMES[variante],
        canvas: (frame) => duendeCanvas(variante, frame),
      })),
      ...PANADEROS.map(({ nombre, variante }) => ({
        nombre,
        frames: PANADERO_FRAMES[variante],
        canvas: (frame) => panaderoCanvas(variante, frame),
      })),
      ...PASTELEROS.map(({ nombre, variante }) => ({
        nombre,
        frames: PASTELERO_FRAMES[variante],
        canvas: (frame) => pasteleroCanvas(variante, frame),
      })),
    ],
  },
  {
    nombre: 'Plantas',
    sprites: [
      ...GRASS_SEEDS.map((seed, i) => ({
        nombre: `Hierba ${i + 1}`,
        canvas: () => grassTuftCanvas(seed),
      })),
      { nombre: 'Trigo verde', canvas: () => wheatCanvas(false) },
      { nombre: 'Trigo maduro', canvas: () => wheatCanvas(true) },
      ...FLOWERS.map(([petal, heart, nombre]) => ({
        nombre,
        canvas: () => flowerCanvas(petal, heart),
      })),
    ],
  },
  {
    nombre: 'Árboles',
    sprites: Array.from({ length: TREE_VARIANTS }, (_, variant) => ({
      nombre: `Pino ${variant + 1}`,
      canvas: () => treeCanvas(variant, TREE_SEED + variant * 37 + 11),
    })),
  },
];