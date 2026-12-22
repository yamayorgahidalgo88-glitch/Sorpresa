# TRASPASO — dónde estamos (se carga solo al iniciar; actualizar al cerrar cada chat)
Última actualización: 2026-12-16

## Proyecto
- GREVOS: auto-battler web 3D (three.js) tipo Clash Mini. Web: https://batalla-de-bestias.vercel.app
- Código en `bestiario/` del repo `yamayorgahidalgo88-glitch/Sorpresa`.
  - `js/game.js`: CHARS (estadísticas), combate, súpers, IA, sandbox.
  - `js/models.js`: modelos y efectos 3D (`createFx`).
  - `js/fichas.js`: textos de las fichas.
  - `index.html`
- Vercel: proyecto `batalla-de-bestias` (`prj_eDXCuvn7fpKtPHCyGExz9WC8lgdY`), equipo slug `la-quinta-del-bnitre`.
- Personajes en texto: `brain/proyectos/grevos_personajes.md`. Excel: `brain/archivos/Personajes_GREVOS.xlsx` (actualizarlo si cambian datos).

## Cómo trabajar (reglas fijas)
- Español, corto, paso a paso; solo lo pedido; no crear PR.
- Ramas: trabajar en `ccr-5397dbb2-bm17xp` y subir también a `claude/clash-mini-game-design-dleq7j` y `main`.
  - Comando: `git push -q origin HEAD:<rama>`. Nunca force-push.
- Commit: `git -c user.email=noreply@anthropic.com -c user.name=Claude commit`.
- ANTES de cada commit: `sed -i 's/sb_secret_[A-Za-z0-9_-]*/[CLAVE-SUPABASE-OCULTA]/g' brain/log/*.md`.
  - La clave de Supabase está en Vercel como `SUPABASE_KEY`; nunca escribirla en ficheros.
- `git add -A bestiario/assets bestiario/js bestiario/index.html tools brain` (NO añadir `bestiario/_ver`).
- Versión de caché: `sed -i 's/VIEJA/NUEVA/g' bestiario/index.html bestiario/js/game.js`.
  - Actual: **20261216f**. Siguiente: 20261216g (formato AAAAMMDD + letra).
- Desplegar tras cada cambio:
  - `mcp__Vercel__create_deployment`, con requestBody `{name:'batalla-de-bestias', project:'batalla-de-bestias', target:'production', gitSource:{type:'github', org:'yamayorgahidalgo88-glitch', repo:'Sorpresa', ref:'ccr-5397dbb2-bm17xp', sha}}`, forceNew '1' y slug 'la-quinta-del-bnitre'.
  - Comprobar con `curl -s https://batalla-de-bestias.vercel.app/ | grep <versión>` (repetir cada 8 s, hasta 25 veces).
- Al acabar el turno, si hay cambios en git: commit «Cerebro: log» y push a las 3 ramas.

## Herramientas
- Blender: `/tmp/blender-4.2.3-linux-x64/blender -b -P tools/blender/<script>.py`.
  - Si no existe, hay que descargarlo de nuevo; está fuera del repo.
- Efectos 3D en `bestiario/assets/models/fx/*.glb`; el script de los láseres es `tools/blender/fx_laser.py`.
- Torneo simulado de equilibrio: `tools/torneo.js` + `tools/torneo_resumen.py`. Para un personaje nuevo/cambiado: `tools/torneo_auto.sh <pj>` en segundo plano (una vez, sin mirar el progreso) y leer solo /tmp/torneo_<pj>/resumen.txt.
  - Usa Playwright y el sandbox del juego. Lanzar como máximo 3 procesos, con ventana de 120x200.
  - Resultados en `brain/proyectos/equilibrio.md`.

## Últimos cambios (15-16 dic, todos publicados)
- Feirón (pulpo):
  - Olla: dura 2 s y recibe −5 % de daño; al morir dentro se ve abierta.
  - Alcance 3. Tinta 80.
  - ★3: primer ingrediente al empezar la ronda, luego cada 7 s.
- Láseres 3D (Blender) de Ogul (rojo) y Kogi (azul), y granada láser del súper de Ogul.
- Súpers que no necesitan rival a tiro salen al llenarse la barra: gloop, feiron, nelu, pomona, cromwan, osko, sevora, kairo y mauna (`INSTANT_SUPER` en game.js).
- Equilibrio (2 rondas):
  - Barwinn 42. Clomny 37. Duno: cadena cada 5 golpes, parálisis 0,8 s a ★1. Sevora: recarga 1,2. Kairo 58.
  - Barny: cura 25 (el usuario NO quiso tocarlo más).
  - Wyrex: 700 de vida, 50 de daño, recarga 0,8; reno 250; súper 5/4/4.
  - Paira 720. Pomona 49. Bushi 60. Fix 33/60/55. Intian 76/44. Nelu 75, recarga 1,3 (primera flor del súper al grupo).
- % de victorias en equipos (lo sano es 40-60):
  - Wyrex 28 (muy bajo).
  - Barny 68 y Duno 63 (altos).
  - Barwinn 63, Kairo 60, Jaspe 66. Feirón 41, Nelu 42.

## Siguiente paso / pendiente
- Preguntado al usuario, sin respuesta: rediseñar la mecánica de Wyrex.
  - Problema 1: no vuelve a atacar hasta que vuelve el hueso.
  - Problema 2: el reno tarda en salir.
  - Subir sus números ya no sirve.
- Batisko creado (16-12): sin probar en el torneo de equilibrio; si el usuario lo pide, pasarlo por tools/torneo.js.
- Resto de pendientes: `brain/pendientes.md`. Decisiones históricas: `brain/decisiones.md` (largo; buscar con grep).
- 2026-12-22 ANTES DE PUBLICAR: `sh tools/antes_de_publicar.sh` (online y repetición deben dar IGUAL). Lo pidió el usuario «sobre todo».
