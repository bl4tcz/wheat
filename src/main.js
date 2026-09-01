/* Punto de entrada. En las rutas de debug (/dev) monta el panel de desarrollo
   sin partida; en cualquier otra, carga los assets (con respaldo procedural) y
   arranca el juego. */
import { Assets } from './assets.js';
import { startGame } from './game.js';
import { mountDev } from './debug/dev.js';

if (location.pathname === '/dev' || location.pathname === '/dev/sprites' || location.pathname === '/dev/models') {
  mountDev();
} else {
  Assets.load()
    .then(() => startGame())
    .catch(() => startGame()); // si algo falla en la carga, el juego arranca con respaldos
}
