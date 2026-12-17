# Juego Roblox "MODO NPC" (nombre provisional)
- Idea: camuflarse como NPC en un museo, cumplir misión (robar/fotos/cambiazo) y escapar. Un solo jugador. Futuro: parque (policía), centro comercial.
- El usuario quiere basarse en "Tontics: Gallery Heist": solo el género/mecánicas, nunca copiar nombre/arte/niveles. Investigado: es de Steam, multijugador 2-8, guardias HUMANOS, sin medidor; 100 NPCs con rutinas suaves; hueco en la pared alerta; arresto erróneo = pánico. Aquí imitamos esa "mirada humana" con guardias IA.
- Código en `roblox/juego_npc/` (src = Rojo; build = Lune construye museo y plaza). Entregable: `entregables/ModoNPC.rbxl` (Archivo → Abrir desde archivo).
- Regenerar: `build.sh` (rojo 7.6.1 + lune 0.10.4 de GitHub releases). Vista previa: three.js + Playwright (scratchpad, no en repo).
- Ojo Lune: Position no funciona (usar CFrame) y CFrame.lookAt falla hacia ±Z (construir.luau usa uno propio).
- Estado 2026-12-17: v3. Núcleo = "¿cuándo no eres un NPC?" (sospecha por conductas raras vistas por guardias; robar/cambiar visto = 100 al instante). Sin cámaras de seguridad (el usuario las quitó). NPCs en grupos sin correr/saltar. Guardias: Patrulla/Observar/Investigar(te sigue)/Persecución. Cámara 360° con ratón. Sentarse/levantarse con E. Luz rebajada (T-rex sobreexpuesto). Sin probar en Studio.
- El usuario es novato en Studio: explicar paso a paso (su Studio está en español).
- v4 (2026-12-17): NPCs 4,5-7 de velocidad (jugador 6). Guardia que sospecha te sigue a 14 studs (no se echa encima), mín. 10 s, avisa por radio. Hueco robado visto = ALERTA (x1,5). Flechas ←→ giran cámara.
- v5 (2026-12-17): el usuario pidió la dinámica de Tontics: EQUIPOS de jugadores (ladrones vs guardias humanos). Museo igual. 1 jugador = modo práctica con guardias IA (Sospecha.lua). Detenciones 3, inocente = pánico, celda en Seguridad con rescate (E 5 s). Probar con Clientes y servidores.
