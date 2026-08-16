/* Punto de entrada. Carga los assets (con respaldo procedural) y arranca. */
import { Assets } from './assets.js';
import { startGame } from './game.js';

Assets.load()
  .then(() => startGame())
  .catch(() => startGame()); // si algo falla en la carga, el juego arranca con respaldos
