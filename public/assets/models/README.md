# Modelos GLTF

Suelta aquí archivos **.glb** con estos nombres exactos (el AssetManager los detecta solo):

| Archivo             | Qué es                    | Notas de escala/orientación |
|---------------------|---------------------------|-----------------------------|
| `harvester.glb`     | Trilladora a vapor        | ~2 u de ancho, mira a −Z, origen en la base |
| `mill.glb`          | Molino                    | idem |
| `bakery.glb`        | Panadería                 | idem |
| `house.glb`         | Casa del aldeano (opc.)   | ~6 u de ancho |
| `cart.glb`          | Carreta del Rey (opc.)    | ~2.6 u de ancho |
| `wheat.glb`         | Mata de trigo (opc.)      | ~1 u de alto |

1 unidad ≈ 1 parcela ≈ 2.2 m. Centra el modelo en el origen, con la base en Y=0.
Si un archivo no está, el juego usa su modelo procedural de respaldo (todo sigue funcionando).

## De dónde sacar modelos con licencia (CC0 / gratis)
- **kenney.nl** — packs low-poly CC0 (medieval, farm).
- **quaternius.com** — modelos low-poly CC0.
- **poly.pizza** — buscador de modelos (muchos CC0/CC-BY).
- **sketchfab.com** — filtra por "Downloadable" + licencia CC.
Exporta a .glb (Blender: File → Export → glTF Binary).
