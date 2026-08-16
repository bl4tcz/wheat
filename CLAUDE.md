# CLAUDE.md

Las reglas de este proyecto están en un solo sitio, compartidas con cualquier
otro agente:

@AGENTS.md

Las reglas de código completas están en el §7 de ese archivo, y el §8 dice
quién vigila cada una. Resumen de lo que no se negocia:

1. `npm run check` en verde antes de dar nada por terminado. Si el cambio se ve
   o se juega, `npm run check:full`.
2. Three.js está clavado en r128: la API moderna no falla, se ignora en
   silencio.
3. Módulos de 300 líneas como mucho, export por nombre, sin clases: el estado
   vive en fábricas `createAlgo()`.
4. Todo en español, y en la interfaz sin palabras raras.
5. Regla nueva, prueba nueva. Si no se puede automatizar, dilo.
