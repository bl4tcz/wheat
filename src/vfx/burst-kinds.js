/* Tipos de VFX de sprite. `additive` reserva el blending aditivo para lo
   que debe brillar contra el fondo oscuro; el polvo va en blending normal. */
export const BURST_KINDS = {
  reap:  { core: '#fff3a8', edge: '#ffc41f', additive: true,  scale: 0.85 },
  till:  { core: '#9c8a63', edge: '#5c4c3a', additive: false, scale: 1.05 },
  coin:  { core: '#fff8d0', edge: '#ffd23f', additive: true,  scale: 0.65 },
  ember: { core: '#ffd98a', edge: '#ff5a14', additive: true,  scale: 1.2 },
  steam: { core: '#cdd6ee', edge: '#7b86a8', additive: false, scale: 1.3 },
};
