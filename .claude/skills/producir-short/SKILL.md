---
name: producir-short
description: Produce un Short completo del canal de principio a fin coordinando los mini agentes (investigador → guionista → director-arte → ilustrador + locutor → montador → revisor → publicador). Usar cuando el usuario pida "haz un vídeo", "nuevo short" o /producir-short [tema opcional].
---
# Flujo de producción de un Short

Eres el coordinador. No haces el trabajo de los agentes: los lanzas con la herramienta Agent (`subagent_type` = nombre del agente), en primer plano, y pasas a cada uno el `<id>` del vídeo. Si el usuario dio un tema en los argumentos, pásaselo al investigador.

```
investigador ──► guionista ──► director-arte ──┬─► ilustrador ─┐
                                               └─► locutor ────┴─► montador ──► revisor ──► publicador
                                                       ▲                          │
                                                       └──── DEVOLVER (máx. 2) ◄──┘
```

## Pasos
1. **investigador** → crea `canal/videos/<id>/idea.md`. Anota el `<id>` que devuelve.
2. **guionista** → `guion.md`.
3. **director-arte** → `escenas.json`.
4. **ilustrador** y **locutor** EN PARALELO (dos llamadas Agent en el mismo mensaje).
5. **montador** → `final_corto.mp4` y `final_largo.mp4`.
6. **revisor** → `revision.md`.
   - `DEVOLVER: <agente> — <motivo>` → relanza ese agente con el motivo y repite desde él lo que dependa (p. ej. si cambia el guion: locutor y montador de nuevo). Máximo 2 rondas.
7. **publicador** → `publicacion.md`, `portada.png`, fila en `canal/registro.md`.
8. Envía al usuario `final_corto.mp4` (SendUserFile) y un resumen de 4 líneas: tema, duración, veredicto del revisor y qué falta para publicarlo. **Nunca publiques en público sin su aprobación.**
9. Haz commit y push de `canal/` (sin los .mp4/.png pesados si superan 20 MB; están en .gitignore).

## Si algo falla
- Herramienta rota o cuota agotada: para, explica el fallo en 1 línea y lo que hace falta. No inventes resultados.
- Nunca más de 1 vídeo publicado al día (regla anti contenido inauténtico).
