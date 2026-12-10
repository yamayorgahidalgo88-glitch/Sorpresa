# Herramientas del canal

| Script | Qué hace | Motor |
|---|---|---|
| `generar_imagen.py "<prompt>" salida.png [--seed N]` | Imagen 768x1344 | FLUX schnell (Space HF) → reserva Pollinations |
| `voz.py guion.md corto\|largo carpeta [--velocidad 1.08]` | Voz mp3 -14 LUFS + tiempos por palabra | Piper local `es_ES-davefx-medium` |
| `estilo_comic.py entrada.png salida.png [--intensidad 0.75]` | Filtro novela gráfica (posterizado + líneas de tinta). Aplicarlo siempre tras generar, guardando antes el original en `img/originales/` | PIL |
| `montar.py carpeta corto\|largo` | Vídeo final 1080x1920 con movimiento, subtítulos karaoke y música | ffmpeg |

Dependencias: `pip install piper-tts requests pillow` + ffmpeg con libass. La voz Piper (63 MB) se descarga sola.

## Limitaciones conocidas (2026-12-10)
- **Imágenes:** la Space FLUX gratuita agota su cuota enseguida ("ZeroGPU runs limit"). Pollinations funciona pero su uso comercial no está verificado. Para monetizar: API de pago (Black Forest Labs, fal.ai, Replicate ≈ 0,003 $/imagen).
- **Voz:** edge-tts no funciona en este entorno (WebSocket bloqueado por el proxy) y no da derechos comerciales. Piper suena algo robótico; para monetizar, ElevenLabs Starter (6 $/mes) o Azure Speech.
- **Música/SFX:** poner mp3 de YouTube Audio Library en `canal/recursos/musica/<mood>/` (mood: misterio, epico, tension, curioso) y efectos en `canal/recursos/sfx/`. Sin música el vídeo sale solo con voz.
- **Subida:** no hay credenciales de la API de YouTube configuradas; el publicador deja el paquete listo para subir a mano.
