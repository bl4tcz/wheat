/* Los techos y suelos que vigila la prueba de humo. Aquí y no repartidos por
   el guión, para que se vean todos de un vistazo al ajustarlos. */

export const BOOT_TIMEOUT = 30_000;

/* Cada draw call es una llamada al driver: si se disparan, el juego se
   arrastra en máquinas modestas. */
export const DRAW_CALL_CEILING = 950;

/* Three compila un bucle por luz puntual dentro de CADA material. */
export const LIGHT_CEILING = 14;

/* Suelo de cuadros con renderizado por software, que es lo peor que se va a
   encontrar; con GPU real sobra de largo. Sirve para cazar desplomes, no para
   medir rendimiento. */
export const MIN_FRAMES = 3;
