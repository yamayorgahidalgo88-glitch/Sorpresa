# Juego Roblox: hacerse pasar por NPC (idea, 2026-12-17)
- Idea del usuario: el jugador se camufla entre NPCs imitando su comportamiento. Escenarios: museo (guardias), parque (policía), más después.
- Si un guardia te ve sospechoso, te persigue, te atrapa y te saca del escenario.
- Debe ser original (inspirado en el género, no copia de un juego concreto).
- Plan propuesto: medidor de sospecha por jugador (servidor), NPCs con rutinas (PathfindingService), guardias con estados Patrulla → Investigar → Persecución → Captura, rondas con objetivo.
- 2026-12-17: hecha la fase 1 (prototipo del museo) en `roblox/juego_npc/` (Config, Museo.server, Cliente; instrucciones en LEEME.md). Sin probar en Studio aún (solo sintaxis comprobada).
- El museo se construye por código; NPCs y jugadores llevan la misma apariencia aleatoria (colores) y sin nombre.
- Siguiente: que el usuario lo pruebe; luego fase 2 (rondas, lobby, misiones) y fase 3 (parque).
