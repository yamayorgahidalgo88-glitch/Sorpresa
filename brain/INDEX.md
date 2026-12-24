# Cerebro — Índice (leer primero)
Última actualización: 2026-12-24

## Archivos
- `TRASPASO.md` — ESTADO ACTUAL y cómo trabajar (se carga solo al iniciar)
- `REGLAS.md` — cómo responder (cargado al inicio)
- `usuario.md` — quién es el usuario y sus preferencias
- `proyectos/grevos.md` — juego GREVOS: estado, archivos clave, despliegue
- `proyectos/sorpresa.md` — el repo y su `main`
- `archivos/Personajes_GREVOS.xlsx` — Excel de personajes del usuario (se actualiza aquí)
- `proyectos/grevos_personajes.md` — la misma tabla en texto (leer esta para consultar personajes)
- `decisiones.md` — qué se decidió y por qué (cerebro + juego)
- `pendientes.md` — tareas abiertas
- `../tools/torneo_auto.sh` — torneo automático de un personaje (ver TRASPASO)
- `../tools/puzles.js` — busca y cuenta soluciones de los puzles del modo historia (ver modo_historia.md)
- `../tools/i18n/` — traducción al inglés (ensamblar.py genera bestiario/js/en.js; tr/*.txt y extras.json)
- `proyectos/modo_dulce.md` — temporada «modo dulce» (sin activar): skins, pase 35, maestría
- `proyectos/carl_y_juegos.md` — Carl, historia de Los Reyes del Casino y jefes con mecánica (HECHO; nombres aprobados por el usuario)
- `proyectos/modo_historia.md` — modo historia: 4 tríos en juego (Último Minuto, Profundidades, Nieves y Casino), cómo se añade otro, ideas de minijuegos
- `../entregables/maestrias/Maestrias_diamante_azul.pdf` — 3 misiones + 3 títulos de diamante azul por personaje (se edita `lista.txt` y se monta con `tools/lista_maestrias.py`)
- `../entregables/corto_kairo_paira/kairo_vs_paira.mp4` — vídeo para TikTok Kairo vs Paira (15 s, 1080×1920); se rehace con tools/blender/corto.py + corto_montaje.py
- `../entregables/skins/ciervo_wirexlava.glb` — modelo del ciervo de la skin Wirexlava (guardado, sin usar aún; 37 MB, 567k vértices: hay que reducirlo)
- `../entregables/llaves/` — modelos de las 7 llaves; todas en el juego menos la maestra (guardada, no usar)
- `proyectos/laboratorio.md` — laboratorio, llaves, colecciones de skins, porcentajes y regalo de bienvenida (público)
- `../entregables/nieve/ninja_reducido.glb` — ninja de la nieve (trío Soldados de la Nieve), 40k caras, pierna repintada; sin usar aún
- `../entregables/nieve/` — modelos de los Soldados de las Nieves (Yuki en juego; Cryo en `proyectos/grevos_personajes.md`)
- `../entregables/Estrategias_GREVOS.md` — estrategia de cada personaje y qué tiene en cuenta la IA
- `../entregables/escenario_focos.mp4` — vídeo del escenario de los focos (cuenta nueva)
- `../entregables/trios_marcos_fotos.png` — vista de fotos y marcos de trío (Manada y Último Minuto)
- `../entregables/trios_lobbies.png` — lobbies de trío Territorio Salvaje y Estadio Nocturno
- `../entregables/umbra_bola.png` — primer plano de la bola de sombra de Umbra
- `../entregables/corto_kairo_paira/` — corto anime Kairo vs Paira para Kling: GUION (md y PDF), INSTRUCCIONES_KLING.txt y referencias
- `../entregables/coche_montaje.png` y `coche_ruedas_antes_despues.png` — montaje del coche del piloto robot y ruedas arregladas
- `../entregables/fondos_trios.png` — vista de los 13 fondos de trío en el bestiario
- `../entregables/migrar_a_supabase.md` — pasos para pasar el almacén de Blob a Supabase
- `proyectos/pulpo_pendiente.md` — Feirón (pulpo a la gallega): hecho el 2026-12-15; fuentes y pendiente (maestría)
- `../entregables/pulpo_y_cazuela.png` — vista del pulpo y la cazuela cerrada repintada
- `proyectos/barwinn_pendiente.md` — ficha original de Barwinn (ya creado el 2026-12-12)
- `../entregables/caja_personaje_nuevo.png` — capturas de la caja de juguete del personaje nuevo (dorso, giro, Dirk, Crowan)
- `../entregables/caja_todos_personajes.png` — los 27 personajes encajados en la caja (giro rápido, sin plástico 3D ni brillo)
- `proyectos/equilibrio.md` — resultado del torneo simulado (fuertes/débiles) y herramienta tools/torneo.js
- `log/` — registro automático por sesión; `sesiones/` — resúmenes manuales

## Resumen
- Proyecto principal: GREVOS, auto-battler web tipo Clash Mini con ~33 personajes propios en 3D (Meshy + Blender).
- Publicado en batalla-de-bestias.vercel.app. Rama del juego `claude/clash-mini-game-design-dleq7j` (y `main`) puestas al día el 2026-11-29 con la versión completa. ⚠️ Antes de desplegar, comprueba que tu rama tiene lo último (cuentas/amigos, tienda, maestría, skins, modos): si no, NO despliegues. Desplegar tras cada cambio.
- Hecho hasta 2026-11-29: barra inferior (Tienda/Bestiario/Batalla/Amigos/Ajustes), cuentas con nombre único + amigos (api/cuenta.js + Vercel Blob), perfil con avatar arriba a la derecha, maestría por personaje (fotos/marcos/títulos), skins (Rogue de lava), tienda (ofertas diarias, skin semanal, personajes), cofres de 4 tipos, nivel de carta 1-10, modos (entrenamiento / amistoso por código), pantalla VS, frenesí x5, rayo y bola láser de Ogul. Detalle en `decisiones.md`.
- 2026-12-06: modo Jefe (desde el 16-12 diario, al azar sin repetir, intentos ilimitados), misiones diarias, emojis, ranking de amigos y estadísticas (dev).
- 2026-12-06 (2): online, repeticiones, espectar, avisos push, PWA, música, fragmentos, novedades, (los vídeos de personajes se quitaron el 16-12). Pendiente: login con correo (49).
- 2026-12-09: Umbra (bola nueva, esqueleto con garras) y nuevo personaje Barny (murciélagos).
- 2026-12-16: equilibrio con torneo simulado (ver TRASPASO.md). Pendiente: rediseñar Wyrex.
- Cerebro con hooks automáticos; responder en español, corto y solo lo pedido.
- `../entregables/maestrias/Maestrias_diamante_definitivas.md` — título y misión de diamante de cada personaje (los que están en el juego)
- `../entregables/joki/` — Joki repintado (gris roto y dientes blancos): modelo y foto
- `../tools/prueba_online.js` — partida de clasificatoria real entre dos navegadores (casos: corte, servidor, pierde, lento, error)
- `../entregables/coleccion_musica/` — emoji de nota y modelos reducidos de las skins de música (Kairo productor y Treason jeque), con vistas
- `../entregables/gabriel/` — modelo reducido (60.000 caras) y vistas de Gabriel, 2.º de Juguetes rotos (ya en el juego)
- `../entregables/originales_marcos/` — láminas originales de marcos y fondos (llaves, tríos, música); se recortan con `tools/marcos_nuevos.py`
- `../entregables/carl/` — modelo reducido (60.000 caras) y vistas de Carl, 3.º de Los juegos (sin montar aún)
- `../entregables/musica_estadios.mp3` — muestra de las 7 músicas de los estadios (14 s cada una)
