# Canal Shorts/TikTok con mini agentes (desde 2026-12-10)
- Objetivo: ingresos extra con canal faceless producido por IA. Principal YouTube Shorts (30-45 s), TikTok versión 61-75 s.
- Nicho elegido (el usuario delegó en mí): misterios/curiosidades/historia hispana, presentador búho "Lumen". Roblox descartado (RPM bajo, marca, política inauténtico).
- Identidad y reglas: `canal/BIBLIA.md`. Registro y lecciones: `canal/registro.md`.
- Agentes en `.claude/agents/`: investigador, guionista, director-arte, ilustrador, locutor, montador, revisor, publicador, analista.
- Flujos: `/producir-short [tema]` y `/analizar-canal` (`.claude/skills/`).
- Herramientas `canal/herramientas/` (README): imágenes FLUX Space→Pollinations, voz Piper local, montaje ffmpeg. Probado OK.
- Bloqueos: Space FLUX sin cuota; edge-tts no va (proxy WebSocket). Para monetizar: voz y API de imagen de pago, música en canal/recursos/musica/.
- YPP se endurece el 1-feb-2027 (20M vistas/90 días canales nuevos).
- Todo el canal debe ser GRATIS (solo paga el plan Pro de Claude): imágenes con Pollinations, voz Piper local, sin APIs de pago.
