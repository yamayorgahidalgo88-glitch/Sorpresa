# Pendientes
## GREVOS
- [ ] **REINICIO de todas las cuentas:** preparado; hacerlo cuando el usuario avise. Pasos en `proyectos/reinicio.md`.
- [ ] Wyrex: rediseñar mecánica (hueso que bloquea ataques / reno lento). Equilibrio actual en TRASPASO.md.
- [ ] ¿Orión solo hacia delante? (ahora dispara en línea recta en las 4 direcciones).
- [ ] Opcional ofrecido: tienda de la IA que compre para contrarrestar; dificultad de la IA; dominio grevos.vercel.app; nombre de las "monedas".
## Cerebro
- [ ] Documentar `index.html` de `main`.
- Animaciones: Sevora, Orión, Ayew y Paira siguen con su montaje anterior (el automático no los mejora); si se quiere más, separar brazos en la malla a mano.
- Mazmorra semanal: idea del usuario, la explicará más tarde.
- Idea 49: código hecho; falta que el usuario active un proveedor de correo (Brevo o Resend) y ponga la clave en Vercel.
- Modo historia: el usuario irá describiendo los ~10 niveles de cada trío (ahora en mantenimiento).
- Historia: el usuario contará la historia de cada trío. Estructura propuesta por él: niveles con solo los 3 del trío, puzles/situaciones; niv. 7, 8 y 9 = jefe uno de los 3 personajes del trío (uno cada nivel); niv. 10 = los 3 juntos como jefes. Nivel de jefes a mi criterio.
- Maxer 2.0: publicado. Pendiente opcional: que el disco del brazo desaparezca al lanzarlo.
- Sise: falta la maestría de trío Visitantes «No venimos en son de paz» (cuando el usuario diga). El tintero (sise_tintero.glb) está sin usar.
- Skins sk_*.glb: al atacar/súper se deforman brazos (Rogue lava, Pomona, Wyrex, Báltor, Intian, Orión, Nelu); hay que ajustar rigs. El Rogue de lava lo ve todo el mundo.
- Maestría especial de DIAMANTE AZUL por personaje (idea del usuario, sin hacer): una misión larga propia da un segundo título. Propuestas dadas el 2026-12-23, esperando su visto bueno: Wyrex, invocar 250 renos → «Papá Noel de ultratumba»; Bolab, empujar a 300 rivales con el placaje → «Paso, que mancho»; Orión, paralizar a 200 rivales con el dardo → «Quieto ahí». Lista completa entregada (entregables/maestrias): falta que elija una por personaje.
- Laboratorio: que una colección completa no sirva para farmear monedas (ideas dadas el 2026-12-23, esperando que elija).
- **Los celestiales:** trío completo (Egis, Serafo, Nimbo) y maestría de trío activa (25-12). Historia hecha (26-12). Falta que confirme el nombre «Que baje Dios y lo vea».
- **Los Reyes del Casino (antes «Los juegos»):** trío, historia y maestrías HECHOS (24-12). Falta que el usuario confirme nombres: trío, maestría de trío «Todo al rojo» y diamante de Carl «Seis de seis».
- **Juguetes rotos:** trío completo (Joki, Gabriel y Plumbo, 27-12) con maestría de trío «Se acabó el recreo». Falta su historia (cuando el usuario la pida).
- **Marcos de trío ya recortados y con CSS** (`trio_celestiales`, `trio_juguetes`): al llegar el 3.º de cada trío, añadir su entrada en TRIO_MASTERY con esa `key` (Celestiales ya activo). Soldados de las Nieves sigue sin fondo de ficha.
- 50 ideas nuevas para el juego dadas el 25-12 (`proyectos/ideas_50.md`); esperando que elija.
- 150 ideas más dadas el 25-12 (`proyectos/ideas_150.md`): no hacer nada hasta que elija.
- **Personajes ocultos (solo cuentas de desarrollo) hasta que el usuario diga que salgan**: Cali, Dionea y Datura («La Corte Silvestre», COMPLETO 31-12) y Terrer, Pyro y Puff («Los Elementales», COMPLETO 30-12: faltan maestría de trío —pedir nombre—, foto, marco e historia, cuando el usuario quiera). La Corte Silvestre, lo mismo. Para sacarlos: quitar `soon: true` en CHARS (game.js).
- **29-12 (en curso):** 1) HECHO torneo realista (ranking_grupos.md): Intian 83 % a ★1 y 45 % a ★2/★3; flojos de verdad: Feirón, Rix, Peipo, Yuki; falta que el usuario decida mejoras. 2) HECHO (20261231p) Historia: cambiados por minijuegos los 13 jefes que NO son el nivel 10: Paira, Intian, Jaspe, Barny, Yuki, Cryo, Carl, Syle, Willson, Peipo, Jess, Artur, Barwinn. 3) Pyro, elemental de fuego del trío Los Elementales (Drive 1RXaRZj2KRl2x7BDQvmQGjmSRuoQUnZUv), falta que el usuario elija kit; oculto como Terrer. 4) Publicar 20261231o (Cali 1.000 + súper de Joki hacia el rival).
- **Ankor** (trío submarino nuevo, 1.º de 3) HECHO y oculto (`soon`), ver `grevos_personajes.md`. Falta: que el usuario confirme nombres (trío «La Marea», maestría, súper) y cifras, y los otros 2 del trío.
- **Pase Plus de regalo a jugadores de la beta (temporada 1)**: posible; al abrir la temporada se apunta en el servidor `u.plus = { <pase>: { t, s: 'beta' } }` a las cuentas que diga el usuario (después del reinicio de cuentas, si lo hay). Falta: lista de nombres (NUNCA en el repo, es público).
- **Datura** HECHA y oculta (31-12), ver `grevos_personajes.md`: La Corte Silvestre está COMPLETA. Falta: que el usuario confirme números y nombres, maestría de trío (pedir nombre), foto, marco e historia.
- **Pez abismal** (2.º del trío submarino de Ankor; enlace Drive 1gfjf9kOBmMhevPdPQOXv9gi7bHP7VIpq, 31-12): rescata a los que se hunden o se pierden de la ciudad submarina. Bombilla ya pintada con `tools/blender/abisal_luz.py` (en el juego debe brillar). Súper con «destello»: durante unos segundos los rivales fallan sus básicos con probabilidad alta (sale «Fallido»). FALTA que el usuario elija nombre, básico y pasiva. Ankor a coste 5 quedó flojo (49/39/39 %): propuesto subirlo, sin respuesta.
