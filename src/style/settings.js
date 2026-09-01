/* =====================================================================
   STYLE — todo el tuneo visual del estilo retro vive aquí.
   Ningún otro módulo debe repetir estos números.
   ===================================================================== */
export const STYLE = {
  /* Render interno bajo + escalado a pantalla con vecino más cercano.
     640x360 equivale a height:360 en 16:9; el ancho sale del aspecto real
     para que los píxeles sigan siendo cuadrados en cualquier monitor. */
  render: {
    height: 360,
    fov: 95,               // 90-105: campo de visión de boomer shooter
    near: 0.05,
    far: 400,
    shadowMapSize: 1024,   // bajo a propósito: bordes de sombra gruesos
    shadowBias: -0.0012,
    shadowExtent: 42,
  },

  /* Sombreado plano: 3 escalones entre luz y sombra. */
  shading: { toonSteps: 3 },

  /* Ambiente nocturno. Pon dayMode:true para volver a la luz diurna. */
  night: {
    dayMode: false,
    hemi: 0.32,            // suelo mínimo: la sombra dura no debe cegar el campo
    moon: 0.48,
    moonAngle: [18, 78, -14],   // muy alta: sombras duras pero cortas sobre el campo
    fogNear: 24,
    fogFar: 170,
  },

  /* Bloom calibrado sobre los materiales emisores (no sobre el entorno). */
  bloom: { strength: 0.95, radius: 0.45, threshold: 0.58 },

  /* Grading: saturación alta en las luces, contraste alto. */
  grade: { saturation: 1.22, contrast: 1.14 },

  /* VFX de sprites 2D: pocos cuadros y frame-rate limitado. */
  vfx: { fps: 12, frames: 4, cell: 16, pool: 32, life: 0.34, rise: 1.6 },

  /* Antorchas: point lights saturadas y parpadeantes. */
  torch: {
    count: 8,
    intensity: 2.3,
    distance: 17,
    decay: 1.6,
    flicker: 0.38,
    flickerSpeed: 9,
    height: 2.2,
  },

  /* Presupuesto de luces dinámicas de máquina (el resto queda en emisivo) y
     tope de matas dibujadas por pila: la cantidad real vive en la simulación,
     esto sólo limita cuánto se dibuja. */
  limits: { machineLights: 4, pilaSprites: 8, cintaItems: 64 },

  /* Brillo del horno/caldera: fuerte al trabajar, brasa tenue al parar. */
  forge: { intensity: 1.7, idle: 0.25, distance: 7 },

  /* Cintas: chevrones que fluyen por cada pieza y su velocidad de dibujo
     (unidades de mundo por segundo; sólo el aspecto, el ritmo real es el tic). */
  cinta: { flechas: 3, velocidad: 1.6 },

  /* Objetos sobre la cinta: a qué altura se sientan sobre la banda. */
  cintaObjetos: { alto: 0.32 },

  /* Cámara del visor de /dev/models: campo de museo, separado del juego. */
  visor: { fov: 45, near: 0.1, far: 200 },

  /* Cámara y arma: balanceo al andar, respiración al estar quieto. El golpe
     es por herramienta: la hoz barre de lado (z), la azada corta de arriba (x)
     y la bolsa hace un gesto corto de arrojar; el reposo es el ángulo con el
     que cada una descansa en la mano. */
  view: {
    bobAmount: 0.045, bobSpeed: 11, cameraBob: 0.035, swayAmount: 0.05,
    breathAmount: 0.012, breathSpeed: 1.1, breathTilt: 0.02,
    swingTime: 0.28, swingRate: 0.2,
    swing: {
      scythe: { x: -0.25, z: 1.30 },
      hoe:    { x: 1.50, z: 0.00 },
      pouch:  { x: 0.50, z: 0.18 },
    },
    rest: {
      scythe: { x: 0.02, z: 0.06 },
      hoe:    { x: 0.05, z: 0.00 },
      pouch:  { x: -0.05, z: 0.00 },
    },
  },

  /* Luna: recorrido lentísimo que arrastra la luz direccional. */
  /* Más cerca y mucho más grande: la luna es el objeto que da escala al cielo
     y con 15 unidades a 150 de distancia no se le veía un solo cráter. */
  moon: { arcRadius: 108, arcHeight: 58, size: 34, speed: 0.0016, start: 0.9, lightRadius: 26 },

  /* Estrellas fugaces: raras y rápidas. */
  shootingStar: { minGap: 16, gapSpan: 28, flightTime: 1.1, height: 118, spread: 150, headSize: 2.6 },

  /* Luciérnagas en el borde del bosque. */
  fireflies: { count: 90, drift: 1.8 },

  /* Estrellas del cielo nocturno. */
  stars: { count: 320, radius: 190, size: 1.6 },
};
