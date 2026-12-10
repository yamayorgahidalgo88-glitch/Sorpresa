---
name: analizar-canal
description: Revisión semanal del canal con el agente analista a partir de las métricas que pase el usuario. Usar con /analizar-canal o cuando el usuario comparta métricas de YouTube/TikTok.
---
1. Si el usuario no ha pasado métricas, pídele en UNA frase capturas o cifras de YouTube Studio y TikTok de los vídeos de `canal/registro.md` sin métricas.
2. Lanza el agente `analista` (herramienta Agent, `subagent_type: analista`) con esas métricas.
3. Muestra al usuario el resumen de 5 líneas que devuelve.
4. Commit y push de `canal/registro.md`.
