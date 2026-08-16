import * as THREE from 'three';
import { puffTexture } from '../vfx/puff-texture.js';

/* Nubes lejanas: seis sprites que cruzan el cielo y reaparecen por el otro
   lado. Van sin niebla a propósito, o se las comería a esa distancia. */
const COUNT = 6;
const SPEED = 0.6;
const EDGE = 95;

export function createClouds(scene) {
  const texture = puffTexture('#232a4a');
  const clouds = [];
  for (let i = 0; i < COUNT; i++) {
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, fog: false, opacity: 0.7, transparent: true, depthWrite: false }));
    const size = 20 + Math.random() * 26;
    sprite.scale.set(size * 1.6, size, 1);
    sprite.position.set(-90 + Math.random() * 180, 42 + Math.random() * 28, -40 - Math.random() * 60);
    scene.add(sprite);
    clouds.push(sprite);
  }
  return {
    update(clock, dt) {
      for (const cloud of clouds) {
        cloud.position.x += dt * SPEED;
        if (cloud.position.x > EDGE) cloud.position.x = -EDGE;
      }
    },
  };
}
