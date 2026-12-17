# Juego Roblox "MODO NPC" (nombre provisional)
- Idea: camuflarse como NPC en un museo, cumplir misión (robar/fotos/cambiazo) y escapar. Un solo jugador. Futuro: parque (policía), centro comercial.
- El usuario quiere basarse en "Tontics: Gallery Heist": solo el género/mecánicas, nunca copiar nombre/arte/niveles.
- Código en `roblox/juego_npc/` (src = Rojo; build = Lune construye museo y plaza). Entregable: `entregables/ModoNPC.rbxl` (Archivo → Abrir desde archivo).
- Regenerar: `build.sh` (rojo 7.6.1 + lune 0.10.4 de GitHub releases). Vista previa: three.js + Playwright (scratchpad, no en repo).
- Ojo Lune: Position no funciona (usar CFrame) y CFrame.lookAt falla hacia ±Z (construir.luau usa uno propio).
- Estado 2026-12-17: v2 hecha (9 salas, lobby, 4 misiones, 40 NPCs, 10 guardias, 7 cámaras). Sin probar en Studio: pendiente que el usuario lo pruebe y pase errores de Salida.
- El usuario es novato en Studio: explicar paso a paso (su Studio está en español).
