/* =====================================================================
   PALETA CONTRASTANTE (estética Guns 'n Goblins)
   - Entorno: frío y desaturado (azules nocturnos, púrpuras, piedra, musgo
     apagado). Es el fondo; nunca debe competir por la atención.
   - Interactivo: cálido y saturado (trigo, monedas, fuego, brasas). Estos
     son los únicos colores que el bloom debe encender.
   ===================================================================== */
export const PALETTE = {
  /* --- entorno frío --- */
  night:      0x0a0e1c,
  skyZenith:  0x0b1024,
  skyMid:     0x1b2445,
  skyLow:     0x35335e,
  skyHorizon: 0x4a3f63,
  moonlight:  0x8fa8e8,
  stone:      0x4e5468,
  stoneDark:  0x353849,
  /* Rampa de dureza: cada escalón se ve claramente más oscuro y más frío que
     el anterior, para que el jugador lea el terreno sin apuntar. */
  soilSoft:   0x7a7266,
  soilFirm:   0x625d5c,
  soilStony:  0x4c4c58,
  soilRock:   0x38394a,
  tilled:     0x8a7a5e,
  moss:       0x233322,
  mossDark:   0x0f1a12,
  woodCold:   0x4a3a34,
  woodDark:   0x2e241f,
  plaster:    0x7d7590,
  roof:       0x50303c,
  metal:      0x8b93a8,
  brass:      0x8a6a3c,
  pine:       0x18332a,   // el cono va oscuro: el verde lo pone el ramaje
  waterDeep:  0x14243f,
  waterMid:   0x1e3a5e,
  waterGlint: 0x8fb4e8,
  reed:       0x2b4030,
  logBark:    0x3a2e26,
  firefly:    0xc8ff6a,
  road:       0x5b5148,
  roadRut:    0x453c35,
  thatch:     0x5a4a34,
  wallStone:  0x3f4358,

  /* --- viewmodel: albedo puro, por debajo del umbral de bloom --- */
  vmSkin:     0x8a5c38,
  vmCloth:    0x3e4830,
  vmWood:     0x4a3628,
  vmMetal:    0x6f7691,

  /* --- interactivo cálido y saturado --- */
  wheatGreen: 0x5fd23f,
  wheatRipe:  0xffc41f,
  coin:       0xffd23f,
  flame:      0xff8a1e,
  flameCore:  0xffd98a,
  ember:      0xff5a14,
  oven:       0xff7a22,
  window:     0xffb43c,
  pane:       0xc9862a,   // cristal: más apagado que la luz, o la fachada se lava
  flour:      0xf0e6c8,
  /* Colorways del toldo de cada puesto del mercado (claro y oscuro): el color
     del rayado dice qué vende cada uno antes de leer nada. */
  toldoTrigo: [0xe6b05a, 0xb0802a],
  toldoHarina:[0xf4ecd6, 0xdcc9a0],
  toldoTorta: [0xf29bb6, 0xd06a8c],
  danger:     0xe0362a,
  place:      0x4cff6a,
  reject:     0xff4040,
  preview:    0x7cc98a,   // cobertura de recogida/siembra: guía, no protagonista
  previewWarm:0xd8b76a,
  /* Objetos sobre las cintas, en orden trigo / harina / pan / huevo / leche /
     tarta / fruta / mermelada / queso / festín: saturados para leerse en
     marcha y de noche. Los cuatro últimos son el segundo acto (historias
     30–33): manzana roja, mermelada ámbar, queso amarillo, festín dorado. */
  cintaItems: [0xffc41f, 0xf0e6c8, 0xd1822f, 0xfff2d8, 0xdff2ee, 0xe06a8a,
    0xd94f3d, 0xd77a1e, 0xf2c14e, 0xffd23f],
  /* Acentos de geometría de los objetos de cinta: la paja del trigo, la costra
     de los cortes del pan, la franja del cartón y la crema y cereza de la tarta. */
  paja: 0xc99454,
  costra: 0x7a3f1c,
  lecheBanda: 0x57a8c9,
  tartaCrema: 0xfff1da,
  tartaCereza: 0xc9332c,

  /* --- flores y animales: manchas de color en la penumbra --- */
  petals:     [0xe8e2d0, 0xe8c44a, 0xd9584a, 0xa87ad9, 0xe0876a],
  cowHide:    0xd8d2c4,
  cowSpot:    0x3a3630,
  woolCoat:   0xc9c6bd,
  pigSkin:    0xb87a72,
  henBody:    0xe6e2d6,
  henComb:    0xc4432e,
  hoof:       0x2a2622,
};
