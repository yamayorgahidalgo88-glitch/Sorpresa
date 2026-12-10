# Revisión: 2026-12-10-garbo (ronda 1 de 2)

## Veredicto
DEVOLVER: ilustrador — rehacer las escenas 3, 4, 26 y 21 (y la 27, si se puede):
- **3, 4 y 26:** parecen fotos reales de Juan Pujol y salen justo cuando la voz dice "nace Juan Pujol García", "en 1941…" y "en 1984 reapareció". El espectador puede creer que es una foto auténtica de Pujol, y su cara es inventada. En las tres hay que ocultar la cara: de espaldas, a contraluz, en silueta o con la sombra del sombrero, igual que en las escenas 8 y 24, que funcionan bien. Otra opción es aplicarles el filtro cómic que ya probaste (posterizado y tinta). La 26 tiene además la cara algo deformada.
- **21:** son 6 medallas iguales, deformadas y en espejo, con una costura vertical en el centro. No se ve ninguna cruz, y salen mientras la voz dice "Alemania le concede la Cruz de Hierro". Tienen que ser 2 condecoraciones distintas (una cruz negra sin símbolos y una medalla británica con cinta), sin efecto espejo.
- **27 (deseable):** a Lumen le faltan las gafas y lleva un bidón o una tetera roja apagada en lugar del farol encendido. Como es el plano que cierra el bucle con la escena 1, debería parecerse a esa (prueba con la semilla 777 y el mismo prompt).

DEVOLVER: montador — después de recibir las imágenes nuevas, volver a montar las dos versiones con estos cambios:
- **Ningún plano puede pasar de 4 s.** Ahora pasan del límite: en el corto, la escena 4 (4,19 s); en el largo, la escena 3 (4,16 s), la 4 (4,66 s), la 21 (4,21 s) y la 23 (4,06 s). Hay que partir el tramo de cada frase de más de 4 s en dos planos con movimientos distintos, por ejemplo zoom y paneo, o añadir una escena (en el corto se puede meter la 5 después de la 4).
- **Final del bucle:** entre que acaba la voz y termina el vídeo hay ~0,9 s de silencio (corto: la voz acaba en 43,2 s y el vídeo en 44,17 s). Hay que dejarlo en ≤0,3 s para que la última frase enlace "sin respiración" con "Os lo juro".

## Checklist
1. **Datos: OK.** Todas las afirmaciones de los dos guiones están en idea.md con fuente. Lo dudoso se dice con cautela: "más de veinte", "veintisiete según la mayoría de fuentes", "se cuenta que" (Glasgow), "a finales de los 40", "en 1944", "lo condecoraron los dos bandos" (no se dice "el único").
2. **Gancho: OK.** El texto aparece de 0 a 1,8 s ("Ninguno de sus espías existía" / "Más de 20 espías. Ninguno real.") sobre Lumen con el farol, y no empieza con un saludo. La imagen del gancho es correcta pero poco impactante: la pared de dosieres con siluetas vacías que pedía el prompt no aparece (aviso).
3. **Ritmo: FALLO.** No hay planos quietos (freezedetect no encuentra ninguno) y los 3 giros están (Lisboa y la guía, Calais/Normandía, condecorado por los dos bandos y muerte fingida). Pero 1 plano del corto y 4 del largo pasan de 4 s (ver arriba).
4. **Bucle: OK** en el texto ("…nadie se lo cree: / Os lo juro…" y "…siempre empiezo igual: / Os lo juro…"). Le restan el silencio final de ~0,9 s y la diferencia entre el Lumen de la escena 27 y el de la escena 1.
5. **Políticas: FALLO parcial.** No repite plantilla (es el primer vídeo), no trata salud, finanzas ni temas legales, no hay marcas, esvásticas ni personajes con copyright, y no es contenido infantil. Pero las escenas 3, 4 y 26 pueden pasar por fotos reales de un personaje histórico, y eso es presentar algo inventado como real.
6. **Técnico: FALLO parcial.** Formato 1080x1920 a 30 fps en las dos versiones. Duraciones: corto 44,17 s y largo 73,28 s, ambas dentro de rango. El audio no tiene cortes (solo pausas regulares de ~0,7 s entre frases). He revisado 12 fotogramas: los subtítulos son legibles (Anton grande con contorno y la palabra clave en amarillo, en la zona centro-baja). Falla la duración de los planos (punto 3).
7. **Variedad: OK.** Es el primer vídeo (registro vacío). Subformato `historia`. La frase final no coincide entre el corto y el largo.

## Avisos para el usuario (no motivan la devolución)
- **Estilo:** Pollinations (gratis) genera imágenes semirrealistas o cinematográficas, no de novela gráfica como pide la BIBLIA. Casi todas las escenas con personas quedan así.
- **Escenas poco ajustadas al guion:** la 4 (no se ve al funcionario británico), la 15 (faltan los agentes fantasma), la 18 (mapa costero, sin figuritas) y la 1 (falta la pared de dosieres).
- **Planos cortos:** varios duran menos de 2 s (~1,4-1,6 s, cuando dos escenas comparten frase). La BIBLIA pide 2-4 s; no es un fallo del checklist, pero el montaje se nota acelerado en esos tramos.
- **Sin música:** de momento no hay pistas en recursos/musica (no es un fallo).
- **Licencias:** el uso comercial de Pollinations no está verificado, y la voz Piper suena algo robótica (ver herramientas/README.md).
