# TURBO RIZO — juego de carreras para móvil (empezado 2027-01-01)
Pedido del usuario: carreras estilo Hot Wheels (serie de Netflix) con nombres y diseños propios; editor de circuitos, coches y piloto personalizables, villano y volantes dorados.
- Carpeta `turborizo/` (three.js, sin imágenes: todo se genera por código). Independiente de GREVOS. Artifact privado: https://claude.ai/artifact/36r8scYSsSdLmDAMp3ebiB (slug 110346f2-d19e-43c7-a8bb-2eeaea5afde4). NO está en Vercel.
- `js/data.js`: coches, opciones, pilotos, mundos, niveles (una letra por pieza) y diálogos. `track.js`: piezas y cierre automático. `cars.js`/`pilot.js`: modelos. `world.js`: 4 mundos y bestias. `race.js`: física, rivales, objetos. `main.js`: menús, editor y HUD.
- 4 mundos × 3 carreras; 3 volantes por carrera (podio, ganar, el flotante) = 36. Villano: Barón Óxido; mentora: Jefa Bujía. Jefes: Megapulpo, Cobra Muelle, Dragón Caldera, Garra Titán.
- 7 coches (El Yunque al vencer la Fortaleza), 17 piezas de circuito, 6 pilotos base editables. Moneda: tuercas. Guardado local `turborizo1`.
- Dificultad: `dif` en `ACC.correr` (main.js). Pruebas en `tools/turborizo/` (servidor en el puerto 8765 desde `turborizo/`).
- Sin probar en un móvil real: rendimiento y tacto de los controles. Baja la calidad solo si va lento.
