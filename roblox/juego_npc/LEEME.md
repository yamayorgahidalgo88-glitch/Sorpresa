# MODO NPC (nombre provisional)

Juego de Roblox: te haces pasar por un visitante NPC en un museo, cumples una misión (robar, hacer fotos, cambiar un cuadro) y escapas. El reto principal: que los guardias no noten que NO eres un NPC.

## Abrirlo
Roblox Studio → **Archivo → Abrir desde archivo** → `entregables/ModoNPC.rbxl` → **Probar** (▶).

## Qué hay
- **Lobby**: plaza delante del museo con cámara de cine, menú (Jugar, Cómo se juega, escenarios).
- **Museo** de 9 salas: Vestíbulo, Gran Salón (dinosaurio), Galería Clásica, Arte Moderno, Cafetería, Escultura, Antiguo Egipto, Sala de las Joyas y Paisajes (con sala de Seguridad prohibida).
- **40 visitantes NPC** (solos, en pareja o en familia; miran cuadros, leen placas, se sientan; nunca corren ni saltan) y **10 guardias** que patrullan, se paran a observar a la gente, te siguen si sospechan (?) y te persiguen al 100 % (!). Sin cámaras de seguridad.
- **Qué te delata** (si un guardia te ve): correr, saltar, zona prohibida, hacer eses, quedarte plantado sin mirar nada, mirar fijamente a un guardia, pasar de las obras. Robar o hacer el cambiazo delante de un guardia = persecución al instante.
- **Controles**: ratón = cámara 360° · rueda = zoom · E = acción / sentarte / levantarte (moverte también te levanta) · Shift = correr · 1-2 gestos.
- **4 misiones** al azar (Diamante Azul, Máscara del Faraón, Fotos prohibidas, El cambiazo), con 8 minutos.

## Carpetas
- `src/` → scripts del juego (Rojo). `src/shared/Config.lua` tiene todos los números ajustables; `Misiones.lua`, las misiones.
- `build/` → construye el museo y la plaza por código (`museo.luau`, `plaza.luau`, `kit.luau`).
- `build.sh` → regenera el `.rbxl` (necesita `rojo` y `lune`).

## Solo un jugador
En Studio: Inicio → Configuración del juego → Lugares → Máximo de jugadores = 1 (cuando lo publiques).
