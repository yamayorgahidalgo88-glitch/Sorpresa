# NPC Simulator (antes "MODO NPC")

Juego de Roblox por equipos: **ladrones** disfrazados de visitantes entre decenas de NPCs contra **guardias** (también jugadores) que tienen que descubrirlos. Con un solo jugador en el servidor hay un **modo práctica** contra guardias IA con barra de sospecha.

## Reglas (modo equipos, 2-8 jugadores)
- Papeles al azar: 1 guardia (2-3 jugadores), 2 (4-6), 3 (7-8). El resto, ladrones.
- Todos (ladrones y guardias) aparecen en un sitio al azar del museo, cada uno en una sala distinta y lejos de los demás.
- Ladrones: cumplen la misión común y ganan si uno escapa por la entrada con todo hecho.
- Guardias: detienen con E o clic a quien tengan delante. 3 detenciones cada uno; detener a un inocente gasta una y provoca PÁNICO (los NPCs corren 15 s). Si un guardia ve el hueco de lo robado, se avisa a todos los guardias.
- Detenido = a la celda de Seguridad. Otro ladrón puede abrirla manteniendo E en la reja (5 s).
- Ganan los guardias si todos los ladrones están en la celda o se acaba el tiempo (8 min). Chat de equipo = radio.

## Publicarlo en Roblox
1. Abre el `.rbxl` en Studio → **Archivo → Publicar como…** → **Crear nueva experiencia** (nombre, descripción, género, dispositivos) → **Crear**.
2. **Archivo → Administrar audiencia** (se activa al publicar) → **Pública**. Máximo de jugadores **8**: **Archivo → Configuración de experiencia → Lugares** (o en el Creator Hub: el lugar → Acceso/Servidor).
3. En el Creator Hub (create.roblox.com) rellena el **cuestionario de madurez y cumplimiento**; sin él no se puede hacer pública.
4. Sube un icono y miniaturas, y pruébala con alguien desde la web antes de anunciarla.

## Abrirlo
Roblox Studio → **Archivo → Abrir desde archivo** → `entregables/ModoNPC.rbxl` → **Probar** (▶).

## Qué hay
- **Lobby**: plaza delante del museo con cámara de cine, menú (Jugar, Cómo se juega, escenarios).
- **Museo de dos plantas**. Abajo, 9 salas: Vestíbulo, Gran Salón (dinosaurio), Galería Clásica, Arte Moderno, Cafetería, Escultura, Antiguo Egipto, Sala de las Joyas y Paisajes (con Seguridad/celda). Arriba (escaleras dobles del Gran Salón, que ahora es un atrio con balcones): Retratos, Renacimiento, Impresionismo, Dibujos y Grabados y Fotografía, con unos 55 cuadros más y tabiques que hacen rincones. Debajo de cada escalera hay un hueco escondido.
- **50 visitantes NPC** (85 + 5 por ladrón en equipos) (solos, en pareja o en familia; miran cuadros, leen placas, se sientan; nunca corren ni saltan) y **13 guardias** (3 en la planta alta) que patrullan, se paran a observar a la gente, te siguen si sospechan (?) y te persiguen al 100 % (!). Sin cámaras de seguridad.
- **Qué te delata** (si un guardia te ve): correr, saltar, zona prohibida, hacer eses, quedarte plantado sin mirar nada, mirar fijamente a un guardia, pasar de las obras. Robar o hacer el cambiazo delante de un guardia = persecución al instante.
- **Controles**: ratón = cámara 360° · rueda = zoom · E = acción / sentarte / levantarte (moverte también te levanta) · Shift = correr · 1-2 gestos.
- **4 misiones** al azar (Diamante Azul, Máscara del Faraón, Fotos prohibidas, El cambiazo), con 8 minutos.

## Carpetas
- `src/` → scripts del juego (Rojo). `src/shared/Config.lua` tiene todos los números ajustables; `Misiones.lua`, las misiones.
- `build/` → construye el museo y la plaza por código (`museo.luau`, `plaza.luau`, `kit.luau`).
- `build.sh` → regenera el `.rbxl` (necesita `rojo` y `lune`).

## Solo un jugador
Probar con varios en Studio: pestaña **Probar** → *Clientes y servidores* → 2-3 jugadores → **Iniciar**.
Al publicar: Configuración del juego → Lugares → Máximo de jugadores = 8.
