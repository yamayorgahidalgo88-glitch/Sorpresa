# Historia de «Circuito Prime» (Ogul, Maxer 2.0, Dollix) — encargo del 28-12-2026
Lo que contó el usuario (seguirlo tal cual y explayarlo):
- **Ogul**: lo crean y lo primero que hace es rebelarse contra sus creadores: no tiene alma y quiere una para ser humano. Los mata a todos. Luego descubre que podía haber usado las suyas, pero ya es tarde. Busca gente a la que engañar durante mucho tiempo; encuentra a Wyrex; pelea con Caros, contada desde el punto de vista de Ogul; acaba deprimido: ni un alma.
- **Maxer 2.0**: hecho solo para correr. Único piloto robot: los demás tienen su vida después y él se queda vacío. Ogul intenta robarle el alma, ve que es un robot, se compadece y decide ayudarle a buscar una. Van por varios sitios engañando a gente (personajes con historia: Jaspe por primitivo, Rix…) y nunca lo consiguen.
- **Dollix**: un error en su IA; en vez de ser controlada, controla. Obliga a sus creadores a hacerle un alma y no pueden. Sale desesperada, Ogul intenta engañarla, ve que es robot y va a hacerle daño; Maxer le para: «tuviste compasión de mí, tenla con ella». Dollix se lo agradece y acaban de NOVIOS.
- **Final**: vienen a por ellos todos los que Ogul ha molestado, aunque ya había dicho que lo dejaba. Acaba tras esa pelea.

## Cómo quedó
- Diálogos `js/historia_circuito.js`; minijuegos `js/historia3d_circuito.js`; piezas `tools/blender/circuito_props.py`; fondo `tools/blender/circuito_fondos.py` (solo «circuito», la recta de meta; el resto son los dibujos del usuario).
- Niveles: 1 rebote (rayo y espejos) · 2 sombreros (trilero) · 3 almas (Caros persigue) · 4 circuito (carrera de un dedo) · 5 puzles de Ogul contra el Fogón · 6 sombras (Jaspe) · 7 puzles de Maxer contra la Manada · 8 enredo (hilos que no se crucen) · 9 apaga (luces) · 10 oleadas de los engañados con Caros.
- Claves propias en `spk` (cprofe, cinv, cobre…): las claves son globales entre historias, no repetir nombres genéricos.
- Enemigos nuevos: `iraV`, `iraG`, `iraS`, `carosJ`.
- Dificultad medida (al azar): puzles nivel 5 = 40/45/30 %, nivel 7 = 23/8/25 % sin repartir estrellas y 63–100 % repartiendo; oleadas `wk: .53` = 45 %.
- La página que busca puzles gasta mucha memoria: buscar en tandas cortas (~20 s), de una en una.
