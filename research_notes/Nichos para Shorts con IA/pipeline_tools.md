# Pipeline técnico para Shorts verticales 100 % automatizados (contenedor Linux, sin GPU) — estado 2026

Nota metodológica: investigación con 15 búsquedas/consultas (dic-2026). Varias cifras de precio vienen de blogs/agregadores y cambian a menudo; se marcan como tales. Donde no hubo fuente fiable, se indica en "Gaps".

## 1. TTS en español (voces de España): calidad y licencia comercial

### Takeaway
Ninguna opción gratuita es a la vez de alta calidad y "limpia" para uso comercial: edge-tts (voces neuronales de Microsoft, p. ej. es-ES-AlvaroNeural) suena muy bien pero su uso comercial no está amparado (la vía legal es Azure AI Speech de pago); Kokoro es Apache-2.0 pero sus voces españolas son pocas (y no consta variante es-ES); XTTS-v2 es no comercial; Piper es libre pero la licencia depende de cada voz. Para monetizar con garantías: ElevenLabs Starter (≥6 $/mes) o Azure Speech (pago por uso).

### Cited Findings
- El paquete Python edge-tts (rany2/edge-tts) es MIT y accede al TTS online de Microsoft Edge; la licencia MIT cubre el código, no las voces — [PyPI edge-tts](https://pypi.python.org/pypi/edge-tts); [GitHub rany2/edge-tts](https://github.com/rany2/edge-tts); [SourceForge mirror](https://sourceforge.net/projects/edge-tts.mirror/)
- Microsoft (Q&A oficial) indica que los derechos de uso comercial del audio TTS se conceden a clientes del tier de pago; el tier gratuito no los incluye; para servicios comerciales recomiendan Azure AI Speech — [MS Q&A edge-tts comercial](https://learn.microsoft.com/en-us/answers/questions/2088770/are-opensource-edge-tts-free-for-commercial-use); [MS Q&A uso comercial TTS](https://learn.microsoft.com/en-us/answers/questions/326449/using-microsoft-tts-for-commercial-use); [MS Q&A Unofficial Edge TTS API](https://learn.microsoft.com/en-us/answers/questions/2392491/unofficial-edge-tts-api)
- Kokoro-82M: pesos Apache-2.0; idioma español con código 'e'; voces españolas listadas por terceros como "Alex" (masc.) y "Dora" (fem.); depende de espeak-ng (GPLv3) para fonemizar — [HF hexgrad/Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M); [GitHub hexgrad/kokoro](https://github.com/hexgrad/kokoro); [tts.ai Kokoro voices](https://tts.ai/voices/kokoro/)
- Coqui XTTS-v2: pesos bajo CPML 1.0.0 (solo uso no comercial, incluidos outputs); Coqui cerró (dic-2023/ene-2024) y no hay vía para comprar licencia comercial; el código de la librería es MPL-2.0 pero no cubre los pesos — [HF XTTS-v2 discussion #65](https://huggingface.co/coqui/XTTS-v2/discussions/65); [GitHub coqui-ai/TTS #4145](https://github.com/coqui-ai/TTS/discussions/4145); [localaimaster blog](https://localaimaster.com/blog/xtts-coqui-commercial-license)
- Piper: existen voces es_ES (davefx, sharvard; ONNX ~77 MB "medium") en rhasspy/piper-voices; el repo figura como MIT, pero cada voz hereda la licencia de su dataset (algunas fuentes las marcan "personal/no comercial") — [HF piper-voices es_ES](https://huggingface.co/rhasspy/piper-voices/tree/v1.0.0/es/es_ES); [sharvard medium](https://huggingface.co/rhasspy/piper-voices/tree/main/es/es_ES/sharvard/medium); [tts.ai Piper](https://tts.ai/voices/piper/?lang=ku)
- ElevenLabs: plan Free sin licencia comercial (≈10.000 créditos/mes, atribución); Starter 6 $/mes (≈5 $ anual) es el más barato con licencia comercial (≈30.000 créditos); Creator 22 $/mes (≈100k–121k créditos, fuentes discrepan); Pro 99 $ — [bigvu blog](https://bigvu.tv/blog/elevenlabs-pricing-2026-plans-credits-commercial-rights-api-costs/); [dev.to techsifted](https://dev.to/techsifted/elevenlabs-pricing-2026-plans-credits-and-api-costs-explained-1549); [eesel.ai](https://eesel.ai/blog/elevenlabs-pricing)

### Inferences
- Un short de 45 s ≈ 600–800 caracteres; ElevenLabs Starter (~30k créditos) daría para ~35–50 shorts/mes; Creator para ~150.
- Estrategia práctica: prototipar con edge-tts (calidad alta, gratis, sin GPU, sale con timestamps de palabra vía eventos WordBoundary según el repo), y para canales monetizados migrar a Azure Speech (misma voz es-ES-AlvaroNeural/ElviraNeural, con derechos comerciales) o ElevenLabs.
- Kokoro y Piper corren bien en CPU (modelos pequeños ONNX/82M), son la opción offline; verificar licencia por voz antes de monetizar.

### Gaps
- No encontré precio actual de Azure Speech neural por millón de caracteres en esta ronda.
- No se confirmó si Kokoro tiene voz con acento de España (las voces "Alex/Dora" podrían ser latinoamericanas/neutras).
- No verifiqué la licencia exacta de las voces Piper davefx/sharvard ni el estado del fork piper1-gpl (OHF-Voice).
- No verifiqué otros TTS open-source recientes en español (p. ej. F5-TTS, Chatterbox multilingual, Fish Speech) y sus licencias.

## 2. Subtítulos palabra a palabra estilo "karaoke"

### Takeaway
Ruta estándar y viable en CPU: faster-whisper (CTranslate2, sin torch) con `word_timestamps=True` → generar ASS con tags `\k`/resaltado por palabra → quemar con `ffmpeg -vf ass=` (requiere libass). Si el texto ya se conoce (lo genera el propio guion), basta con alinear, o usar directamente los timestamps del TTS.

### Cited Findings
- lyric-align usa faster-whisper para tiempos de palabra, genera ASS karaoke con tags `\k` y da el comando ffmpeg para quemarlo; el extra ASR usa ctranslate2, no torch — [PyPI lyric-align](https://pypi.org/project/lyric-align/)
- whispersub: vídeo → ASS con faster-whisper y timestamps por palabra; usa PyAV (no requiere ffmpeg del sistema) — [PyPI whispersub](https://pypi.org/project/whispersub/)
- stable-ts: modificación de Whisper para timestamps más fiables, con ruta de faster-whisper — [PyPI stable-ts](https://pypi.org/project/stable-ts/)
- lyrics-transcriber genera ASS/LRC con timestamps de palabra para karaoke — [PyPI lyrics-transcriber](https://pypi.org/project/lyrics-transcriber/0.16.3)
- Quemar ASS karaoke requiere FFmpeg ≥5.0 con libass — [CRAN subtitles](https://ftp.fau.de/cran/web/packages/subtitles/refman/subtitles.html)

### Inferences
- Para un pipeline propio es más robusto escribir un generador ASS mínimo en Python (estilo: fuente gruesa, borde negro, palabra activa en amarillo, 1–3 palabras por línea, centrado en el tercio inferior-medio de 1080×1920) que depender de estos paquetes pequeños.
- Modelos whisper "small"/"medium" int8 en CPU son suficientes para 60 s de audio limpio de TTS; whisperX (alineación forzada wav2vec2) mejora precisión pero añade torch y peso.
- MoviePy sirve para composición, pero renderizar texto frame a frame es lento; ffmpeg+libass es mucho más rápido.

### Gaps
- No obtuve benchmarks concretos de velocidad de faster-whisper en CPU ni datos de whisperX en esta ronda.
- No verifiqué licencias/mantenimiento de lyric-align/whispersub.

## 3. Animación: Blender headless, 2D desde imágenes IA, Remotion/Motion Canvas, personajes consistentes

### Takeaway
Sin GPU, Blender EEVEE es problemático (necesita contexto OpenGL; solo vía EGL/render software, lento o inestable); Cycles CPU sí funciona headless pero es lento. La opción más eficiente en CPU es 2D: imágenes IA + Ken Burns/parallax/recorte de capas con ffmpeg o MoviePy, o motion graphics con Remotion (gratis para ≤3 personas). Para personajes consistentes, FLUX.1 Kontext es el referente, pero sus pesos [dev] son no comerciales (usar la API de pago de BFL o alternativas).

### Cited Findings
- EEVEE siempre usa OpenGL y no funciona sin él; en servidores headless la vía es EGL — [devtalk.blender.org EEVEE background](https://devtalk.blender.org/t/blender-2-8-unable-to-open-a-display-by-the-rendering-on-the-background-eevee/1436); [Blender issue #54638](https://projects.blender.org/blender/blender/issues/54638)
- Error típico: "Blender can not open a display to create an OpenGL context needed for EEVEE/GPencil"; Cycles con `-b` funciona sin X/OpenGL — [devtalk Cycles background](https://devtalk.blender.org/t/blender-2-8-unable-to-open-a-display-by-the-rendering-on-the-background-cycles/8607/18); [Blender issue #85336](https://projects.blender.org/blender/blender/issues/85336)
- Según guía de un render farm (no fuente primaria): EEVEE solo renderiza en GPU, sin planes de CPU; backend EGL headless desde Blender 3.4 solo en Linux; sin driver GPU cae a software y es muy lento o falla — [iRender EEVEE Next headless (oct-2026)](https://irendering.net/eevee-next-headless-dilemma-cloud-render-farm-guide/)
- Remotion: licencia gratuita para individuos y empresas de hasta 3 personas con uso comercial ilimitado; empresas mayores: "Automators" 0,01 $/render con mínimo 100 $/mes, o "Creators" 25 $/asiento/mes — [Remotion license FAQ](https://www.remotion.dev/docs/license/faq); [Remotion pricing](https://www.remotion.dev/docs/license/pricing); [LICENSE.md](https://github.com/remotion-dev/remotion/blob/main/LICENSE.md)
- FLUX.1 Kontext destaca en preservar personajes en escenas diversas y ediciones sucesivas con poca deriva; pesos [dev] bajo FLUX.1 [dev] Non-Commercial License (uso comercial requiere licencia de BFL) — [BFL blog Kontext (may-2025)](https://bfl.ai/blog/flux-1-kontext); [BFL Kontext dev](https://bfl.ai/announcements/flux-1-kontext-dev); [NVIDIA model card](https://build.nvidia.com/black-forest-labs/flux_1-kontext-dev/modelcard); [HF discussion](https://huggingface.co/black-forest-labs/FLUX.1-Kontext-dev/discussions/6)
- Space oficial black-forest-labs/FLUX.1-schnell corre en ZeroGPU (modelo 12B, 4 pasos) — [HF Space FLUX.1-schnell](https://huggingface.co/spaces/black-forest-labs/FLUX.1-schnell/tree/4ea3b6fe5ffeb9574ba0442efa6797d53f80477d)
- Cuota ZeroGPU: por tiempo de GPU ocupado (no por petición), tope citado de 1.500 s/día en un hilo del foro, las peticiones fallidas también consumen, y se contabiliza por IP — [HF forum](https://discuss.huggingface.co/t/subscription-pro/156370); [HF forum ZeroGPU](https://discuss.huggingface.co/t/i-am-using-zero-gpu-put-the-embedings-isnt-working/103743/2)

### Inferences
- Para personajes "low-poly blocky" en Blender sin GPU: Workbench o Cycles CPU con pocas muestras (8–16 + denoise) y resolución 1080×1920 son viables solo para pocos segundos de animación; un short de 45 s a 30 fps = 1.350 frames, lo que en CPU puede suponer muchas horas. Alternativa: renderizar a 12–15 fps o menor resolución y escalar, o usar estilo 2D.
- Ruta 2D recomendada en CPU: imágenes FLUX schnell (vía Space con `gradio_client`, ~4 pasos) + zoom/pan con ffmpeg `zoompan` o MoviePy + parallax separando capas (rembg) → segundos-minutos por short.
- Consistencia de personaje sin Kontext comercial: usar un personaje "plantilla" (siempre mismo prompt muy descriptivo + seed), personajes simples/estilizados (más fáciles de mantener), o la API comercial de BFL.
- Motion Canvas (MIT) es alternativa gratuita a Remotion, pero orientada a edición en navegador; Remotion tiene renderizado headless con Chromium mejor documentado.

### Gaps
- No encontré benchmarks fiables de tiempos de render CPU para Blender Workbench/Cycles a 1080×1920.
- No verifiqué licencia de FLUX.1 schnell (generalmente citada como Apache-2.0) en el repo oficial en esta ronda; confirmar en huggingface.co/black-forest-labs/FLUX.1-schnell.
- No investigué Motion Canvas ni herramientas de "puppet animation" 2D (p. ej. rigs SVG, Live2D-like) en esta ronda.

## 4. Generación de vídeo IA (imagen→vídeo) barata vía API en 2026

### Takeaway
Las opciones más baratas son proveedores terceros de Wan 2.2/2.6 Turbo (~0,02 $/s), Kling ~0,07–0,10 $/s; fal.ai algo más caro. Un short de 45 s totalmente generado con I2V costaría ~1–5 $; más razonable usar 2–4 clips de 5 s como "momentos clave" y el resto con animación 2D.

### Cited Findings
- Atlas Cloud lista Wan 2.2 Turbo a 0,02 $/s y Wan 2.6 I2V Flash a 0,018 $/s; Kling v3.0 Std 0,071 $/s, Pro 0,095 $/s (fuente comercial del propio proveedor) — [Atlas Cloud](https://www.atlascloud.ai/blog/guides/cheapest-api-provider-seedance-2-kling-wan)
- Comparativa de proveedores Wan 2.2 (Eternal AI, CFLabs 0,025 $/s 480p, fal.ai Turbo/Standard) con cifras que no cuadran entre sí — [aiidelist](https://aiidelist.com/blog/cheapest-wan-2-2-api-pricing-2026)
- fal.ai: rango general 0,03–0,10 $/s; Kling 2.5 Turbo Pro 0,07 $/s — [fal.ai best I2V APIs 2026](https://fal.ai/learn/tools/best-image-to-video-apis-2026)
- Tabla de precios por segundo de modelos de vídeo — [json2video](https://json2video.com/video-models/)

### Inferences
- Wan 2.x es de pesos abiertos (Apache-2.0 según conocimiento previo, no verificado aquí) pero requiere GPU; en contenedor sin GPU solo vía API.
- Presupuesto orientativo: 3 clips × 5 s × 0,02–0,07 $/s ≈ 0,30–1,05 $ por short.

### Gaps
- Precios mayoritariamente de agregadores/vendedores; verificar en páginas oficiales. No encontré opciones I2V gratuitas fiables y estables por API (los Spaces de HF con I2V suelen agotar la cuota ZeroGPU rápidamente).

## 5. Música y SFX libres de derechos seguros para monetizar

### Takeaway
Pixabay Music permite uso comercial, pero algunas pistas están registradas en Content ID (icono de escudo) y pueden generar reclamaciones; hay que guardar el certificado de licencia de cada pista. Lo más seguro para YouTube es la YouTube Audio Library; para TikTok, su Commercial Music Library.

### Cited Findings
- Algunos autores de Pixabay registran pistas en Content ID (marcadas con escudo); Pixabay emite certificados de licencia descargables, pero no puede liberar reclamaciones por ti ni garantiza las licencias — [Mubert blog](https://mubert.com/blog/pixabay-music-licence-content-id-claims); [Thematic vs Pixabay](https://hellothematic.com/thematic-vs-pixabay/)
- Para disputar: copiar el texto de la licencia descargada en el formulario de disputa de YouTube — [HeyGen help](https://help.heygen.com/en/articles/8986144-content-id-claims-on-youtube)
- En reclamaciones de Content ID el titular elige monetizar, rastrear o bloquear; "Monetize" es lo habitual en música; una reclamación normalmente no afecta al canal (no es un strike) — [YouTube Help Content ID](https://support.google.com/youtube/answer/6013276); [Restrictions on claimed music](https://support.google.com/youtube/answer/6364458)

### Inferences
- En automatización: filtrar en Pixabay pistas sin icono de Content ID y guardar el .txt de licencia junto a cada render; para YouTube, preferir pistas de la YouTube Audio Library marcadas sin atribución.
- Alternativa: música generada proceduralmente o con modelos con licencia clara para evitar reclamaciones.

### Gaps
- No obtuve la página oficial de licencia de Pixabay ni las condiciones actuales de YouTube Audio Library (descarga solo manual desde YouTube Studio, no hay API — conocimiento previo, no verificado).
- No investigué fuentes de SFX (freesound CC0, Pixabay SFX) en esta ronda.

## 6. Subida automática: YouTube Data API v3 y TikTok Content Posting API

### Takeaway
YouTube: la subida por API es viable; la página oficial actual describe un bucket propio para `videos.insert` (100 llamadas/día, 1 unidad cada una) además de los 10.000 unidades/día, aunque copias anteriores daban 1.600 unidades por subida (~6/día). TikTok: la API de publicación existe, pero hasta pasar la auditoría todo se publica en privado (máx. 5 usuarios/24 h) — para publicar en público hay que superar el audit.

### Cited Findings
- Página oficial "determine quota cost" (consultada dic-2026): `videos.insert` y `search.list` tienen bucket propio, "100 quota per day. Each call costs 1 quota"; resto de endpoints comparten 10.000 unidades/día; reset a medianoche PT — [YouTube quota calculator](https://developers.google.com/youtube/v3/determine_quota_cost)
- Contradicción: versiones cacheadas (una de 21-ago-2025) listan `videos.insert` a 1.600 unidades sobre la cuota de 10.000/día (≈6 subidas/día) — [YouTube quota calculator (otra versión)](https://developers.google.com/youtube/data/determine_quota_cost)
- TikTok: el contenido de clientes no auditados queda en modo privado; levantar la restricción requiere auditoría — [TikTok Content Posting API Get Started](https://developers.tiktok.com/doc/content-posting-api-get-started)
- Clientes no auditados: hasta 5 usuarios publicando por 24 h y las cuentas deben ser privadas al publicar; tope ~15 posts/día por cuenta creadora compartido entre clientes — [TikTok Content Sharing Guidelines](https://developers.tiktok.com/doc/content-sharing-guidelines); [Direct Post reference](https://developers.tiktok.com/doc/content-posting-api-reference-direct-post)
- Error 403 `unaudited_client_can_only_post_to_private_accounts`; la revisión de app (scope video.publish) es distinta de la auditoría; los posts privados previos no se vuelven públicos tras la auditoría (fuente tercera) — [adaptlypost](https://adaptlypost.com/blog/why-does-my-app-need-approval-post-tiktok)
- Servicios intermedios ya auditados (Postiz, Blotato) permiten publicar en TikTok vía su API — [Postiz TikTok docs](https://docs.postiz.com/providers/tiktok); [Blotato](https://www.blotato.com/api/tiktok)

### Inferences
- YouTube: ambas lecturas de cuota bastan para 1–3 shorts/día por proyecto; OAuth con refresh token almacenado permite subida headless. Ojo: proyectos de API no verificados pueden dejar los vídeos subidos como privados hasta pasar la auditoría de cumplimiento de la API (conocimiento previo, no verificado en esta ronda).
- TikTok: para un agente es más realista usar un servicio auditado (Postiz autoalojado requiere su propia app; Blotato es de pago) o el modo "upload to inbox/draft" y publicar manualmente.

### Gaps
- No verifiqué la regla de que vídeos subidos por proyectos de API no auditados quedan privados en YouTube.
- Fecha exacta del cambio 1.600 → bucket separado no confirmada.

## 7. Tiempos de render en CPU: Blender vs composición 2D con ffmpeg

### Takeaway
No encontré benchmarks publicados fiables; la evidencia cualitativa indica que EEVEE no es práctico sin GPU, Cycles CPU es lento por frame, y la composición 2D con ffmpeg (zoompan, overlays, subtítulos ASS) es órdenes de magnitud más rápida y la opción recomendada para un contenedor sin GPU.

### Cited Findings
- EEVEE sin driver OpenGL de GPU cae a render por software, muy lento o falla; incluso con GPU, una CPU lenta añade tiempo por preparar geometría cada frame — [iRender guide](https://irendering.net/eevee-next-headless-dilemma-cloud-render-farm-guide/)
- Cycles renderiza con `-b` sin OpenGL/X — [devtalk Cycles background](https://devtalk.blender.org/t/blender-2-8-unable-to-open-a-display-by-the-rendering-on-the-background-cycles/8607/18)

### Inferences
- Recomendación: probar en el contenedor `blender -b escena.blend -E CYCLES -o //f_#### -a` con 1080×1920 y muestras bajas; o `-E BLENDER_WORKBENCH` (también usa OpenGL, así que puede fallar sin EGL/llvmpipe — requiere prueba).
- Para el pipeline 2D: ffmpeg con libx264 `-preset veryfast` codifica 45 s de 1080×1920 en tiempos del orden de la duración del vídeo o menos en una CPU de pocos núcleos (estimación, no medida).

### Gaps
- Ninguna fuente con cifras de segundos/frame en CPU para Workbench/Cycles/EEVEE a 1080×1920; se recomienda medir en el propio contenedor.
- No verifiqué si Mesa llvmpipe + EGL permite EEVEE/Workbench en contenedores sin GPU en Blender 4.x/5.x.
