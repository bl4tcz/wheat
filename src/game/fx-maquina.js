import * as THREE from 'three';
import { PALETTE } from '../style/palette.js';

/* Dónde nace el humo y la luz de forja de cada máquina que los lleva: la
   posición es local del modelo y el color el del fuego interior. La panadería
   rota su columna con la chimenea de la cumbrera; el resto sale fijo al mundo,
   como estaba antes. La luz puntual la crea el que llama (presupuesto de 4). */

const FX = {
  bakery: { smoke: [0.5, 3.3, 0], light: [0, 0.75, -0.5], color: PALETTE.oven, rate: 1.4, rotar: true },
  pasteleria: { smoke: [0.5, 3.3, 0], light: [0, 0.8, -0.5], color: PALETTE.oven, rate: 1.4 },
  harvester: { smoke: [-0.3, 2.5, 0], light: [0, 0.6, 0.8], color: PALETTE.ember, rate: 1.1 },
  huerto: { smoke: [-0.36, 2.9, 0], light: [0, 0.8, 0.62], color: PALETTE.ember, rate: 1.1 },
  confiteria: { smoke: [-0.7, 2.4, 0], light: [0, 0.5, 0.9], color: PALETTE.oven, rate: 1.3 },
  /* La mesa no tiene chimenea: su humo es el vaho del festín y su luz, la vela. */
  mesa: { smoke: [0, 1.75, 0], light: [0, 1.3, 0], color: PALETTE.window, rate: 0.6 },
};

export function colocarFx(rec, mesh, smoke, addForgeLight) {
  const fx = FX[rec.type];
  if (!fx) return;
  const pos = new THREE.Vector3(...fx.smoke);
  if (fx.rotar) pos.applyEuler(mesh.rotation);
  pos.add(mesh.position);
  rec.smoke = smoke.add(pos.x, pos.y, pos.z, fx.rate, () => rec.working);
  addForgeLight(rec, fx.color, fx.light[1], fx.light[2]);
}