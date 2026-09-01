import * as THREE from 'three';
import { STYLE } from '../style/settings.js';
import { MODEL_GROUPS } from './models-catalog.js';
import { createModelStage } from './model-stage.js';
import { watchRender } from '../harness.js';
import { animarFlechas } from '../world/cinta-mesh.js';

/* Visor de /dev/models: el catálogo flotando en una rejilla, cada modelo en su
   torno. Un clic sobre uno (o sobre su ficha abajo) lo lleva al detalle: se
   reencuadra a su tamaño real y se puede girar arrastrando y acercar con la
   rueda. Escape o el botón vuelven a la rejilla. La cámara orbita el origen;
   el modelo gira despacio en el sitio mientras no se arrastra. */

const UNIDAD_REJILLA = 2.2;   // altura a la que se normaliza cada modelo
const PASO_REJILLA = 3.6;     // separación entre centros de la rejilla
const COLUMNAS = 6;
const GIRO_REJILLA = 0.35;    // rad/s del torno en la rejilla
const GIRO_DETALLE = 0.22;    // rad/s del torno en el detalle
const GIRO_PIEZAS = 0.5;      // rad/s de aspas y brazos de las máquinas
const ZOOM_MIN = 0.9;
const ZOOM_MAX = 14;
const MARGEN_ENCUADRE = 1.35;

const METADATA = (id, nombre, grupo) => ({ id, nombre, grupo });
const RAD_TO_DEG = Math.PI / 180;

export function mountModels(dev, { back, leaveToGame }) {
  dev.className = 'dev-full';
  dev.style.display = 'flex';

  const header = document.createElement('div');
  header.className = 'dev-top';
  const btn = (texto, onClick) => {
    const node = document.createElement('button');
    node.className = 'dev-btn';
    node.textContent = texto;
    node.addEventListener('click', onClick);
    return node;
  };
  header.append(btn('← Menú', back), btn('Al juego', leaveToGame));

  const title = document.createElement('h1');
  title.textContent = 'Modelos 3D';

  const stage = document.createElement('div');
  stage.className = 'dev-stage';

  dev.append(header, title, stage);
  const escena = createModelStage(stage);
  const { scene, camera, renderer, composer } = escena;

  const label = document.createElement('div');
  label.className = 'dev-label';
  const labelName = document.createElement('b');
  const labelHint = document.createElement('span');
  label.append(labelName, labelHint);
  stage.append(label);

  const chips = document.createElement('div');
  chips.className = 'dev-chips';
  stage.append(chips);

  /* --- catálogo --- */
  const entradas = [];
  for (const grupo of MODEL_GROUPS) {
    for (const modelo of grupo.modelos) {
      const root = modelo.construir();
      const meta = METADATA(modelo.id, modelo.nombre, grupo.nombre);
      root.userData.modelo = meta;
      root.traverse((o) => { if (o.isMesh) o.userData.modelo = meta; });
      scene.add(root);
      entradas.push({ id: modelo.id, nombre: modelo.nombre, root, fase: entradas.length * 1.9 });
    }
  }
  /* El granero muestra sus tramos de llenado: el modelo se ve completo. */
  for (const entrada of entradas) {
    if (entrada.root.userData.tramos) {
      for (const tramo of entrada.root.userData.tramos) tramo.visible = true;
    }
  }

  const caja = new THREE.Box3();
  const tam = new THREE.Vector3();
  for (const entrada of entradas) {
    caja.setFromObject(entrada.root);
    caja.getSize(tam);
    const max = Math.max(tam.x, tam.y, tam.z, 0.001);
    entrada.escala = UNIDAD_REJILLA / max;
  }

  const filas = Math.ceil(entradas.length / COLUMNAS);
  for (let i = 0; i < entradas.length; i++) {
    const fila = Math.floor(i / COLUMNAS);
    const col = i % COLUMNAS;
    entradas[i].pos = {
      x: (col - (COLUMNAS - 1) / 2) * PASO_REJILLA,
      z: (fila - (filas - 1) / 2) * PASO_REJILLA,
    };
  }

  /* --- fichas para saltar directo a un modelo --- */
  const fichas = new Map();
  for (const entrada of entradas) {
    const ficha = document.createElement('button');
    ficha.className = 'dev-chip';
    ficha.textContent = entrada.nombre;
    ficha.addEventListener('click', () => aDetalle(entrada));
    chips.appendChild(ficha);
    fichas.set(entrada.id, ficha);
  }
  const refFicha = (sel) => {
    for (const [id, ficha] of fichas) ficha.className = 'dev-chip' + (sel && sel.id === id ? ' sel' : '');
  };

  /* --- estados y cámara --- */
  let modo = 'rejilla';
  let seleccion = null;
  let yaw = 0.6;
  let pitch = 0.32;
  let dist = 6;
  let arrastrando = false;
  let ultX = 0;
  let ultY = 0;

  function encuadrarRejilla() {
    const span = Math.max((filas - 1) * PASO_REJILLA, (COLUMNAS - 1) * PASO_REJILLA);
    dist = (span / 2) / Math.tan(STYLE.visor.fov * RAD_TO_DEG / 2) * MARGEN_ENCUADRE;
    pitch = 0.5;
    yaw = 0.6;
    actualizarOrbita();
  }

  function actualizarOrbita() {
    camera.position.set(
      dist * Math.cos(pitch) * Math.sin(yaw),
      dist * Math.sin(pitch),
      dist * Math.cos(pitch) * Math.cos(yaw),
    );
    camera.lookAt(0, 0, 0);
  }

  function aRejilla() {
    modo = 'rejilla';
    seleccion = null;
    for (const entrada of entradas) {
      entrada.root.visible = true;
      entrada.root.position.set(entrada.pos.x, 0, entrada.pos.z);
      entrada.root.scale.setScalar(entrada.escala);
      entrada.root.rotation.y = entrada.fase;
    }
    encuadrarRejilla();
    labelName.textContent = '';
    labelHint.textContent = 'clic en un modelo para verlo a detalle · abajo puedes saltar directo';
    refFicha(null);
  }

  function aDetalle(entrada) {
    modo = 'detalle';
    seleccion = entrada;
    for (const otra of entradas) otra.root.visible = (otra === entrada);
    entrada.root.position.set(0, 0, 0);
    entrada.root.scale.setScalar(1);
    entrada.root.rotation.y = entrada.fase;
    caja.setFromObject(entrada.root);
    const esfera = new THREE.Sphere();
    caja.getBoundingSphere(esfera);
    const radio = Math.max(esfera.radius, 0.3);
    dist = Math.max(ZOOM_MIN, radio / Math.tan(STYLE.visor.fov * RAD_TO_DEG / 2) * MARGEN_ENCUADRE);
    dist = Math.min(dist, ZOOM_MAX);
    actualizarOrbita();
    labelName.textContent = entrada.nombre;
    labelHint.textContent = 'arrastra para girar · rueda para acercar · Esc para volver';
    refFicha(entrada);
  }

  /* --- interacción --- */
  const rayo = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  function pick(ev) {
    const rect = renderer.domElement.getBoundingClientRect();
    ndc.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
    ndc.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
    rayo.setFromCamera(ndc, camera);
    const blancos = entradas.filter((e) => e.root.visible).map((e) => e.root);
    const hits = rayo.intersectObjects(blancos, true);
    if (!hits.length) return;
    const meta = hits[0].object.userData.modelo;
    const entrada = entradas.find((e) => e.id === meta.id);
    if (entrada) aDetalle(entrada);
  }

  renderer.domElement.addEventListener('pointerdown', (ev) => {
    if (modo === 'detalle') {
      arrastrando = true;
      ultX = ev.clientX;
      ultY = ev.clientY;
    } else {
      pick(ev);
    }
  });
  addEventListener('pointermove', (ev) => {
    if (!arrastrando) return;
    yaw -= (ev.clientX - ultX) * 0.008;
    pitch += (ev.clientY - ultY) * 0.008;
    pitch = Math.max(-1.2, Math.min(1.2, pitch));
    ultX = ev.clientX;
    ultY = ev.clientY;
    actualizarOrbita();
  });
  addEventListener('pointerup', () => { arrastrando = false; });
  renderer.domElement.addEventListener('wheel', (ev) => {
    if (modo !== 'detalle') return;
    ev.preventDefault();
    dist *= ev.deltaY > 0 ? 1.1 : 0.9;
    dist = Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, dist));
    actualizarOrbita();
  }, { passive: false });
  const onKey = (ev) => { if (ev.key === 'Escape' && modo === 'detalle') aRejilla(); };
  addEventListener('keydown', onKey);

  /* --- bucle --- */
  const drawn = watchRender(renderer, scene);
  let raf = 0;
  let ultimo = 0;
  function frame(now) {
    const dt = Math.min(0.05, (now - ultimo) / 1000 || 0);
    ultimo = now;
    const clock = now / 1000;
    for (const entrada of entradas) {
      const giro = modo === 'detalle' && seleccion === entrada ? GIRO_DETALLE : GIRO_REJILLA;
      if (modo === 'rejilla' || seleccion === entrada) entrada.root.rotation.y += dt * giro;
      const spin = entrada.root.userData.spin;
      if (spin) spin.rotation[entrada.root.userData.spinAxis] += dt * GIRO_PIEZAS;
      const animales = entrada.root.userData.animales;
      if (animales) {
        for (const animal of animales) {
          animal.group.rotation.y = Math.atan2(
            camera.position.x - entrada.root.position.x,
            camera.position.z - entrada.root.position.z,
          ) - entrada.root.rotation.y;
        }
      }
    }
    animarFlechas(entradas.map((e) => ({ mesh: e.root })), clock);
    composer.render();
    raf = requestAnimationFrame(frame);
  }
  raf = requestAnimationFrame(frame);

  aRejilla();

  window.__harness = {
    version: 1,
    snapshot: () => ({
      ...drawn,
      modo,
      seleccion: seleccion ? seleccion.nombre : null,
      modelos: entradas.length,
    }),
    debug: {
      detalle(nombre) {
        const entrada = entradas.find((e) => e.nombre === nombre);
        if (entrada) aDetalle(entrada);
        return Boolean(entrada);
      },
      rejilla() { aRejilla(); },
    },
  };

  function dispose() {
    cancelAnimationFrame(raf);
    removeEventListener('keydown', onKey);
    escena.dispose();
    delete window.__harness;
  }
  dev._dispose = dispose;
}