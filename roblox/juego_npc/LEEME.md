# MODO NPC (nombre provisional)

Juego de Roblox: te haces pasar por un visitante NPC en un museo, cumples una misión (robar, hacer fotos, cambiar un cuadro) y escapas sin que te pillen los guardias ni las cámaras.

## Abrirlo
Roblox Studio → **Archivo → Abrir desde archivo** → `entregables/ModoNPC.rbxl` → **Probar** (▶).

## Qué hay
- **Lobby**: plaza delante del museo con cámara de cine, menú (Jugar, Cómo se juega, escenarios).
- **Museo** de 9 salas: Vestíbulo, Gran Salón (dinosaurio), Galería Clásica, Arte Moderno, Cafetería, Escultura, Antiguo Egipto, Sala de las Joyas y Paisajes (con sala de Seguridad prohibida).
- **40 visitantes NPC**, **10 guardias** con rutas y **7 cámaras** que giran.
- **4 misiones** al azar (Diamante Azul, Máscara del Faraón, Fotos prohibidas, El cambiazo), con 8 minutos.

## Carpetas
- `src/` → scripts del juego (Rojo). `src/shared/Config.lua` tiene todos los números ajustables; `Misiones.lua`, las misiones.
- `build/` → construye el museo y la plaza por código (`museo.luau`, `plaza.luau`, `kit.luau`).
- `build.sh` → regenera el `.rbxl` (necesita `rojo` y `lune`).

## Solo un jugador
En Studio: Inicio → Configuración del juego → Lugares → Máximo de jugadores = 1 (cuando lo publiques).
