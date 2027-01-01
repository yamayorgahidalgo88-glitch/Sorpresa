# Personajes de GREVOS (copia en texto del Excel `archivos/Personajes_GREVOS.xlsx`)
Valores de nivel 1 sacados de `bestiario/js/game.js`. Nivel 2: daño ×1,3; nivel 3: ×1,6. Valoración = estimación mía, no de partidas reales.

## Bushi — coste 3, vida 700, valoración: Normal
- Básico: daño 75, alcance 1 casilla (cuerpo a cuerpo), recarga 1 s
- Súper: daño 102, alcance Círculo de 1 casilla de radio a su alrededor, recarga 5 golpes
- Habilidad: Sí; alcance Nivel 3: corte de 3 casillas de ancho que avanza 2 casillas
- Niveles: N1 Desbloquea el súper: Giro de jade. | N2 El Giro de jade también cura un 15 % de la vida a los aliados que estén en su radio. | N3 Al empezar cada ronda lanza un corte de 3 casillas de ancho que avanza 2 casillas. Hace 60 de daño.
- Notas: Súper en círculo de 1 casilla. Habilidad a nivel 3: corte al empezar la ronda (60 de daño fijo).
- Por qué la valoración: Equilibrado: daño y vida medios, súper en área.

## Bolab — coste 2, vida 850, valoración: Fuerte
- Básico: daño 40, alcance 1 casilla (2 casillas a nivel 2: lengüetazo), recarga 1.1 s
- Súper: daño —, alcance — (no tiene súper), recarga — golpes
- Habilidad: Sí; alcance Placaje: 3 casillas hacia delante, ida y vuelta
- Niveles: N1 Placaje: al empezar la ronda embiste 3 casillas en vertical, ida y vuelta. Empuja a los rivales golpeados hasta el final. Daño bajo. | N2 El básico pasa a ser un lengüetazo: 2 casillas de alcance y daño medio. | N3 Empieza cada ronda con un escudo del 10 % de su vida.
- Notas: Sin súper. Habilidad: placaje al empezar la ronda. Maestría «Rival pringado».
- Por qué la valoración: Cuesta solo 2 y tiene la vida de un tanque (850), daño correcto (36 por segundo) y placaje gratis cada ronda.

## Ogul — coste 4, vida 550, valoración: Normal
- Básico: daño 55, alcance 4 casillas en línea recta (sin diagonal), recarga 0.8 s
- Súper: daño 100, alcance Sobre el objetivo; explosión de 2 casillas de radio, recarga 5 golpes
- Habilidad: No; alcance — (no tiene)
- Niveles: N1 Desbloquea el súper: bola láser que explota en un radio de 2 casillas. | N2 El rayo básico atraviesa a los rivales y puede golpear a varios a la vez. | N3 La explosión deja 3 segundos una superficie de fuego que hace 20 de daño cada segundo a los rivales que estén encima.
- Notas: Súper: explosión de 2 casillas de radio. Maestría «Premonición de victoria».
- Por qué la valoración: Poca vida (420) para coste 4, aunque dispara a 4 casillas y hace unos 69 de daño por segundo; cae rápido.

## Rogue — coste 3, vida 650, valoración: Fuerte
- Básico: daño 55, alcance 1 casilla (cuerpo a cuerpo), recarga 0.75 s
- Súper: daño 75, alcance Las 3 casillas de delante (en horizontal), recarga 6 golpes
- Habilidad: Sí; alcance Nivel 2: escudo en sí mismo (sin alcance)
- Niveles: N1 Desbloquea el súper: ráfaga de puñetazos sobre las 3 casillas de delante. | N2 Al empezar cada ronda gana un escudo del 10 % de su vida. | N3 Cada súper le da un escudo del 25 % de su vida actual, y se carga con 4 golpes.
- Notas: Súper sobre las 3 casillas de delante; se carga con 6 golpes (4 a nivel 3). Habilidad a nivel 2: escudo al empezar la ronda.
- Por qué la valoración: Mucho daño por segundo (73) para coste 3, buena vida y escudos.

## Wyrex — coste 3, vida 700, valoración: Débil
- Básico: daño 50, alcance 2 casillas en línea recta (ida y vuelta), recarga 0.8 s
- Súper: daño Invoca reno (30 por cabezazo, 250 de vida), alcance Invoca el reno en una casilla libre a su lado, recarga 6 golpes (6/5/5 desde el 30-12)
- Habilidad: No; alcance — (no tiene)
- Niveles: N1 Desbloquea el súper: invoca un reno fantasma. Se carga con 6 impactos. | N2 Solo vida y daño. | N3 Se carga con 5 e invoca 2 renos.
- Notas: No vuelve a atacar hasta que vuelve el hueso. Al que está en la casilla del final el hueso lo golpea dos veces (ida y vuelta).
- Por qué la valoración: Poca vida (500) y daño bajo (unos 44 por segundo); el reno tarda en salir (6 impactos) y tiene 150 de vida.

## Aly — coste 4, vida 800, valoración: Normal
- Básico: puñetazo, daño 75, alcance 1 casilla (vertical/horizontal), recarga 1 s
- Súper: Abducción, daño 60 en área (1 casilla de radio, 0,5 s tras marcarse), se teletransporta junto al rival con menos vida (si no hay hueco, empuja a quien ocupe una casilla de alrededor), recarga 5 golpes
- Niveles: N1 Desbloquea el súper. | N2 Cada 5º puñetazo (puño verde) hace 90. | N3 El súper quema al rival con menos vida 4 s (30/s).
- Antes: vida 650, básico 55 (≈75 en N2), súper puñetazo 75 trayendo al rival, N3 −10 % vida.

- Modelo (2026-12-15): robot alienígena 3D del usuario (aly_anim.glb; tools/blender/aly_rig.py + aly_anim.py, pesos suavizados). Clips: attack (derecha) / attack2 (izquierda), super con portal 3D aly_portal.glb (tools/blender/aly_portal.py, 9 capas). El modelo antiguo (buildGloop, gloop.glb) borrado.
## Mory — coste 4, vida 930, valoración: Normal
- Básico: daño 85, alcance 4 casillas hacia delante y a los lados en línea recta (sin diagonal), recarga 1.4 s
- Súper: daño —, alcance — (no tiene súper), recarga — golpes
- Habilidad: Sí; alcance Cubo de hielo: hacia delante hasta dar a alguien o salir del tablero
- Niveles: N1 Cubo de hielo al empezar la ronda: ralentiza 2 segundos al enemigo que golpee. | N2 El cubo congela 1 segundo y después ralentiza 2 segundos. | N3 El hielo también ralentiza 2 segundos a los enemigos cercanos (sin daño).
- Notas: Sin súper. Habilidad: cubo de hielo al empezar la ronda.
- Por qué la valoración: Mucha vida (930) y alcance de 4 casillas; hace unos 61 de daño por segundo; el hielo ralentiza.

## Lodon — coste 3, vida 850, valoración: Normal
- Básico: daño 60 (★2 78, ★3 96), alcance 1 casilla (cuerpo a cuerpo), recarga 0,9 s
- Súper: daño —, alcance — (no tiene súper), recarga — golpes
- Habilidad: Sí; alcance Tiburón de cuerda: 2 casillas en línea recta
- Niveles: N1 Tiburón de cuerda al empezar la ronda: empuja 2 casillas y hace 50 de daño. | N2 El tiburón hace 80. | N3 El tiburón hace 120 y paraliza 1 segundo.
- Notas: Sin súper. Habilidad: tiburón de cuerda al empezar la ronda. Maestría «Aquí llegó tu tiburón».
- Por qué la valoración: Buena vida (850), mordisco 60 cada 0,9 s y tiburón 50/80/120.

## Pomona — coste 3, vida 560, valoración: Normal
- Básico: daño 49, alcance 2 casillas, recarga 0.7 s
- Súper: daño 0, alcance Ella misma (a nivel 2 y 3 también protege a aliados de alrededor; a nivel 3, a todos), recarga 6 golpes
- Habilidad: No; alcance — (no tiene)
- Niveles: N1 Desbloquea el súper: invencible 1 segundo, sin poder moverse. | N2 El súper también protege a los aliados de alrededor. | N3 El súper protege a TODOS los aliados y se carga con 5 golpes.
- Notas: Súper: invencible 1 s (sin daño). Se carga con 6 golpes (5 a nivel 3).
- Por qué la valoración: A distancia 2, unos 64 de daño por segundo, y su súper protector cada 6 golpes.

## Jess — coste 3, vida 560, valoración: Fuerte (vigilar)
- Básico: daño 15 por perdigón (3 tandas de 9: 3 izquierda, 3 centro, 3 derecha), apunta en línea recta hacia delante, atrás o a los lados (nunca en diagonal); los perdigones se abren 3 de ancho × 1 de fondo (2 de fondo a nivel 2), recarga 1.8 s
- Súper: daño —, alcance — (no tiene súper), recarga — golpes
- Habilidad: Sí; alcance Furia fantasma: pasiva, sobre ella misma (sin alcance)
- Niveles: N1 Furia fantasma: +10 % de daño del básico por cada aliado derrotado en la ronda. | N2 El disparo llega a 2 casillas de fondo. | N3 La furia sube un 15 % por cada aliado derrotado.
- Notas: Sin súper. Habilidad: furia fantasma. Maestría «He venido a por ti».
- Por qué la valoración: Hasta 27 perdigones por básico: a un rival suelto le pueden dar 9 (≈135); muy fuerte de cerca.

## Ayew — coste 4, vida 650, valoración: Normal
- Básico: daño 130, alcance 4 casillas en línea recta (nunca en diagonal), recarga 1.25 s
- Súper: daño —, alcance — (no tiene súper), recarga — golpes
- Habilidad: Sí; alcance Saque bombeado: todo el tablero (va al rival más alejado)
- Niveles: N1 Saque bombeado al rival más alejado al empezar la ronda. | N2 El remate rebota contra los que estén detrás del objetivo en la misma línea, y el toque de dedos cura un 10 %. | N3 El saque lanza 3 balones a los 3 rivales más alejados, de 50 de daño cada uno.
- Notas: Sin súper. Habilidad: saque bombeado al empezar la ronda (cae en 0,5 s, siempre acierta, 150 de daño).
- Por qué la valoración: Remate de 130, pero solo cada dos ataques (cada 1,25 s; el otro cura) y en línea recta. El saque cae rápido (0,5 s).

## Paira — coste 5, vida 800, valoración: Normal
- Básico: daño 52, alcance Casilla de enfrente + una esquina de delante (alterna lado), recarga 1.0 s
- Súper: daño —, alcance — (no tiene súper), recarga — golpes
- Habilidad: Sí; alcance Deslizada: hasta el rival más lejano (todo el tablero)
- Niveles: N1 Deslizada hacia el rival más lejano al empezar la ronda. | N2 Los que se cruza quedan aturdidos 1 segundo. | N3 Los batazos van siempre a la máxima velocidad, pero con daño bajo.
- Notas: Sin súper. La recarga baja con cada batazo hasta 0,25 s. Habilidad: deslizada.
- Por qué la valoración: Empieza lento (1,5 s) y es caro (5), pero acelera hasta 0,25 s: en combates largos se vuelve fuerte.

## Jaspe — coste 3, vida 900, valoración: Normal
- Básico: daño 40, alcance Las 8 casillas de alrededor (radio 1), recarga 1.0 s
- Súper: daño 75, alcance Las 8 casillas de alrededor (radio 1), recarga 5 golpes
- Habilidad: Sí; alcance Nivel 2: furia de amatista, pasiva (sin alcance)
- Niveles: N1 Desbloquea el súper: Gran terremoto, con aturdimiento de 1,5 segundos. | N2 Furia de amatista: si su vida baja del 40 %, golpea cada 0,7 segundos y sus ojos se vuelven morados. | N3 El súper hace daño alto.
- Notas: Básico: 55 en las diagonales. Súper: aturde 1,5 s y hace 100 a nivel 3. Habilidad a nivel 2: furia de amatista.
- Por qué la valoración: La que más vida tiene (900) pero hace poco daño; compensa con el terremoto en área y el aturdimiento.

## Peipo — coste 3, vida 700, valoración: Normal
- Básico: daño 31, alcance 1 casilla (cuerpo a cuerpo), recarga 0.5 s
- Súper: daño 70, alcance Sobre el objetivo; explosión en cruz (su casilla + las 4 de alrededor), recarga 10 golpes
- Habilidad: No; alcance — (no tiene)
- Niveles: N1 Desbloquea el súper: Postre estrella, explosión en cruz y charco pringoso. | N2 El básico se recarga en 0,4 segundos. | N3 El charco pringoso hace daño bajo cada 0,75 segundos a quien esté dentro.
- Notas: Súper: deja un charco pringoso. Recarga del básico 0,4 s a nivel 2.
- Por qué la valoración: Ataca muy rápido (unos 60 de daño por segundo), aguanta bien (650) y su súper deja a varios inmovilizados.

## Orión — coste 2, vida 500, valoración: Fuerte
- Básico: daño 5 por roca (5,5 a ★2, 6 a ★3; las estrellas no le suben más el daño), alcance 3 casillas en línea recta (nunca en diagonal), recarga 0.6 s
- Súper: daño 18, alcance 5 casillas en línea recta (atraviesa), recarga 100 golpes
- Habilidad: No; alcance — (no tiene)
- Niveles: N1 Desbloquea el súper: Dardo paralizante, que perfora y paraliza 1,5 segundos. | N2 La ráfaga lanza 8 rocas. | N3 El básico se recarga en 0,4 segundos.
- Notas: Daño por roca (5 rocas por ráfaga, 8 a nivel 2). Súper: paraliza 1,5 s. Recarga 0,4 s a nivel 3.
- Por qué la valoración: Cuesta 2 y la ráfaga hace unos 42 de daño por segundo (67 a nivel 2, recarga 0,6 s desde 2026-12-08), pero el dardo paralizante tarda muchísimo en cargarse (100 rocas).

## Sevora — coste 5, vida 700, valoración: Normal
- Básico: daño 90, alcance 2 casillas (4 a nivel 2), recarga 1,2 s (en el código estaba en 1 s hasta el 16-12)
- Súper: daño Copia el súper del rival (+15 %), alcance Sobre el rival que muerda: 2 casillas (4 a nivel 2), recarga 6 golpes
- Habilidad: No; alcance — (no tiene)
- Niveles: N1 Desbloquea el súper: copia el súper del rival que muerda, un 15 % más fuerte. | N2 El básico y el súper llegan a 4 casillas. | N3 El súper copiado es un 25 % más fuerte.
- Por qué la valoración: Cuesta 5; con 700 de vida y unos 75 de daño por segundo (recarga 1,2 s desde 2026-12-06) es sólida, y su fuerza depende además de qué súper copie.

## Kairo — coste 4, vida 750, valoración: Normal
- Básico: daño 58, alcance 2 casillas en línea recta (nunca en diagonal), recarga 0.8 s
- Súper: daño 150, alcance Área de 2×2 bajo el rival más cercano (a cualquier distancia), recarga 8 golpes
- Habilidad: Sí; alcance Nivel 3: las 8 casillas pegadas a él (discos que giran)
- Niveles: N1 Desbloquea el súper: Puño del templo, 150 de daño en un área de 2×2. | N2 El puño también aturde 1,5 segundos. | N3 Tres discos giran a su alrededor (una vuelta cada 1,2 s) y hacen 15 cada uno a los rivales pegados a él.
- Notas: Levita (sentado). En el súper abre los ojos (otro modelo) con aura amarilla; el puño sale a los 0,3 s y solo golpea a quien siga en el área.
- Por qué la valoración: Mucha vida (750), unos 80 de daño por segundo a 2 casillas y súper de 150 en área a cualquier distancia, pero lo carga en 8 básicos.

## Rix — coste 4, vida 830, valoración: Normal
- Básico (ataque 53): hueso 27 al rival más cercano (cualquier distancia) + placaje 74 a los 0,5 s (le aparta 1 casilla); con rival al lado, mordisco 53 cada 0,8 s
- Súper: Rugido de Rexy, +1 s de recarga a los rivales a 1 casilla durante 3 s, recarga 8 golpes (hueso, placaje o mordisco)
- Habilidad: No
- Niveles: N1 Desbloquea el súper. | N2 El placaje aturde 2 s. | N3 El rugido llega a 2 casillas.
- Notas: Rix monta a Rexy (T-rex). El placaje no golpea a nadie por el camino; vuelve a lanzar el hueso cuando lo recoge y no tiene a nadie al lado.
- Por qué la valoración: Mucha vida y llega a cualquier rival con hueso+placaje (95 cada ciclo), muerde fuerte de cerca; su súper no hace daño.

## Clomny — coste 5, vida 790, valoración: Normal
- Básico: malabares con 3 martillos; los lanza uno a uno (37 cada uno, alcance 2 casillas, 0,4 s entre martillos). Sin martillos tarda 1,1 s en recuperarlos y cura un 5 % a un aliado al azar (nunca a sí misma; sin aliados no cura).
- Súper: Tanda dorada (pasivo), se carga con 6 golpes de martillo: la tanda siguiente son martillos dorados que además aturden 0,4 s.
- Habilidad: Sí (la cura al recuperar los martillos)
- Niveles: N1 Desbloquea el súper. | N2 5 martillos, 0,25 s entre martillos; la tanda dorada son los 5 y se carga con 10 golpes. | N3 La tanda dorada lleva un martillo de diamante (120, no aturde); cura un 10 %.
- Notas: Payasa. Maestría «La última en reír» (la del trío Circo es «Que empiece el show»). Los dorados y el de diamante no cargan el súper.
- Por qué la valoración: mucho daño mientras tiene martillos y cura, pero cuesta 5 y se para 1,1 s en cada recarga.

## Fix — coste 2, vida 450, valoración: Normal
- Básico según nivel de estrellas: N1 cohete azul (alcance 3, 33, cada 1 s, quema 2,5 s: 15 cada 0,5 s, no se acumula) | N2 cohete rojo (alcance 5, 60, cada 1 s, al más lejano a tiro) | N3 fuego morado (alcance 3, 55, cada 1,2 s, por arriba al más cercano, rebota de cabeza a rivales a 1 casilla, máx. 3 rivales en total, diagonal incluida).
- Súper (7 básicos): N1 cohete azul cuya quemadura acaba en explosión de 20 al rival y a izq./der. | N2 3 cohetes a rivales distintos | N3 fuego morado que aturde 2 s a todos los que golpee.
- Habilidad: No. Notas: pirotécnico; maestría «Traca final»; destello al golpear (assets/fx/destello.webp); cohetes fix_cohete_{rojo,azul,morado}.glb.

## Intian — coste 4, vida 720, valoración: Normal
- Básico: balón de baloncesto 60 (44 a ★2 y ★3) al rival MÁS ALEJADO (alcance infinito), recarga 0.75 s, el balón tarda 1,5 s en llegar (≈2 balones en el aire). Fija objetivo hasta que muere el rival, muere él o le aturden. No se mueve.
- Súper: Triple de fuego (se carga con 4 balones que impactan): canasta encima del rival más alejado (le sigue) y balón de fuego x3 = 180.
- Habilidad: No
- Niveles: N1 Desbloquea el súper. | N2 Recarga 0,5 s (hasta 3 balones), 44 por balón, súper con 6 balones (132). | N3 El balón de fuego hace 304.
- Notas: Trío Los del Último Minuto (con Paira y Ayew). Modelo de Drive: cuerpo + balón (istian_balon) + canasta (istian_canasta). Maestría «En tu cara».
- Por qué la valoración: llega a cualquiera, pero el balón tarda y no elige al más débil.

## Umbra — coste 3, vida 800 (570 francotirador), valoración: Fuerte (a partir de la ronda 3)
- Básico: dos modos (se cambia en su ficha solo durante la colocación; empieza siempre en cuerpo a cuerpo). Cuerpo a cuerpo 🐾: zarpazo 80, alcance 1, cada 1,2 s. Francotirador ⌖: disparo de sombra 70, alcance 4 (línea recta), cada 1,4 s.
- Súper: no tiene.
- Habilidad: Sí. Sombras: una por cada ronda ya luchada (la ronda en que se coloca no cuenta: desde ronda 1 → 1 sombra en la 2, 3 en la 4). Al empezar la ronda salen todas, grises y de tipo al azar: cuerpo a cuerpo (150 vida, 50 daño, 1,2 s, alcance 1, en las 2 filas de delante) o francotirador (100, 30, 1,2 s, alcance 4, en las 2 de atrás). Escalan solo con el nivel de carta (no con las estrellas); sin estrellas encima.
- Niveles: N1 con alguna sombra se mueve x2. | N2 velocidad x(sombras vivas + 1): 1→x2, 2→x3, 3→x4, 4→x5. | N3 cuando muere una sombra, su siguiente ataque hace +30.
- Notas: Trío Los Ecos (con Orión). Modelo de Drive (el de relieve): umbra_anim.glb (rig tools/blender/umbra_rig.py + umbra_anim.py); las sombras usan el mismo modelo en gris.

## Barny — coste 4, vida 650, valoración: Media
- Básico: ondas de eco 45 a los enemigos de alrededor (también diagonal) y cura 25 a los aliados de alrededor (no a sí mismo); cada 1 s.
- Súper: no tiene.
- Habilidad: Sí. Murciélagos al empezar la ronda, uno por columna desde tu última fila, avanzan recto y chocan a media casilla; desaparecen al chocar o al salir. Daño +10% por nivel de carta (no con estrellas). La recarga de un aliado nunca baja de 0,2 s.
- Niveles: N1 1 casilla/s; aliado −0,25 s recarga 3 s + cura 15% vida; enemigo 60. | N2 van a 1,5/s; a los 5 s tanda roja (0,75/s, 80 daño, −0,5 s, sin curar). | N3 a los 5 s de la roja, tanda morada (0,5/s, 100 daño, −0,75 s, sin curar).
- Notas: Trío Los de las Profundidades (con Jaspe). Modelo Meshy "Bat Explorer": barny_anim.glb (tools/blender/barny_rig.py + barny_anim.py); murciélago barny_bat.glb (tools/barny_murcielago.py). Tandas 2 y 3 solo si Barny vive.

## Duno — coste 3, vida 650, valoración: Media
- Básico: lanza a Zip (chispa roja de su mano izquierda), 65 de daño, alcance 3 en vertical/horizontal (sin diagonal), cada 1 s.
- Súper: no tiene.
- Habilidad: Sí. Reacción en cadena cada 5 golpes al mismo rival: lo paraliza y un rayo rojo encadena y paraliza a todos los rivales pegados (vertical/horizontal), uno tras otro, todos a la vez.
- Niveles: N1 parálisis 0,8 s. | N2 parálisis 2 s. | N3 los encadenados se queman mientras están paralizados (30/s, 60 en total).
- Notas: Trío Los Engranajes (con Fix). Modelo Meshy "Ember Warden": duno_anim.glb (tools/blender/duno_rig.py + duno_anim.py); Zip aparte duno_zip.glb (se lanza; flota sobre la mano izquierda).

## Barwinn — coste 2, vida 666, valoración: Media
- Básico: latigazo a las 3 casillas de delante (enfrente y sus dos lados), 42 de daño a cada rival, cada 0,6 s.
- Súper «¡Salta, tigre!» (8 impactos; 6 a N3): retrocede una casilla y su tigre salta por un aro donde estaba (detrás del rival si no puede retroceder); paraliza al rival de enfrente y le hace daño repartido. Barwinn no ataca ni se mueve mientras, pero recibe menos daño. El tigre no se puede atacar ni atravesar; si el rival muere se va antes.
- Niveles: N1 1,2 s y 120, −10 % daño. | N2 1,6 s y 160. | N3 −50 % daño y carga con 6 impactos.
- Notas: Trío El Gran Circo (con Clomny). Maestría «Búscale tres pies al gato». Modelo Meshy "Crimson Ringmaster and Tiger" partido en barwinn_anim.glb (tools/blender/barwinn_rig.py + barwinn_anim.py, OX=0.045) y barwinn_tigre.glb (prop).

## Crowan — coste 3, vida 780, valoración: Fuerte
- Básico: espadazo, 70 de daño, alcance 1, cada 1 s.
- Súper «Rey del jardín» (5 golpes; 6 a N3): sube niveles de carta (vida y daño, puede pasar de 10) y crece. Mientras dura no carga súper.
- Niveles: N1 +5 niveles 3 s. | N2 +7, aliados de alrededor +1 nivel 3 s, escudo 10 % de su vida actual (5 % a aliados). | N3 +10 niveles 4,5 s, básico cada 1,5 s mientras.
- Notas: Trío Guardianes de Piedra (Rogue, Pomona, Crowan; maestría de trío «Me has dejado de piedra», foto y marco de piedra). Maestría «El rey del jardín». Modelo cromwan_anim.glb (tools/blender/cromwan_rig.py + cromwan_anim.py, OX=0.02).

## Dirk — coste 4, vida 720, valoración: Media
- Básico: ráfaga de 3 dagas (25 cada una) a 2 casillas, recarga 1,3 s, con el brazo izquierdo. Sin súper.
- Daga de la suerte: la 3.ª daga puede quemar (20/s 2 s), desangrar (50), paralizar 1,5 s o explotar (20 a rivales pegados). N1: 20 % cada una + 20 % nada. N2: 25 % cada especial.
- N3: globo al inicio y cada 8 s en casilla al azar (flota, no ocupa casilla, 1 de vida, solo lo atacan sus aliados). Al explotarlo, 3 s en que cada daga es especial al azar.
- Notas: Trío El Gran Circo (Clomny, Barwinn, Dirk: completo). Maestría «Te tengo a tiro». Modelo dirk_anim.glb (tools/blender/dirk_rig.py + dirk_anim.py), del Meshy «Starblade Ringmaster».

## Blob — coste 3, vida 950, valoración: Media
- Básico: tenedor a 1 casilla (40, recarga 0,6 s). Si no hay nadie pegado, lanza el cuchillo a 2 casillas (53): se queda clavado en el rival, Blob va a por él, lo recupera y sigue con el tenedor.
- Habilidad (sin súper): Maldición. Cada pinchazo maldice; si un maldito muere, sale su sombra gris en tu equipo (súper y habilidades incluidas) hasta el final de la ronda.
- Niveles: N1 sombras al 15 % de vida y daño, sin estrellas · N2 al 25 % · N3 con las estrellas del rival.
- Notas: clave interna 'glop' (antes «Glop»). Trío Los Ecos (Orión, Umbra, Blob: completo). Maestría «Buen provecho». Modelo glop_anim.glb (tools/blender/glop_rig.py + glop_anim.py).

## Artur — coste 2, vida 720, valoración: Media
- Básico: lanza el hacha a un rival hasta a 3 casillas (65, recarga 1,3 s). Cada 5 hachas, la 5.ª se queda clavada y marca al rival 3 s: recibe un % más de daño de Artur y sus aliados.
- Súper (4 básicos): Torbellino de espadas: vuela al rival y en 2×2 hace 52 y manda a los rivales al fondo de su campo.
- Niveles: N1 desbloquea el súper (marca +10 %); N2 marca +15 %; N3 marca +20 %.
- Notas: clave 'artur'. Trío Los Sin Descanso (Wyrex, Jess, Artur: completo; maestría de trío «Por encima de mi cadáver»). Maestría «Hasta la muerte». Modelo artur_anim.glb (tools/blender/artur_rig.py + artur_anim.py).

## Mauna — coste 4, vida 730, valoración: Alta
- Básico: roca de lava a 2 casillas (60, recarga 1,4 s) que rebota de cabeza en un rival pegado en vertical u horizontal (no en diagonal), hasta 3 rivales en total. Si toca a 3, los 3 se queman 3 s (20/s).
- Súper (7 básicos): Lluvia de meteoritos sobre un rival: fuego en 1 casilla (120) → al segundo 2×2 (80) → al otro 3×3 (60). Cada rival recibe daño una sola vez.
- Niveles: N1 desbloquea el súper; N2 la primera roca de la ronda rebota sí o sí en 3 rivales (los más cercanos); N3 la roca siempre quema (10/s a 1, 20/s a 2, 30/s a 3).
- Notas: clave 'mauna'. Trío Hijos de la Selva (Sevora, Bolab, Mauna: completo; maestría de trío «La ley de la jungla»). Maestría «Aloha... y adiós». Modelo mauna_anim.glb sin las 3 piedras de la cabeza (mauna_roca.glb = la más grande, para la roca y los meteoritos; las 3 originales en bestiario/_ver/mauna_rocas3_raw.glb).

## Kogi — coste 3, vida 620, valoración: Media
- Básico: 3 rayos azules a la vez (68 cada uno, recarga 1,25 s): a la casilla de delante en diagonal izquierda, a la de delante en diagonal derecha y recto hasta 2 casillas hacia delante. No atraviesan (golpean al primer rival).
- Sin súper. Casillas doradas: una casilla al azar del campo se pinta de dorado durante 8 s (pueden coincidir varias; siguen aunque caiga Kogi); rivales encima sufren daño, aliados se curan. Nadie la busca ni la esquiva.
- Niveles: N1 cada 3,8 s 1 casilla (30/s daño, 20/s cura); N2 cada 3,5 s 2 casillas; N3 cura 30/s, daña 40/s y los aliados encima cargan el súper el doble.
- Notas: clave 'kogi'. Trío Los Engranajes (Fix, Duno, Kogi: completo; maestría de trío provisional «Todo encaja»). Maestría provisional «Ojo clínico». Coste/vida propuestos por Claude (el usuario dijo 3 o 4). Modelo kogi_anim.glb (brazos mecánicos con huesos propios; pinzas cortadas aparte porque tocaban el pelo).

## Nelu — coste 5, vida 760, valoración: Alta
- Básico: flor de loto que flota hasta el rival a 3 casillas (75, recarga 1,3 s). Al golpear salen 4 pétalos a las diagonales del rival (1 casilla): 30 de daño a rivales y +30 a aliados. Cada pétalo que choca suelta otros 4 en vertical/horizontal (siempre). Pétalos = modelo nelu_petalo.glb, vuelan rectos como flechas.
- Súper (7 básicos) «Jardín de loto»: 2 flores de 2×2 (la primera donde haya más rivales juntos, el resto al azar) que explotan a los 0,2 s: 100 de daño a rivales y +80 a aliados.
- Niveles: N1 desbloquea el súper; N2 3 flores; N3 explosiones de 2×3 (2 de ancho, 3 de largo).
- Notas: clave 'nelu'. Dragón chino rosa. Trío Clan del Loto (Kairo, Bushi, Nelu: completo; maestría de trío provisional «Flor de un día»). Maestría provisional «Florecer». Modelo nelu_anim.glb (tools/blender/nelu_rig.py + nelu_anim.py; raw _ver/loto3_raw.glb, Drive 1eWU-m4QYhHo7v0UC74KD6yLqttT6wcks); flor nelu_loto.glb.

## Feirón — coste 4, vida 745, valoración: Media-alta
- Básico: chorro de tinta a un rival hasta a 3 casillas (86, recarga 1,2 s; a ★3, +12 % de vida y daño desde el 30-12): lo frena un 30 % al moverse durante 2 s (campo inkT; no frena el ataque).
- Súper (6 básicos) «A la olla»: se esconde 2 s en la olla cerrada (no se mueve ni ataca; recibe un 50 % menos de daño; puede morir). Si sigue vivo, se cura 100 (★2: 150), sale con el clip emerge y salpica agua hirviendo hasta a 2 casillas (5×5): quemadura 30/s durante 3 s.
- ★3: al empezar la ronda y luego cada 7 s un ingrediente (sal, patata o pimentón) en una casilla libre al azar de tu lado del campo, uno a la vez. Solo sus aliados lo recogen al pisarlo; van a por él si está más cerca que su rival más cercano. Sal: +10 % de daño de los básicos 3 s. Patata: el siguiente básico paraliza 2 s. Pimentón: el siguiente básico hace estornudar al rival (su siguiente recarga +0,5 s).
- Notas: clave 'feiron'. Pulpo a la gallega monstruoso sobre un hornillo con ruedas (las ruedas giran al andar). Trío La Brigada del Fogón (Peipo, Feirón; maestría de trío «Menú del día: tú»). Maestría «Ocho brazos, cero piedad». Modelos feiron_anim.glb (tools/blender/feiron_rig.py + feiron_anim.py, fuente tools/fuentes/pulpo/pulpo.glb) y feiron_olla.glb (olla cerrada, misma escala del hornillo). Ingredientes hechos con primitivas de three.js.

## Batisko — coste 4, vida 820, valoración: Media-alta (nuevo)
- Básico «Torpedo de burbuja»: a un rival hasta a 2 casillas (55, recarga 1,1 s, movimiento lento 0,85). Deja 1 punto de presión (pres); con 3 (★2+: 2) implosiona: 60 de daño extra y frenado de movimiento 40 % 1 s (wetT).
- Súper (6 básicos, sale al llenarse) «Inundación»: lago (sim.lakes) 3×3 (★2: 4×4) en la zona con más rivales durante 4 s: rivales dentro −40 % movimiento y +1 presión/s. Batisko se sumerge 1,5 s al entrar en su lago (diveT: no le apuntan ni le llega daño).
- Habilidad «Muestra recogida»: +5 % de daño por rival que elimina (máx. 3, toda la partida). ★3: la implosión suelta esquirlas de cristal (30) a los rivales pegados.
- Notas: clave 'batisko'. Científico de cuevas en su robot acuático (batiscafo de 4 patas con cristales). Trío Los de las Profundidades completo (Jaspe, Barny, Batisko; maestría de trío «Nadie sale de la cueva», foto ava/trio_profundidades.webp). Maestría «Presión máxima». Modelo batisko_anim.glb (tools/blender/batisko_rig.py + batisko_anim.py; fuente: GLB de Meshy del usuario en Drive, id 1CbB8b9Sjoh52FpIWm2Pd-B-_1PvAVb1G, 71 MB, no subido). Efectos 3D de tools/blender/fx_batisko.py (fx_burbuja, fx_torpedo, fx_lago, fx_corona, fx_cristal).

## Sise — coste 4, vida 750, valoración: Media-alta (torneo 62,5 % en equipos)
- Básico (recarga 1,5 s, ortogonal): serpiente recta hasta 3 casillas, 40 al primero. 2 plumas en zigzag desde las esquinas delanteras, se cruzan en la 2.ª y 4.ª casilla (alcance 4, no perforan): blanca 35 (si toca a un aliado le cura un 10 % y desaparece), negra 52.
- Súper (5 básicos) «Vuelo del sinsajo», alcance 3 en línea: la serpiente va 1 casilla por delante y aturde 2 s al primero; las plumas atraviesan (blanca 50 y cura a aliados, negra 75). ★3: otra blanca y otra negra por las 2 diagonales delanteras.
- Pasiva «Muda de piel» (moltT): una vez por ronda, al bajar del 30 %, deja la piel de señuelo 1,5 s; no la pueden atacar ni ataca y se cura un 10 % (★2: hasta el 50 %).
- Ajuste por torneo: diseño original 58/60/90 daba 83,6 % → 45/40/60 69,2 % → 40/35/52 62,5 % (el usuario pidió ajustar con números reales).
- Notas: clave 'sise'. Trío Los Visitantes (Aly + Sise; maestría de trío «No venimos en son de paz» aún sin meter). Maestría «Veneno y plumas». Modelo sise_anim.glb (tools/blender/sise_rig.py + sise_anim.py); piezas sise_serpiente, sise_pluma_blanca/negra, sise_tintero (sin usar). Fuentes en Drive: 1xbgzLw4nuBMTB_cGmNa5-kTW9bVeyDXw (Sise) y 1Hq5DU4r1Q8ELPwVxNKYv2Z1KSr4-EW2a (serpiente).

## Maxer 2.0 (coste 3) — Circuito Prime
- Vida 620 · disco 55 (alcance 3, recarga 1 s) · ms 0.6 (mucho más rápido con súper cargado y nadie en su columna) · súper cada 5 básicos.
- Súper «Salida lanzada»: se transforma en coche (montaje rápido) y cruza su columna o su fila (la del rival más cercano en línea; empate → columna) hasta el rival más lejano, 130 a cada atropellado; acaba detrás del último (si no cabe, a un lado). ★2 disco 100/120/145 % por distancia; ★3 +12 % daño y vel. ataque 4 s por atropellado (máx. 4).
- Notas: clave 'maxer'. Modelo maxer_anim.glb (tools/blender/maxer_rig.py + maxer_anim.py, piezas rígidas cortadas; fuente Drive 18ZKA1y2hWb3J7ZhWKjycV8Ua490ERL2M); coche piloto_coche.glb (Drive 1fe5LOYg…, solo coche) con modo coche en models.js (SKIN.maxer.car). Disco maxer_disco.glb (tools/blender/maxer_disco.py). Maestría «Vuelta rápida».

## Dollix (coste 2) — Circuito Prime
- Vida 620 · «Puño de muelle» 48, alcance 2 en vertical/horizontal, recarga 1 s · súper cada 5 básicos.
- Súper «Hilos de marioneta»: los hilos dan y se sueltan; controla 3 s a cualquier ★ (jefe: la mitad) al rival que golpea; camina hacia sus aliados y les pega en cuanto los tiene a tiro (★3: +25 % de daño).
- Pasiva ★2 «Juguete roto»: al caer aturde 1 s a los rivales pegados (distancia 1).
- Torneo: 48,3 % en equipos. Maestría «Juguete roto»; maestría de trío «Error 404: piedad no encontrada».
- Notas: clave 'dollix'. Modelo dollix_anim.glb (tools/blender/dollix_rig.py + dollix_anim.py; fuente Drive 1NPh-sf1N28k2fnrt0GKRUP-298TOhRws). Campos puppetT/puppetBy/spring.

## Willson (coste 2) — La Brigada del Fogón
- Vida 620 · «Plato volador» 45, alcance 2 en vertical/horizontal, recarga 1 s · súper cada 5 básicos.
- Súper «¡Marchando un café!»: café al aliado con menos vida % (todo el campo): cura 25 % (WILLSON_HEAL) y +25 % vel. ataque 3 s; ★3 a 2 aliados.
- Pasiva ★2 «Galleta rota»: al caer deja 3 migas (sim.proj miga) en casillas libres; el aliado que pisa una se cura 10 %.
- Torneo: 540/35/6 golpes/20 % → 35,7 %; 620/45/5/25 % → 49,7 % equipos (equilibrado). Primer apoyo de coste 2. Maestría «Su café, señor».
- Notas: clave 'willson'. Camarero de galleta de jengibre (bandeja en mano derecha). willson_anim.glb (tools/blender/willson_rig.py + willson_anim.py, OX=0.04); objetos willson_plato/cafe/miga (tools/blender/willson_props.py). Fuente Drive 18YLk7Qr-RQmyxm5lmU1J1GzWf4IpHx8y.

## E.I.V. (coste 5) — Los Visitantes
- Vida 800 · «Rayo tractor» 74, alcance 3 en vertical/horizontal, recarga 1,2 s, +10 % por golpe seguido al mismo rival (máx. +30 %; u.eivT/u.eivN) · súper cada 5 básicos.
- Súper «Formación de ataque» (opción A): alerta + mira sobre el rival con más vida; 2 ovnis a sus lados (★3: 3.º detrás) disparan a la vez con E.I.V. a los 0,75 s → ×3 (★2 ovnis ×1,2 → ×3,4; ★3 ×4,6). Sin pasiva (decisión del usuario). Si se queda flojo: añadir la opción C (si mata, repite a mitad de daño).
- Torneo: 680/70/6 → 40,7 %; 760/70/5 → 45,7 %; 800/78 → 57,7 %; 800/74/5 → 53,0 % equipos (equilibrado). Maestría «Enemigo imposible de vencer»; completa el trío (maestría de trío «No venimos en son de paz»).
- Notas: clave 'eiv'. Ovni negro con grietas rojas, alien con casco espartano, cañón delante. eiv_anim.glb (tools/blender/eiv_rig.py + eiv_anim.py: huesos ship/pilot/cannon, flota). Piezas tools/blender/eiv_fx.py: eiv_ovni (luz horneada), fx_eiv_alerta/mira/haz/hex/carga. Fuente Drive 1cGYNz34njdwGqTisKCxkWNE2O-LDauR3.

## Caros (Los Condenados)
- «Caros» (por Caronte). Trío nuevo «Los Condenados» (infierno). Maestría «El último pasajero». Modelo: Drive 1KbAzBA2Wq3v05PQl45kE1aZzlqC-F_yq (bestiario/_tmp/caros/caros.glb): parca flotante con guadaña de cristal.
- Coste 4. Básico: guadañazo en barrido a las 3 casillas de delante, recarga 1 s.
- ★1 desbloquea el súper (carga con 9 golpes): bola de fuego azul celeste (la bola del básico de Umbra recoloreada) que hace 50 + 50 por cada muerto de esa ronda.
- ★2: +10 por cada rival que haya matado la víctima en toda la partida. ★3: +10 por cada muerte que haya hecho Caros.
- HECHO (20261220i): 1000 vida, 66 por casilla, recarga 1 s, súper con 9 impactos. Torneo 50,7 % equipos, 79,5 % duelos (760/45 → 31 %, 920/60 → 42 %).

## Báltor (Los Condenados, maestría «Larga vida al rey») — HECHO 20261220j
- Rey demonio en un trono de calaveras que llevan 4 esqueletos (uno por esquina), cetro de calavera. Modelo _tmp/rey/rey.glb → assets/models/baltor_anim.glb (tools/blender/baltor_rig.py/anim.py; huesos sk.FL/FR/BL/BR por porteador). Esqueleto suelto: tools/blender/baltor_esqueleto.py → baltor_esq_anim.glb (rig baltor_esq_rig.py).
- Coste 5, 900 vida, 44 daño, alcance 2, recarga 1,3 s, súper con 6 básicos. Básico: calavera de fuego + brasa en la casilla (10/s, 2 s).
- Súper Puerta del infierno: grieta 3×3 donde más rivales, 80 + 15/s durante 3 s y frena. ★2 Los porteadores: al bajar del 40 % los 4 esqueletos (120 vida, 16 daño) salen desde su esquina; el trono baja al suelo y Báltor se queda quieto (u.throned) pero ataca. ★3 Rey de los condenados: aliado caído → +10 % daño y escudo 10 % (máx. 3).
- Torneo: 1150/55 → 80 %; 950/46 → 56,7 %; final 900/44 con súper 80+15/s → 53,0 % equipos, 97,5 % duelos.

## Skin dulce de Aly (pendiente)
- Skin dulce de Aly (gloop): Drive 1WHHXcJ4Fcvdb_mAowH-3Os1x1CNxxTBg (bestiario/_tmp/aly_dulce/aly_dulce.glb): golem de helado de chocolate con nata, cereza, lacasitos y galletas Oreo en los puños; cinturón de barquillo. Va con el modo dulce. HECHA (23-12-2026).

## Cerbi (Los Condenados, maestría «Buen chico») — HECHO 20261220o
- Cachorro de Cerbero de 3 cabezas (modelo Meshy, rig de 10 huesos: body, head.C/L/R, tail1/2, 4 patas; clips attack/attack2/attack3 por cabeza). Coste 2, 590 vida / 36 daño, as 0,8, ms 0,9, súper con 6 (5 a ★2). Torneo 53,3 % equipos.
- Básico Triple mordisco: una cabeza por turno (centro, izq., der.); laterales prefieren la diagonal de delante. ★2: 2 mordiscos por ataque (2º de 18).
- Súper ¡Cerbero, al pie!: salta (≤3 casillas) al de más vida, aullido 60 en 1 casilla, 3 bolas de fuego (30 + 10/s 2 s) a 3 rivales distintos. ★3 Hocico del infierno: quemados +15 % daño de aliados; si mueren quemados el fuego salta (burn.cerbi, cerbiSpread).
- Trío Los Condenados completo: Caros, Báltor, Cerbi.

## Yuki (Soldados de las Nieves)
- Ninja de la nieve. Coste 3, vida 580, atk 26, rango 3 (cruz), recarga 1 s, ms 0,7, súper con 6 ataques (carga 1 por ataque, no por shuriken). Modelo Drive 1NFnMKxXgiWjwGKBbZnQrJUnJXo9NI4uR (pierna repintada; `entregables/nieve/ninja_reducido.glb`).
- Básico: 2 shurikens seguidos (26 c/u, el 2.º rebota a un rival pegado al objetivo). Sin pasivas (la escarcha se quitó: congelaba sin parar).
- Súper «Ventisca de cuchillas»: anillo de shurikens a ≤2 casillas (★3: 3), daño ×1,5 (★2+ ×2), ralentiza 2 s; ★3 congela 0,7 s.
- Torneo (★3): 51,3 % equipos, 19,8 % duelos.
## Cryo (Soldados de las Nieves)
- Soldado con máscara y 2 metralletas. Coste 4, vida 780, atk 16, rango 3 (cruz), recarga 1,1 s, ms 0,75, súper con 6 ataques. Modelo Drive 1qYmcmm5_hYeEukQSHJ9-vBsihKE7Htw1.
- Básico: ráfaga de 3 balas (16 c/u, ralentizan 1 s). Sin pasivas.
- Súper «Tormenta de hielo»: fila/columna hacia el rival (5 casillas), ×3 (★2 ×3,75), ralentiza 2 s; ★3 congela 0,7 s.
- Torneo (★3): 49,0 % equipos, 89,5 % duelos.
- Trío «Soldados de las Nieves» (color #7fd8ff): Yuki, Cryo, Glacius; maestría de trío «Se avecina tormenta».
- VFX 3D hechos en Blender (`tools/blender/nieve_fx.py`): yuki_shuriken, cryo_bala, fx/fx_ventisca, fx/fx_pua, fx/fx_tormenta.

## Glacius (Soldados de las Nieves)
- Rey pingüino con bazuca, padre de Mory. Coste 5, vida 950, atk 72, rango 4 (cruz), recarga 1,65 s, súper con 4 ataques. Modelo Drive 19j2m-txcIqdhnP8lhxImg50W4KhGUhuz; rig `tools/blender/glacius_rig.py`.
- Básico «Obús real»: al rival más lejano a tiro; la mitad a las casillas de al lado. Pasiva «Golpe de gracia»: +30 % a ralentizados/congelados.
- Súper «Decreto helado»: iceberg 2×2, ×2,5 (★2 ×3,25), ralentiza 2 s; ★3 congela 1 s + suelo helado 3 s.
- Maestría «El frío lo pongo yo» (se consigue como las demás, sin reto especial). Torneo (★2): 52,0 % equipos.

## Egis (Los celestiales, 1.º de 3; color del trío #ffd86b, opuesto a Los Condenados)
- Guardián de armadura blanca y dorada. Coste 4, vida 1050, atk 62, pegado (4 direcciones), recarga 1 s, ms 0,65, súper con 5 ataques. Modelo Drive 1clTgjR4360DLimAtAlGoBTh4im9yjxG6.
- Básico «Puño de luz»: estallido en la casilla de detrás del rival (28 a un rival, cura 25 a un aliado).
- Súper «Muralla sagrada»: 3 escudos delante 2,5 s; paran básicos (lejos y cerca), no los súpers ni lo que cae del cielo/suelo. ★2 estallan: 60 daño / 60 cura. ★3 cuadrado de 1 casilla alrededor, 3,5 s. Código: `egisBlocks` (dentro de `damage`).
- Maestría «Ángel de la guarda». Torneo (★2): 48,7 % equipos, 88,9 % duelos.
- Modelo en piezas rígidas (`tools/blender/piezas.py` + `egis_rig.py`): sirve para cualquier armadura/robot que necesite mover brazos sin estirarse. Efectos: `egis_fx.py`.

## Serafo (Los celestiales, 2.º de 3)
- Ángel rubio con lira (diseño del usuario, 25-12). Coste 4, vida 880, atk 40, alcance 2 en línea, recarga 0,9 s. NO tiene súper.
- Básico «Nota celestial»: atraviesa. Al tocar, los aliados de las 8 casillas de alrededor ganan 1 impacto de súper; los que no tienen súper se curan 30. ★2: cura 40 (sin súper) y 15 (con súper, además de cargar).
- «Obertura celestial» (al empezar la ronda): +2 impactos de súper a todo el equipo; ★3 además escudo del 10 % de la vida.
- Orión recibe un ataque entero (5 u 8 rocas) por impacto, porque carga con cada roca. Las invocaciones se curan pero no reciben la obertura.
- Torneo (★2): 50,7 % equipos, 13,7 % duelos (con vida 950 y curas 50/20 daba 63,7 %). Maestría «Música celestial»; diamante «Bis, bis, ¡otra!» (20.000 impactos regalados). Código: `serafoNote`, `serafoOpen`. Modelo y efectos: `serafo_rig.py`, `serafo_anim.py`, `serafo_fx.py`.

## Nimbo (Los celestiales, 3.º de 3: la mascota)
- Dragón amarillo gordito con nubes (modelo del usuario, 25-12). Coste 2, vida 690, atk 34, alcance 2 recto, recarga 0,9 s, súper con 5. SIEMPRE vuela; solo toca el suelo en el panzazo.
- Básico «Nubarrada»: cada 3.ª nube es de tormenta (rayo de 17 a los pegados al objetivo). Súper «Panzazo celestial»: junto al aliado con menos vida, 60 alrededor y nube 3×3 que cura 20/s 3 s (★2: 30/s 4 s). ★3 «Cabeza en las nubes»: no le afecta el suelo (`vuela()`) y el primer panzazo de la ronda cura 100.
- Torneo (★2): 50,3 % equipos, 9,6 % duelos. Maestría «En las nubes»; diamante «Aterrizaje forzoso» (100 panzazos a 3+ rivales). Código: `nimboPuff`, `nimboFlop`. Modelo y efectos: `nimbo_rig.py`, `nimbo_anim.py`, `nimbo_fx.py`.
- Trío completo: maestría de trío «Que baje Dios y lo vea» (TRIO_MASTERY 15), con foto y marco. Sin historia todavía.

## Syle (Los Reyes del Casino, 1.º de 3; color del trío #a78bfa)
- Abuelo maestro de ajedrez. Coste 3, vida 620, atk 46, alcance 3, recarga 1,1 s, súper con 6 jugadas. Diseño aprobado por el usuario.
- Básico «Jugada» (por turnos): peón, alfil (diagonales, ×0,8), torre (línea recta, ×0,9), caballo (rival + otro en L).
- Súper «Jaque mate»: corona al rival con más vida y a los 2 s cae un rey: ×4 y aturde 1 s a los de al lado; si lo elimina, +50 % de carga. ★3: ×5, 69 a los de al lado, 1,5 s.
- Pasiva «Enroque» (★2, `syleCastle`): una vez por ronda, bajo el 30 % de vida, cambia de sitio con el aliado con más vida y gana un 25 % de escudo.
- Torneo: 54,0 % equipos, 23,9 % duelos. Código: `syleMove`, `syleMate`. Modelo: `syle_rig.py`, `syle_anim.py`; fichas: `syle_fx.py`.

## Treason (Los Reyes del Casino, 2.º de 3)
- Mago tramposo de las cartas (chistera, ojos verde y amarillo). Coste 4, vida 680, atk 46, alcance 3, recarga 1,1 s, súper con 6 ataques (★2: 5). SIN pasiva (decisión del usuario). Modelo Drive 1Yyb6yVpE4QfGwFvOQKEsUNic8U-gMOfz.
- Básico «Baraja»: 3 cartas en abanico (frente y dos lados), rojas y negras por turnos: negra 55; roja 37 y cura 25 al aliado con menos vida.
- Súper «Mano ganadora»: cartas doradas en 8 direcciones, alcance infinito, no atraviesan: 110 al rival o 50 de cura al aliado. ★3: dos manos.
- Torneo: 52,7 % equipos, 30,9 % duelos. Maestría «Carta marcada»; diamante «La banca siempre gana». Código: `treasonFan`, `treasonGold`. Cartas: `treason_fx.py`.

## Carl (Los Reyes del Casino, 3.º de 3)
- Hombre dado, guardia del casino. Coste 4, vida 800, atk 40, alcance 3 solo en línea recta, recarga 1 s, súper con 5 ataques. Sin pasiva. Diseño del usuario.
- Básico «Tirada de dados» (usuario, 27-12): 1 dado hacia el rival, delante, detrás o a los lados. Desde ★2, otros 2 en las dos diagonales de ese lado; NUNCA ataca a alguien que solo esté en su diagonal: decide el dado central.
- Súper «La suerte está echada»: número del 1 al 6 = dados de 60, cada uno a un rival; 50 % de quemar (8 en 1 s) o aturdir 0,2 s; al mismo rival, del 2.º en adelante la mitad (27-12). ★2: 2-6. ★3: 4-6.
- Torneo: 53,8 % equipos, 45,2 % duelos (27-12, con el básico nuevo). Maestría «Hoy es mi día de suerte»; diamante provisional «Seis de seis» (sacar un 6, 200 veces). Código: `carlDice`, `carlRoll`. Dado: `carl_dado.py`.

## Joki (Juguetes rotos, 1.º de 3)
- Caja sorpresa diabólica: caja roja, cuello de muelle, rastas, piel gris roto y dientes blancos. Coste 4, vida 860, atk 68, alcance 3, recarga 1,2 s, súper con 4 ataques. Sin pasiva (el usuario no la pidió). Modelo Drive 1h2p5_Dvs_Nb0WybGT64BGUOJ89JukVdG.
- Se mueve SOLO con las manos: se apoya, balancea la caja y salta; el cuello se encoge (nada de ruedas ni arrastrarse).
- Básico «Bola loca»: la boca negra de la caja escupe una bola que bota (68). Súper «Mini Jokis»: 3 minis HACIA EL RIVAL que ataca, también de lado (su línea y las dos vecinas) caen una casilla sí y otra no, alternados; 136 al aplastar. ★2 aturden 1,5 s. ★3 salen 5, uno por línea.
- Torneo: 51,2 % equipos, 66,7 % duelos. Maestría «Caja sorpresa»; diamante «¿Quieres jugar?» (2.000 aplastados). Código: `jokiBall`, `jokiMinis`, `jokiMini`; `puppetAct` (Dollix). Pasos del modelo: retexturar.py → joki_pintar.py → joki_separar.py → animar.py (30000 1024) con joki_rig/joki_anim; bola en joki_fx.py.

## Gabriel (Juguetes rotos, 2.º de 3)
- Oso de peluche remendado con una flecha de corazón clavada en la cabeza. Coste 3, vida 880, atk 60, pegado, recarga 1,25 s, súper con 5 abrazos. Modelo Drive 1o9IBo3UCOgzKJOuDZCxaOcEqGmt96fX9.
- Básico «Abrazo de oso» (diseño del usuario): lados 30 → esquinas de delante 30 → delante 60; cura 20 a los aliados que pilla.
- Súper «Flechazo»: 120 en línea recta, atraviesa y atrae a la casilla libre más cercana a él (al jefe no lo mueve). ★2 aturde 1 s. ★3 tres flechas. Pasiva «Remiendos»: bajo el 50 % recupera un 20 %, una vez por ronda.
- Torneo: 52,1 % equipos, 68,4 % duelos. Maestría «Dame un abrazo»; diamante «Abrazos gratis» (150, confirmado). Código: `gabrielHug`, `gabrielArrow`, `gabrielSew`. Modelo: gabriel_rig/anim/flecha.py + piezas.py; efectos: gabriel_fx.py.
## Plumbo (Juguetes rotos, 3.º de 3)
- Soldado de plomo francotirador, tumbado en su peana. Coste 4, vida 620 (antes 560), atk 110, alcance 5 en línea recta, recarga 2 s (antes 2,2; subidos el 28-12 para compensar el súper sin cadena), súper con 4 disparos. Modelo Drive 1v1JfXGlnyjLfRRpe-sqtTUJVsyAog7Dt.
- Se mueve a saltitos con la peana entera, como una ficha; siempre tumbado. Botas pegadas (al moverlas se estiraban).
- Básico «En el punto de mira»: apunta 0,5 s con láser y dispara al MÁS LEJANO que tenga a tiro; a los pegados, la mitad. Súper «Tiro de gracia»: 220 al rival con menos vida de todo el campo; si cae, UN disparo más y se acaba (28-12, el usuario: encadenaba demasiado). ★2 atraviesa a MITAD de daño (`PB_CRUZ`). ★3 siempre dos disparos y, si cae alguien, uno más (3 como mucho; pedido por el usuario). Durante el súper NADA le carga la barra (`pbSup`): Serafo se la rellenaba y repetía el súper sin dar básicos.
- Pasiva «Paciencia» (elegida por el usuario): +5 % de daño por segundo sin moverse, máximo +50 %, SOLO en el básico (28-12); al moverse vuelve a cero. En el tablero se adelanta hacia donde mira (`DELANTE` en game.js) para que no le sobre la peana por detrás.
- Torneo (28-12, versión u): 48 % equipos a ★2 y 41 % a ★3 (150 cada uno). Maestría «Un disparo, una kill» (del usuario); diamante «Entre ceja y ceja» (2 rivales o más con el mismo súper, 200 veces; antes 3, imposible con el tope nuevo; al principio 300 bajas: demasiado fácil, el usuario hacía 11 por partida). Código: `plumboPaz`, `plumboLejos`, `plumboShot`, `plumboGrace`. Modelo: plumbo_rig/anim.py + animar.py (30000 1024); efectos: plumbo_fx.py.
- Trío completo: maestría de trío «Se acabó el recreo» (TRIO_MASTERY 17), con foto, marco y fondo. Sin historia todavía.


## Cali (La Corte Silvestre, 1.ª de 3; OCULTA: solo desarrolladores)
- Hada de las flores, apoyo. Coste 3, vida 760, atk 48, alcance 3 en línea recta, recarga 1 s, súper con 4 semillas. Kit A elegido por el usuario (28-12). Modelo Drive 1wYPN203puzzFRQumrVTM4SAX7EC98q50; siempre flota.
- Súper «Segunda primavera»: brote de 4 s en el aliado con menos vida (%) que no haya renacido; si cae, renace con el 25 % (0,45 s sin recibir daño dentro del capullo). Cada aliado, una vez por ronda. ★2: si no se usa, cura un 15 %. ★3: renace con el 40 % y empuja 1 casilla a los de alrededor. Si ya han renacido todos, cura un 15 %.
- Código: `caliSeed`, `caliSpring`, `caliRenace` (gancho en `damage`), `caliTick`; estado `brT/brL/brBy/renT/renacido`. Efectos: cali_fx.py (semilla, brote, petalo). Modelo: cali_rig/anim.py (20000 1024) + despegar + normales suavizadas.
- Torneo (29-12): 53 % a ★2 y 49 % a ★3. Maestría «Nadie se queda en el suelo»; diamante «Aquí no se muere nadie» (1.000 renacidos; subida el 29-12). Sin maestría de trío ni historia hasta que estén las 3.

## Terrer (Los Elementales, 1.º de 3; OCULTO: solo desarrolladores)
- Elemental de tierra, cuerpo a cuerpo. Coste 4, vida 860, atk 60, alcance 1, recarga 1,1 s, súper con 4 puñetazos. Idea del usuario (29-12). Modelo Drive 1ZBZTqdWneilUyxJ9uTFKFhIlayMvcby3.
- Súper «Enredadera»: atrapa a rivales al azar de todo el campo (ni andan ni atacan, `stunKind 'vid'`): ★1 1 rival 2 s · ★2 2 rivales 2 s · ★3 4 rivales 1,5 s.
- Pasiva «Raíces profundas» (★1): +12,5 de daño por cada nivel de carta de ventaja (nivel 5 contra 1 = +50); ★3 el doble. A igual nivel, nada.
- Código: `terrerPunch`, `terrerVines`, `terrerPlus`. Efecto terrer_fx.py. Modelo: terrer_rig/anim.py (20000 1024) → despegar → gestos_suaves con `LIM=.022` → soldar_glb. Fondo de ficha: fondos/elementos.webp.
- Maestría «Echando raíces»; diamante «Nadie se mueve» (5.000 atrapados).

## Pyro (Los Elementales, 2.º de 3; OCULTO: solo desarrolladores)
- Elemental de fuego, destructor de poca vida. Coste 4, vida 500, alcance 2 (ortogonal), súper con 5 s de fuego. Idea del usuario (29-12).
- Básico «Lanzallamas» (`pyroBeam`, se llama cada paso desde updateUnit): engancha a un rival y pega cada 0,1 s; cada golpe hace 1 más (1, 2, 3…; ★2 y ★3 empiezan en 10). Si suelta >0,3 s o cambia de rival, vuelve a empezar. Las estrellas no suben su atk (1), solo el nivel de carta. Daño de tipo 'haz' (número sumado cada 0,5 s; el muro de Egis lo para).
- Súper «Dame tu calor» (`pyroSuper`): quita 12 % de vida máx. a cada aliado a 1 casilla (★3: 2), nunca los mata; llamarada en línea hacia el rival: 120 + 2 × vida robada (★3: 3 ×), y quema 3 s.
- Efectos pyro_fx.py (chorro, núcleo, bola). Modelo: pyro_rig/anim.py (22000 1024), `LIM=.022`. Maestría «Cada vez más caliente»; diamante «Todo arde» (1.000 rivales con el súper).
- Equilibrio (torneo realista, 160-186 partidas por estrella): ★1 54 %, ★2 53 %, ★3 44 %.

## Puff (Los Elementales, 3.º de 3: trío completo; OCULTO: solo desarrolladores)
- Elemental de aire. Coste 4, vida 880, ataque 60, alcance 3 en línea recta, 1 soplido por segundo, súper con 5. Torneo 52 / 50 / 58 % (30-12, ~350 partidas por estrella).
- Básico «Soplido» (`puffSoplo`): cada 3 (`PU_CADA`) el rival retrocede una casilla si está libre (jefes no). Súper «Devuelto al remitente» (`puffSuper`, gancho `puffDevuelve` en `damage()`): 3 s devolviendo a quien los lanza los golpes de rivales NO pegados; Puff se come el 25 % (`PU_COME`), también el de los aliados que tapa. ★2: aliados de las 8 casillas de alrededor. ★3: vuelven con el doble. Lo que cae sin autor cerca (áreas «big», meteoritos) no se devuelve.
- Modelo puff_rig/anim.py; efectos puff_fx.py (soplo, remolino). Maestría «Se lo ha llevado el viento»; diamante «Aquí no vive nadie» (1.000 disparos devueltos).

## Dionea (La Corte Silvestre, 2.ª de 3; OCULTA: solo desarrolladores)
- Cuida las plantas del bosque, sobre todo las carnívoras. Coste 5, vida 850, ataque 68, alcance 3 en línea recta, 1 rayo por segundo, súper con 5 rayos.
- Básico «Rayo de savia» (`dioneaRayo`). Súper «Hora de comer» (`dioneaSuper`/`dioneaPlanta`): planta debajo del rival con menos % de vida; 2 s dentro (aturdido, `digFin`), 4 mordiscos de 0,8 × ataque. ★2: si acaba con menos del 10 % se lo come (`DI_COME`; jefes no). ★3: menos del 15 % (el usuario quitó el 30-12 lo de volver a salir debajo de otro). Dentro (`tragado(v)`) solo le hace daño la planta, nadie le apunta ni lo mueve, y sus aliados sí pueden curarlo. Daño igual (al usuario le parece mucho, «déjalo igual de momento»).
- El usuario dijo (30-12): si en el torneo sale muy baja, subir el «se lo come» al 20 %. Tras quitar la segunda planta: 49 / 47 / 47 % (antes 58 / 52 / 65 %): normal, sin tocar.
- Modelo dionea_rig/anim.py; efectos dionea_fx.py (rayo, mandíbula, hojas). Maestría «No le deis de comer»; diamante «No queda ni el postre» (500 rivales comidos).

## Ankor (trío submarino nuevo, 1.º de 3; OCULTO: solo desarrolladores)
- Guerrero abisal. Coste 5 (usuario, 31-12; antes 4), vida 1000 (antes 850), ataque 80, alcance 2 en línea recta, 1 placaje por segundo, súper con 4. Torneo a coste 5: 58 / 54 / 49 % (220 partidas por estrella).
- Kit del usuario (30-12). Básico (`ankorPlaca`): placa con las garras y vuelve a su casilla (el viaje es solo dibujo, `u.pl`); siempre al más cercano, aunque se cruce a mitad (`ankorMejor`); con un aliado en medio no ataca (`ankorTapa`). Súper «Abriendo aguas» (`ankorSuper`): igual pero atraviesa aliados, 200. ★2 cura 150 al aliado que atraviesa. ★3 el súper aturde 1,5 s (no el básico: pega cada 1 s y dejaría al rival parado para siempre).
- Maestrías confirmadas por el usuario (31-12). Trío «Sin Orilla» (nombre del usuario). Puesto por Claude: súper «Abriendo aguas». Maestría «Tocar fondo», diamante «Paso, que voy» (atravesar a 500 aliados).

## Datura (La Corte Silvestre, 3.ª de 3; OCULTA: solo desarrolladores)
- Hada de las sombras, control. Coste 4, vida 700, ataque 50, alcance 3 en línea recta, 1 por segundo, súper con 8. Torneo 55 / 58 / 55 % (110 partidas por estrella).
- Kit elegido por el usuario (31-12). Básico «Mano de sombra» (`daturaMano`): 25 % más lento 1 s (`u.lent`). Súper «No me mires a mí» (`daturaSombras`): 2 sombras (`daSombra`, 150 de vida) que provocan 2 s a los rivales a 2 casillas (`v.provBy`, función `provoca`), a cada uno una sola vez por súper; jefes no. ★2 explotan (50, sube con las estrellas); ★3 son 3 y aturden 1 s. Pasiva «Manos largas» (`daturaAgarra`): una vez por ronda agarra 1,5 s.
- La idea aceptada era súper con 5, 3 s, 250 de vida y 100 de daño: ganaba el 83 / 92 / 92 %, por eso se bajó.
- Confirmadas por el usuario (31-12): maestría «Detrás de ti», diamante «Las manos quietas» (agarrar a 500 rivales).
- Modelo: Drive 1i1ZhTC9sr2za5hsN27NKYgycYbdcFSyV; `tools/blender/datura_{rig,anim,fx}.py` y `tools/aclarar_tex.py` (era muy oscura en el campo). Sus sombras son su propio modelo oscurecido (`oscuro` en models.js).

## Lumo (Sin Orilla, 2.º de 3; OCULTO: solo desarrolladores)
- Pez abisal que rescata a quien se hunde o se pierde de la ciudad submarina y lo trae de vuelta (historia del usuario). Coste 4, vida 800, ataque 45, alcance 3 en línea recta, 1 por segundo, súper con 4. Torneo 52 / 50 / 55 % (110 partidas por estrella; con 750 de vida y súper con 5: 51 / 46 / 46 %).
- Nombre y básico «Rayo de luz» del usuario (31-12): `lumoRayo`, 20 % más a deslumbrados. Súper «Destello» (`lumoDestello`): 80 a 2 casillas y deslumbra (`u.cegT`, `u.cegP`): cada básico puede fallar con «¡Fallido!» (50 / 60 / 70 %; 3 / 3 / 4 s). `cegFalla(u)` se llama al empezar `attack()` y en Clomny, Pyro, Intian y Rix, que no pasan por ahí: un personaje nuevo con básico propio fuera de `attack()` tiene que llamarla. Los súpers no fallan. No gasta el súper sin rivales a 2 casillas.
- Puestos por Claude, por confirmar: maestría «No vayas hacia la luz», diamante «Ni una a derechas» (hacer fallar 500 básicos). Sin habilidad de rescate: preguntado si quiere «Te tengo» o «Luz de guía».
- Modelo: Drive 1gfjf9kOBmMhevPdPQOXv9gi7bHP7VIpq; `tools/blender/lumo_{luz,rig,anim,fx}.py`. La bombilla brilla con un halo que sigue al hueso `luz` (`bombilla` en models.js).

## Torvo (Sin Orilla, 3.º de 3; OCULTO: solo desarrolladores)
- Tortuga con una fortaleza a cuestas que defiende la muralla de la ciudad submarina (historia del usuario); tanque. Nombre, súper, básico y pasiva elegidos por el usuario (01-01). Coste 4, vida 1200, ataque 45, alcance 1, 1 por segundo, súper con 4. Torneo 57 / 61 / 60 % (300 partidas por estrella).
- Básico «Cañonazo» (`torvoCanon`): un cañón y luego el otro. Súper «Nadie pasa» (`torvoSuper`): 3 s en el caparazón (`u.torT`), para la mitad del daño (`u.torA` lo suma) y provoca a 2 casillas (`provBy`; a los jefes no). ★2: cañonazos del 60 % cada 0,75 s a los 2 rivales más cercanos (con el 80 % ganaba el 68 %). ★3: al salir devuelve la mitad de lo parado a 1 casilla (`torvoSale`). Pasiva «Detrás de mí» (`torvoCubre`): −20 % de daño al aliado justo detrás, con un escudito a sus pies.
- Puestos por Claude, por confirmar: maestría «Vuelva usted mañana», diamante «Aquí no entra ni el agua» (parar 50.000 de daño en el caparazón).
- Modelo: Drive 1FD7JP_UBAaPHuBo3El4mcohtWRWflvop; `tools/blender/torvo_{rig,anim,fx}.py`. Dos bocas de cañón: `muzzle` y `muzzle2` en models.js.

## Amon-Ra (La Vieja Escuela, 1.º de 3; OCULTO: solo desarrolladores)
- Chacal egipcio con vendas. Trío de seres de épocas pasadas; nombre del trío puesto por Claude. Nombre, básico y pasiva del usuario y su hermano (01-01). Coste 4, vida 900, ataque 45, alcance 2, cada 0,9 s, súper con 5. Torneo 62 / 58 / 55 % (110 partidas por estrella; con 950/50 y 3 s ganaba el 73 % a ★3).
- Básico (`amonLatigo`): cada golpe frena SOLO el movimiento un 10 %, hasta 50 % (`u.venN`, `u.venT`). Súper «Cámara sellada» (`amonSuper`): encierra 2 / 2,25 / 2,5 s (`u.pirFin`, aturdido `pir`), guarda el daño (`u.pirA`) y reparte 50 / 60 / 75 % a 1 casilla; jefes, la mitad de tiempo.
- Pasiva «Eclipse» (`solSale`, `solTick`, `solManda`, `solDibuja`): `sim.sol` para la lucha 1,95 s (1,55 si no sale nada) sin avanzar `sim.t`; símbolo con RND: nada 30, Ojo de Horus 30 (escudo 10 %), Pluma de Shu 25 (`u.solV`, recarga ×1,3 durante 4 s), Disco de Ra 15 (deslumbra 3 s al 50 %, como Lumo). Dos Amon-Ra = dos soles. En la defensa no para la lucha.
- Puestos por Claude, por confirmar: trío «La Vieja Escuela», maestría «¿Quién ha apagado el sol?», diamante «Envuelto para regalo» (300 rivales con las vendas al máximo), probabilidades.
- Modelo: Drive 1okypr2P1P2NMLp_gIgH_S0kWyy5Qct8w; `tools/blender/amonra_{pintura,rig,anim,fx}.py`.
