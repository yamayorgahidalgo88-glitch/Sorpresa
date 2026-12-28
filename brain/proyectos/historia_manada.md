# Historia de «La Manada Salvaje» (Mory, Rix, Lodon) — encargo del 28-12-2026
Lo que contó el usuario (seguirlo tal cual y explayarlo). La dinosauria de Rix en el juego se llama Rexy (el usuario dice «Rixi»).
1. **Mory**, hijo de Glacius, nace en los Soldados de las Nieves. Glacius, Yuki y Cryo le enseñan a combatir; muy contento. Minijuego: su entrenamiento.
2. Ya joven: en el castillo de nieve nunca pasa nada; siente que ellos están seguros pero el resto del mundo no. Mientras descansan se escapa de la montaña a comprobarlo. Llega a la ciudad, al casino; unos bandidos van a atacarlo y él lo defiende. Syle y Carl le dan las gracias.
3. Vuelve: le buscaban preocupados. Cuenta que hay mucha delincuencia y que quiere proteger y enseñar a combatir a los de fuera. Glacius le enseña el tanque que le había construido, le dice que está orgulloso, y Mory se va.
4. **Rix**: Batisko, Jaspe y Barny encuentran una cavidad llena de piedras preciosas enormes; Batisko se vuelve loco y se quedan varios días con un fuego. Una «piedra» era un bloque de hielo: se derrite y despiertan con una dinosauria y Rix encima (una niña de la prehistoria). Ella cree que la van a atacar → pelea contra ellos.
5. Minijuego: huir de la cueva.
6. Bosque, asustada. Minijuego: recoger materiales y construir una casa para las dos. Perfecta… hasta que Rexy entra y la destroza. Anochece, se meten en una cueva: allí está Mory; se asustan, él las calma y se quedan con él.
7. **Lodon**, tiburón estrella del zoo de las afueras; vive solo en una pecera enana, le dan de comer desde lejos y pasan de él. Minijuego: su espectáculo.
8. Tiene un tiburón de juguete de cuerda (nombre graciosillo a elegir). Coge sus cosas (solo eso) y se escapa con su pecerita. Minijuego NUEVO distinto a los que hay.
9. En el bosque topa con Rix y Mory, que le enseña a pelear para defenderse. Le dan una calurosa bienvenida y le invitan a probar. Minijuego de entrenar. Entre risas se hacen muy amigos.
10. El jefe del zoo ve caer las ventas, regaña a empleados y seguridad: no cobran hasta encontrarle. Le encuentran entrenando; pelea final; pierden y se van. La manada se queda en el bosque y crea un refugio gratis para animales que necesiten protección.

## Cómo quedó (28-12, versión 20261231a)
- Diálogos `js/historia_manada.js`; minijuegos `js/historia3d_manada.js`; fondos `tools/blender/manada_fondos.py` (+ `claro_noche.py`); piezas `manada_props.py`; atascos `tools/atasco.js`.
- Niveles: 1 bolanieve · 2 hielofino (casino) · 3 puzles Mory (bandidos) · 4 puzles Rix (contra Batisko, Jaspe y Barny) · 5 saltos · 6 casita · 7 piruetas · 8 atasco · 9 equipo · 10 oleadas de la gente del zoo.
- Tiburón de cuerda: «Mordisquín Tercero» («Chompy the Third»). Jefe del zoo: «Don Braulio» («Mr. Bruno»), figura `entrenador`; cuidadores `guia` y `capataz`; seguridad `agente`. Mory pequeño = figura `cria`; con tanque desde el nivel 3.
- Enemigos nuevos: `zooE`, `zooG`, `zooT`, `jefezoo` (game.js y `SKIN` en models.js).
- Dificultad medida: puzles 20-45 % al azar sin repartir estrellas, 60-100 % con ellas; oleadas `wk` .48 (con Mory disparando a los lados: .47 = 52 %, .485 = 28 % a la primera; muy sensible). Los 7 minijuegos se probaron con un bot.
