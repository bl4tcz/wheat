import * as THREE from 'three';
import { MACHINE_NAMES } from '../game/definitions.js';
import { makeMachineMesh } from '../world/machine-mesh.js';
import { KIND_LIST, makeCintaModelo } from '../world/cinta-modelos.js';
import { buildStall } from '../world/mercado-mesh.js';
import { buildingMaterials } from '../world/building-materials.js';

/* Catálogo de los modelos 3D para /dev/models. Cada entrada lleva el nombre
   que se enseña y el constructor que devuelve un THREE.Object3D listo para
   colocar con la base en el suelo. Los constructores se llaman bajo demanda:
   los materiales y las texturas se crean en el navegador, no al importar. */

const SEMILLA_CORRAL = 1;   // fija: el mismo corral sale en cada visita

const PRODUCTO_NAMES = {
  trigo: 'Trigo', harina: 'Harina', pan: 'Pan',
  huevo: 'Huevo', leche: 'Leche', tarta: 'Tarta',
  fruta: 'Fruta', mermelada: 'Mermelada', queso: 'Queso', festin: 'Festín',
};

const capitalize = (texto) => texto.charAt(0).toUpperCase() + texto.slice(1);

function construirProducto(id) {
  const { geometry, materials } = makeCintaModelo(id);
  return new THREE.Mesh(geometry, materials);
}

/* Los tres puestos del mercado comparten los materiales de la aldea; los
   construye el mismo módulo que los pinta en el mundo, para que el catálogo
   sea un diagnóstico fiel de lo que se ve. */
const PUESTOS = [
  { id: 'puesto-trigo', nombre: 'Puesto de trigo', kind: 'trigo' },
  { id: 'puesto-harina', nombre: 'Puesto de harina', kind: 'harina' },
  { id: 'puesto-torta', nombre: 'Puesto de tortas', kind: 'torta' },
];

export const MODEL_GROUPS = [
  {
    nombre: 'Máquinas',
    modelos: Object.keys(MACHINE_NAMES).map((id) => ({
      id,
      nombre: capitalize(MACHINE_NAMES[id]),
      construir: () => makeMachineMesh(id, SEMILLA_CORRAL),
    })),
  },
  {
    nombre: 'Productos de cinta',
    modelos: KIND_LIST.map((id) => ({
      id,
      nombre: PRODUCTO_NAMES[id],
      construir: () => construirProducto(id),
    })),
  },
  {
    nombre: 'Puestos del mercado',
    modelos: PUESTOS.map(({ id, nombre, kind }) => ({
      id,
      nombre,
      construir: () => buildStall(buildingMaterials(), kind),
    })),
  },
];