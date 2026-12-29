# GREVOS (auto-battler tipo Clash Mini)
- Objetivo: juego móvil web con personajes propios del usuario; tablero 5×8, tienda con elíxir, súper/habilidades, sobres de recompensa, bestiario, mazos.
- Estado: publicado en https://batalla-de-bestias.vercel.app (Vercel team `team_AJTr7WqPBL2IVmRDgpky7Ac8`, proyecto `batalla-de-bestias`). Rama del juego: `claude/clash-mini-game-design-dleq7j` (actualizada el 2026-11-29 con todo lo de la sesión ccr-5397dbb2-bm17xp: cuentas, amigos, tienda, maestría, skins, modos...). Desplegar SIEMPRE desde la versión más reciente.
- Personajes: Bushi, Bolab, Ogul, Rogue, Wyrex(osko), Aly(gloop), Mory(tanko), Lodon(denton), Pomona, Jess, Ayew, Paira, Jaspe, Peipo, Orión, Sevora., Kairo, Rix, Clomny, Fix, Intian, Umbra, Barny, Duno, Barwinn, Crowan, Dirk, Blob, Artur, Mauna, Kogi, Nelu.
- Archivos clave: `bestiario/js/game.js` (datos CHARS, combate, IA), `bestiario/js/models.js` (SKIN de modelos animados), `bestiario/js/sobre.js` (sobres), `bestiario/index.html`, `bestiario/css/style.css`, `bestiario/assets/models/*.glb`, `tools/blender/*`.
- Despliegue: commit+push a la rama → `mcp__Vercel__create_deployment` (gitSource github, org `yamayorgahidalgo88-glitch`, repo `Sorpresa`, sha) → comprobar con curl.
- Tabla de personajes: `brain/archivos/Personajes_GREVOS.xlsx` (coste, vida, daños, alcances, recargas, niveles, valoración). Si cambian los datos del juego, regenerarla.
- Falta: ver `pendientes.md`.

## Tríos (2026-12-06, propuesta; X = personaje aún no creado)
1 La Manada Salvaje: Mory, Lodon, Rix (animales) · 2 Los Sin Descanso: Wyrex, Jess, X (muertos) · 3 Clan del Loto: Kairo, Bushi, X (japonés) · 4 Los del Último Minuto: Paira, Ayew, X (deportes) · 5 Guardianes de Piedra: Rogue, Pomona, X (estatuas/defensores) · 6 Los Visitantes: Aly, X, X (alienígenas) · 7 Hijos de la Selva: Sevora, Bolab, X · 8 El Gran Circo: Clomny, X, X · 9 Los de las Profundidades: Jaspe, X, X (cuevas) · 10 Los Ecos: Orión, X, X (sombras/espíritus) · 11 La Brigada del Fogón: Peipo, X, X (cocina) · 12 Los Engranajes: Fix, X, X (ingenieros) · 13 Circuito Prime: Ogul, X, X (robots).
Idea: maestría especial al tener maestría (nv10) con los 3. Propuesta trío 1: título «Rey de la Manada», marco del trío (pingüino/tiburón/T-rex) usable con la foto de cualquiera de los 3, lobby «Territorio Salvaje». Activa: Mazos → Tríos → Maestría de trío (Manada y Último Minuto), premios nv3/5/8/10 con los 3.
- **Llaves guardadas (usuario: NO hacer nada aún con ellas):** `entregables/llaves/llave_navidad.glb`, `llave_olimpo.glb` (lira/templo), `llave_vaquero.glb` (estrella de sheriff).
- **Memoria 3D (27-12):** toda escena 3D nueva debe llamar a `suelta3D(renderer, escena)` al salir (models.js) y no abrir más lienzos WebGL de los necesarios (tope ~8 en Android). Nada imprescindible para arrancar puede depender de webs de fuera.

## Rendimiento (29-12)
- Modelos ligeros: `assets/models/lod/<modelo>.bin` (unos 7.000 triángulos, mismos vértices); se usan en el campo y la plaza (`aligera()` en models.js); ficha e inicio, el completo. TODO modelo nuevo: `aligerar_tex.py` → `aligerar.js glb` → `aligerar.js lod` (escribe `js/lod.js`); se comparan con `tools/ver_ligeros.js`.
- Calidad automática (`CAL` en game.js, 0–3): baja sola si no llega a 42 fotogramas/s (resolución, sombras, desenfoques) y se guarda en `bdb_calidad`. Solo dibujo: nunca toca el combate. Con navegador de pruebas no actúa salvo `window.__calAuto`.
- El escenario se prepara una vez (`FONDO`), los huesos se mueven una vez por fotograma (`rigsTick`), el inicio se para si hay otra pantalla encima (`tapado()`), pantallas de 120 Hz a 60.
- `tools/prueba_casilla_unica.js`: comprueba que nunca haya dos en una casilla (0 coincidencias).
