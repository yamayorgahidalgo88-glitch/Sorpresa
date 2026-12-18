# GREVOS — «El monje y el demonio»
Corto de acción estilo anime para **TikTok** · formato **vertical 9:16** · Kairo contra Paira · unos 55 segundos · 11 planos

---

## 1. Idea en una frase
Paira, un demonio callejero con un bate de púas, irrumpe en un templo de montaña al atardecer para retar a Kairo, un monje de fuego que nunca abre los ojos. Paira le pone contra las cuerdas… hasta que Kairo los abre.

## 2. Estructura (55 s)
| Bloque | Planos | Tiempo | Qué siente el espectador |
|---|---|---|---|
| Calma | 1-2 | 0-10 s | Paz, misterio |
| Llegada del rival | 3-4 | 10-20 s | Tensión |
| Pelea | 5-8 | 20-40 s | Velocidad, golpes, Paira gana |
| Giro | 9-10 | 40-50 s | Escalofrío: Kairo abre los ojos |
| Final | 11 | 50-55 s | Choque final y logo |

---

## 3. Estilo de diseño (igual en TODOS los planos)
- **Tipo:** 3D estilizado de anime con sombreado tipo dibujo (cel-shading), como un anime de acción moderno. Personajes con las **proporciones del juego** (cabeza grande, cuerpo pequeño, estilo chibi). No hacerlos realistas.
- **Hora y luz:** atardecer. Sol bajo, naranja y dorado, a contraluz. Sombras largas y moradas.
- **Escenario:** patio de piedra de un templo antiguo en lo alto de una montaña, entre nubes. Columnas rojas, faroles de piedra, escaleras, un gong de bronce, hojas naranjas y pétalos que vuelan con el viento.
- **Paleta:** naranjas, dorados y rojos (Kairo y el sol) frente a morados y negros (Paira y las sombras).
- **Efectos de anime:** líneas de velocidad, polvo, chispas, destellos, fotogramas congelados en los impactos, estelas de color en los golpes (roja para Paira, dorada para Kairo).
- **Cámara:** dinámica, con planos bajos para dar poder, primeros planos de ojos y travellings rápidos en la acción.
- **Formato vertical (9:16):** encuadra de arriba abajo. Personajes en el centro y ocupando mucho, movimientos de cámara hacia arriba o hacia abajo mejor que de lado, y los choques en el centro de la pantalla.
- **Frase de estilo para pegar en cada instrucción:**
  `vertical 9:16 composition, stylized 3D anime, cel-shaded, chibi proportions, vibrant colors, dramatic sunset lighting, cinematic, dynamic camera, high detail`
- **Lo que NO queremos (campo «negative prompt» de Kling):**
  `realistic, photorealistic, human proportions, deformed hands, extra limbs, extra fingers, blurry, text, subtitles, watermark, logo, low quality, distorted face, horizontal framing`

---

## 4. Personajes

### KAIRO — el monje de fuego
- **Aspecto:** chico pequeño (chibi) con el pelo de punta naranja-rojo con las puntas amarillas, como llamas. Piel clara cubierta de **tatuajes tribales naranjas** (cara, pecho y brazos). Sin camiseta. Pantalón ancho **marrón muy oscuro** con faja marrón y bordes dorados. Pulseras de cuentas naranjas. Descalzo.
- **Postura:** **siempre levita sentado con las piernas cruzadas** (postura de meditación), con las manos juntas delante del pecho y **los ojos cerrados**.
- **Cuando se pone serio (súper):** abre los ojos, que **brillan amarillos**. Le rodea un aura dorada y el pelo arde de verdad.
- **Ataques:** lanza **discos sagrados dorados** que giran (ataque básico). Su súper es el **Puño del templo**: un puño gigante naranja de energía sale del suelo desde un círculo de símbolos dorados, envuelto en llamas y espirales doradas.
- **Personalidad:** tranquilo, silencioso, no se inmuta. Casi no se mueve: los que se mueven son sus discos.
- **Descripción para Kling:** `Kairo: small chibi monk boy levitating cross-legged in meditation pose, hands pressed together in front of his chest, eyes closed, spiky flame-like orange-red hair with yellow tips, light skin covered in orange tribal tattoos on face, chest and arms, shirtless, baggy very dark brown pants with brown sash and golden trim, orange bead bracelets, barefoot`
- **Imágenes:** `kairo_hoja_referencia.png`, `kairo_pose.png`, `kairo_ojos_abiertos.png`, `kairo_puno_del_templo.png`

### PAIRA — el demonio del bate
- **Aspecto:** demonio pequeño (chibi) de **piel roja**, con **dos cuernos grandes de color crema**, pelo de punta **morado oscuro**, orejas puntiagudas y **ojos amarillos brillantes** con mirada de chulo. Chaqueta universitaria **negra con el número «96»** en dorado y mangas con rayas naranjas y blancas, capucha naranja, camiseta blanca, vaqueros azul oscuro y **zapatillas naranjas, negras y blancas**. Guantes rojos.
- **Arma:** **bate de béisbol de madera con púas de metal** y empuñadura negra.
- **Ataques:** batazos rapidísimos, cada uno más rápido que el anterior. Su movimiento especial es la **deslizada**: se tira al suelo como en béisbol y cruza el campo en un instante, levantando chispas y derribando a quien se cruza.
- **Personalidad:** chulo, provocador, impaciente. Sonríe enseñando los colmillos y apoya el bate en el hombro.
- **Descripción para Kling:** `Paira: small chibi demon with red skin, two large cream-colored horns, spiky dark purple hair, pointy ears, glowing yellow eyes and a cocky grin, black varsity jacket with the number 96 in gold and orange-white striped sleeves, orange hood, white t-shirt, dark blue jeans, orange black and white sneakers, red gloves, holding a wooden baseball bat with metal spikes and black grip`
- **Imágenes:** `paira_hoja_referencia.png`, `paira_pose.png`

---

## 5. Cómo hacerlo en Kling (paso a paso)
0. **Formato:** en Kling elige siempre la proporción **9:16** (vertical), tanto en las imágenes como en los vídeos.
1. **Primero la imagen de cada plano.** En «Imagen» (generación de imágenes) sube la hoja de referencia del personaje y pega la **instrucción de imagen** del plano. Repite hasta que el personaje se parezca. Guarda la mejor.
2. **Después el vídeo.** En «Vídeo» → **Imagen a vídeo**, sube esa imagen como fotograma inicial y pega la **instrucción de vídeo** del plano. Duración: 5 s. Pon el «negative prompt» del apartado 3.
3. **Si el personaje cambia a mitad del clip**, usa también un **fotograma final** (si tu plan lo permite) o acorta el movimiento.
4. **Haz 2-3 intentos por plano** y quédate con el mejor. En gratis, haz primero los planos 1, 6 y 9 para ver si te convence el estilo.
5. **Monta en CapCut o DaVinci Resolve** (gratis): ordena los planos, recorta, añade la música, los sonidos y el logo del final.

---

## 6. Guion plano a plano

### PLANO 1 — El templo (0-5 s)
- **Qué se ve:** plano vertical de la montaña: arriba el cielo del atardecer, abajo el templo en la cima. La cámara baja despacio entre las nubes hacia el patio, donde Kairo, muy pequeño, flota meditando.
- **Sonido:** viento, campanillas lejanas, una nota grave de música.
- **Instrucción de imagen:** `Vertical 9:16 aerial shot of an ancient mountain temple on a peak above the clouds at sunset, red pillars, stone courtyard, stone lanterns, a bronze gong, orange leaves in the wind, a tiny figure levitating in meditation in the center of the courtyard, stylized 3D anime, cel-shaded, vibrant colors, dramatic sunset lighting, cinematic`
- **Instrucción de vídeo:** `Slow cinematic drone shot descending through the clouds toward the temple courtyard, leaves drifting in the wind, warm sunset light, calm atmosphere`

### PLANO 2 — Kairo medita (5-10 s)
- **Qué se ve:** plano medio de Kairo flotando a un palmo del suelo, ojos cerrados. Las hojas giran a su alrededor sin tocarle. Una hoja se para en el aire delante de su cara y se parte en dos.
- **Sonido:** respiración tranquila, hojas.
- **Instrucción de imagen:** `[descripción de Kairo], floating a few centimeters above a stone courtyard, orange leaves swirling around him, golden sunset backlight, serene expression, stylized 3D anime, cel-shaded, chibi proportions, dramatic lighting, cinematic`
- **Instrucción de vídeo:** `The monk floats calmly with eyes closed, leaves orbit slowly around him, one leaf stops in mid-air in front of his face and splits in two, gentle camera push-in, peaceful but powerful mood`

### PLANO 3 — Llega Paira (10-15 s)
- **Qué se ve:** plano bajo desde el suelo. Unas zapatillas naranjas aterrizan de golpe en la escalera del templo y levantan polvo. La cámara sube hasta Paira, que se apoya el bate de púas en el hombro y sonríe.
- **Sonido:** golpe seco al aterrizar, risa corta de Paira.
- **Instrucción de imagen:** `Low angle shot, [descripción de Paira], standing on the top of the stone temple stairs, spiked bat resting on his shoulder, cocky grin, dust cloud around his sneakers, sunset behind him, stylized 3D anime, cel-shaded, chibi proportions, dramatic lighting`
- **Instrucción de vídeo:** `The demon lands hard on the stairs raising a dust cloud, camera tilts up from his sneakers to his face, he rests the spiked bat on his shoulder and grins, his yellow eyes glow`

### PLANO 4 — Cara a cara (15-20 s)
- **Qué se ve:** pantalla partida en horizontal: **arriba** los ojos amarillos de Paira entrecerrándose; **abajo** los ojos cerrados de Kairo, que no se inmuta. Entre los dos cruza una ráfaga de viento con pétalos.
- **Sonido:** silencio, solo viento. Un tambor japonés (taiko) suena una vez.
- **Instrucción de imagen:** `Vertical 9:16 split composition, top half: extreme close-up of glowing yellow demon eyes narrowing, bottom half: extreme close-up of calm closed eyes of a monk with orange tribal tattoos, petals flying between them, stylized 3D anime, cel-shaded, dramatic sunset lighting`
- **Instrucción de vídeo:** `Tense anime standoff, wind blows petals across the frame, the demon's eyes narrow, the monk stays completely still, subtle camera shake`

### PLANO 5 — La deslizada (20-25 s)
- **Qué se ve:** Paira echa a correr y se tira en plancha deslizándose por las losas como un jugador de béisbol, a toda velocidad, levantando chispas y polvo. **Viene de frente hacia la cámara** (de arriba abajo de la pantalla), directo hacia Kairo. Cámara a ras de suelo.
- **Sonido:** arranque, roce y chispas, viento cortado.
- **Instrucción de imagen:** `Ground-level shot, [descripción de Paira] doing a baseball head-first slide across stone tiles at high speed, sparks and dust flying, speed lines, spiked bat in hand, stylized 3D anime, cel-shaded, chibi proportions, dynamic action`
- **Instrucción de vídeo:** `The demon sprints toward the camera and dives into a fast baseball slide across the stone courtyard, sparks and dust trailing behind him, low ground-level camera, anime speed lines, intense motion`

### PLANO 6 — Los discos sagrados (25-30 s)
- **Qué se ve:** sin abrir los ojos, Kairo separa las manos y aparecen tres discos dorados que giran. Los lanza. Paira se levanta de un salto y batea los discos uno tras otro, que rebotan con chispas doradas.
- **Sonido:** zumbido de los discos, «clang» metálico en cada batazo.
- **Instrucción de imagen:** `[descripción de Kairo] with eyes closed, three glowing golden spinning discs with sun symbols appearing around him, a red demon with a spiked bat leaping toward him in the background, stylized 3D anime, cel-shaded, chibi proportions, golden light, dynamic action`
- **Instrucción de vídeo:** `The monk, eyes still closed, launches three spinning golden discs, the demon jumps and bats them away one after another, golden sparks explode on each hit, fast anime action, dynamic camera`

### PLANO 7 — Combo imparable (30-35 s)
- **Qué se ve:** Paira encadena batazos cada vez más rápidos: al final solo se ven estelas rojas. Kairo se aparta flotando a un lado y a otro, sereno, pero las estelas se le acercan cada vez más.
- **Sonido:** batazos que se aceleran como una ametralladora, música que sube.
- **Instrucción de imagen:** `[descripción de Paira] swinging his spiked bat in a furious combo, multiple red motion trails, a levitating monk dodging with eyes closed, speed lines, stylized 3D anime, cel-shaded, chibi proportions, intense action, sunset`
- **Instrucción de vídeo:** `The demon unleashes a combo of bat swings that get faster and faster until they become red blurs, the levitating monk dodges left and right calmly, the swings get closer each time, rapid camera movement`

### PLANO 8 — El golpe (35-40 s)
- **Qué se ve:** un batazo acierta. Fotograma congelado en el impacto (estilo anime, fondo en blanco y rojo). Kairo sale despedido **hacia arriba y hacia atrás**, choca contra una columna roja que se agrieta y cae entre polvo. Paira se apoya el bate en el hombro, satisfecho.
- **Sonido:** impacto enorme, eco, silencio.
- **Instrucción de imagen:** `Anime impact frame, a spiked bat hitting a small levitating monk, shockwave, red and white high contrast background, debris flying, stylized 3D anime, cel-shaded, chibi proportions`
- **Instrucción de vídeo:** `Freeze-frame impact then the monk is knocked back and crashes into a red pillar that cracks, dust cloud, the demon rests his bat on his shoulder with a smug grin, slow motion`

### PLANO 9 — Kairo abre los ojos (40-45 s)
- **Qué se ve:** entre el polvo, silencio total. Primerísimo primer plano de la cara de Kairo. Abre los ojos: **brillan amarillos**. Los tatuajes se iluminan de dorado, el pelo arde como fuego de verdad y un aura dorada estalla a su alrededor y disipa el polvo.
- **Sonido:** silencio… y un golpe de gong. La música explota.
- **Imagen de partida:** usa `kairo_ojos_abiertos.png` como referencia.
- **Instrucción de imagen:** `Extreme close-up of [descripción de Kairo] opening his eyes which glow bright yellow, his orange tattoos glowing gold, his hair burning like real fire, a golden aura bursting around him, dust being blown away, stylized 3D anime, cel-shaded, chibi proportions, epic lighting`
- **Instrucción de vídeo:** `In total silence the monk slowly opens his eyes, they glow bright yellow, his tattoos light up in gold, his hair ignites like fire and a golden aura explodes outward blowing away the dust, dramatic anime power-up`

### PLANO 10 — Puño del templo (45-50 s)
- **Qué se ve:** bajo los pies de Paira se dibuja un círculo de símbolos dorados. Paira mira abajo, asustado. Del suelo sale un **puño gigante naranja de energía** rodeado de llamas y espirales doradas que lo lanza **hacia arriba, fuera de la pantalla** (aprovecha lo alto del vertical).
- **Sonido:** temblor, rugido de energía, impacto.
- **Imagen de partida:** usa `kairo_puno_del_templo.png` como referencia del puño.
- **Instrucción de imagen:** `A glowing golden circle of ancient symbols appears on the stone floor under a surprised red demon, a giant orange energy fist bursting up from the ground wrapped in flames and golden spirals, stylized 3D anime, cel-shaded, chibi proportions, epic action, sunset`
- **Instrucción de vídeo:** `Golden runes light up under the demon's feet, he looks down in shock, a giant orange energy fist erupts from the ground wrapped in flames and golden spirals and launches him into the air, camera shake, epic anime moment`

### PLANO 11 — Choque final y logo (50-55 s)
- **Qué se ve:** Paira se recupera en el aire, sonríe (le ha gustado el reto) y **cae desde arriba de la pantalla** hacia Kairo, que está abajo, con el bate en alto. Kairo lanza un disco dorado hacia arriba. Bate contra disco en el centro de la imagen, con el sol detrás: **destello blanco**. Pantalla en blanco → logo de **GREVOS**.
- **Sonido:** grito de los dos, choque, silencio y el sonido del logo.
- **Instrucción de imagen:** `Epic final clash in front of the setting sun, a red demon diving down with a spiked bat and a levitating monk with glowing yellow eyes throwing a golden disc, the bat and the disc collide in the center, huge white flash, stylized 3D anime, cel-shaded, chibi proportions, cinematic`
- **Instrucción de vídeo:** `The demon dives from the sky swinging his bat, the monk throws a golden disc, they collide in the center in front of the sun, a huge white flash fills the screen, slow motion`
- **En el montaje:** después del destello, 2 s de pantalla blanca con el logo de GREVOS en el centro y el texto «¿Quién ganará? Comenta 👇» encima, para que la gente comente.

---

## 7. Música y sonido
- **Música:** épica de acción con tambores japoneses (taiko) y guitarra eléctrica. Empieza tranquila (planos 1-4), sube en la pelea (5-8), **se corta en seco** en el plano 9 y explota con el gong.
- **Dónde buscarla gratis:** biblioteca de audio de YouTube o Pixabay Music (busca «epic anime battle», «taiko action»).
- **Efectos de sonido gratis:** Pixabay Sound Effects o Freesound (busca «sword whoosh», «metal clang», «impact», «gong», «dust whoosh»).

## 8. Para TikTok
- **Gancho en los primeros 2 segundos:** TikTok decide en ese tiempo si la gente sigue mirando. En el montaje, **abre con 1 segundo del plano 9** (Kairo abriendo los ojos y el aura dorada) y un corte en seco al plano 1. Así se engancha desde el principio y luego se entiende la historia.
- **Zonas seguras:** no pongas nada importante (caras, choques, textos) en el **20 % de abajo** (ahí va la descripción) ni en la **franja derecha** (botones de me gusta, comentarios…). Lo importante, en el centro.
- **Texto en pantalla:** frases cortas y grandes, arriba o en el centro: «Un demonio reta a un monje…» al principio y «¿Quién ganará?» al final.
- **Duración:** 55 s está bien. Si ves que la gente se va pronto, haz una versión de 30 s con los planos 3, 5, 6, 8, 9, 10 y 11.
- **Sonido:** usa la música desde la biblioteca de TikTok al subirlo (o una sin derechos), para no tener problemas de copyright.
- **Texto de la publicación:** algo como «El monje que nunca abre los ojos… 👀🔥 #anime #animeedit #gaming #indiegame #GREVOS».

## 9. Consejos
- **Que el personaje no cambie:** usa siempre la hoja de referencia y pega siempre la misma descripción del personaje.
- **Si una mano o el bate salen raros,** acorta el movimiento o elige otro intento: con planos más cortos y más simples falla menos.
- **El plano 9 es el más importante:** dedícale más intentos.
- **Formato:** todo en **9:16** (vertical, 1080×1920 al exportar).
- **Plan gratis:** sale con marca de agua y no permite uso comercial. Úsalo para probar; para publicarlo, mejor un mes de pago.
