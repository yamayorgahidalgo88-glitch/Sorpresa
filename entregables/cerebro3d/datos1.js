// Fichas de estudio. Formato: #grupo|nombre|color  ·  @id|nombre|subtítulo  ·  D dónde · F función · C conexiones · L lesión · T truco
export default String.raw`
#frontal|Lóbulo frontal|#e0705f
@ctx29|Giro precentral|Corteza motora primaria · área 4 de Brodmann
D: Justo por delante del surco central, desde la cisura longitudinal hasta casi la cisura lateral. Es una corteza sin capa IV visible (agranular) y con células piramidales gigantes de Betz en la capa V.
F: Ejecuta el movimiento voluntario del lado contrario del cuerpo. Está ordenada como un mapa, el homúnculo motor: el pie arriba y hacia la cara medial, la mano en la convexidad y la cara y la lengua abajo. Manos y boca ocupan mucho más espacio porque exigen más precisión.
C: Recibe de la corteza premotora, la somatosensorial y el tálamo (ventral lateral, que trae el cerebelo). Envía el haz corticoespinal y el corticonuclear.
L: Debilidad del lado contrario: flácida al principio y después espástica, con reflejos exaltados y signo de Babinski (síndrome de motoneurona superior). Si falla la parte alta medial (arteria cerebral anterior), afecta a la pierna; si falla la lateral (cerebral media), a cara y brazo.
T: PREcentral = PREpara y ejecuta (motor). POSTcentral = lo que llega (sensitivo).
@ctx16|Giro frontal superior|Áreas 6, 8, 9 y 10 · incluye el área motora suplementaria
D: Franja superior del lóbulo frontal; dobla por el borde y sigue por la cara medial hasta el surco del cíngulo.
F: Su parte posterior medial es el área motora suplementaria: inicia movimientos por decisión propia, ordena secuencias aprendidas y coordina las dos manos. La parte anterior participa en la memoria de trabajo, la introspección y el control de la conducta.
C: Ganglios basales a través del tálamo, corteza motora, cíngulo y, por el tracto frontal oblicuo, el giro frontal inferior.
L: Síndrome del área motora suplementaria: falta de iniciativa para moverse y hablar (mutismo) que suele recuperarse en semanas.
@ctx15|Giro frontal medio|Áreas 9, 46, 8 y 6 · corteza prefrontal dorsolateral
D: Franja central de la cara lateral del lóbulo frontal, entre los surcos frontales superior e inferior.
F: Núcleo de las funciones ejecutivas: mantener información en mente (memoria de trabajo), planificar, cambiar de estrategia y razonar. Cerca de su unión con el surco precentral está el campo ocular frontal (área 8), que lanza la mirada voluntaria hacia el lado contrario.
C: Corteza parietal posterior (fascículo longitudinal superior), núcleo mediodorsal del tálamo y cabeza del caudado.
L: Síndrome disejecutivo: desorganización, perseveración, mala planificación. Si se destruye el campo ocular frontal, los ojos se desvían hacia el lado de la lesión; en una crisis epiléptica se desvían hacia el contrario.
T: En un ictus hemisférico el paciente «mira a su lesión».
@ctx12|Giro frontal inferior, parte opercular|Área 44 · área de Broca (parte posterior)
D: Zona posterior del giro frontal inferior, entre la rama ascendente de la cisura lateral y el surco precentral.
F: En el hemisferio dominante (el izquierdo en casi todas las personas) convierte las palabras en planes articulatorios y ayuda a construir la gramática. En el derecho contribuye a la entonación y a frenar respuestas.
C: Giro temporal superior y parietal inferior por el fascículo arqueado; corteza premotora ventral, ínsula y área motora suplementaria.
L: Afasia de Broca: habla lenta, con esfuerzo y frases telegráficas, con comprensión relativamente conservada. Hoy se sabe que una afasia de Broca duradera requiere una lesión mayor que incluya ínsula y sustancia blanca; una lesión limitada al área suele dar un déficit pasajero.
T: Broca = Boca. Wernicke = «What?» (no entiende).
@ctx14|Giro frontal inferior, parte triangular|Área 45 · área de Broca (parte anterior)
D: Cuña triangular entre las ramas horizontal y ascendente de la cisura lateral.
F: En el hemisferio dominante selecciona y recupera palabras según su significado y resuelve ambigüedades. Trabaja junto a la parte opercular.
C: Lóbulo temporal por el fascículo arqueado, el uncinado y el fronto-occipital inferior.
L: Forma parte de las lesiones que causan afasia no fluente y dificultad para encontrar palabras.
@ctx13|Giro frontal inferior, parte orbital|Área 47
D: Extremo anterior e inferior del giro frontal inferior, debajo de la rama horizontal de la cisura lateral.
F: Control semántico (elegir el significado correcto) y valoración emocional del lenguaje y de la voz.
C: Polo temporal por el fascículo uncinado; corteza orbitofrontal.
L: Contribuye a fallos en la comprensión fina y en la inhibición de respuestas.
@ctx4|Giro y surcos subcentrales|Opérculo central · área 43
D: Pliegue que une los giros pre y postcentral bajo el extremo inferior del surco central, sobre la ínsula.
F: Representa la faringe, la laringe y la boca: deglución, sensibilidad oral y parte de la experiencia del gusto.
C: Ínsula, tálamo ventral posteromedial y corteza sensitivomotora de la cara.
L: Si es bilateral, síndrome opercular (Foix-Chavany-Marie): no se puede mover cara, lengua ni faringe a voluntad, pero sí al reír o bostezar.
@ctx3|Lobulillo paracentral|Áreas 4, 3-1-2 y 5, cara medial
D: Continuación de los giros pre y postcentral por la cara medial del hemisferio, rodeando el final del surco central.
F: Mueve y siente la pierna y el pie contrarios, y participa en el control voluntario de la micción y la defecación.
C: Haz corticoespinal hacia la médula lumbosacra; tálamo ventral posterolateral.
L: Infarto de la arteria cerebral anterior: debilidad y pérdida de sensibilidad en la pierna contraria, a veces con incontinencia.
T: Pierna = medial = arteria cerebral Anterior (piensa en «Andar»).
@ctx1|Giro y surco frontomarginales|Área 10
D: Borde anterior e inferior del polo frontal, donde la cara lateral pasa a la orbitaria.
F: Parte de la corteza prefrontal anterior: mantener un objetivo mientras se atiende a otro (multitarea) y evaluar las propias decisiones.
C: Otras áreas prefrontales y el núcleo mediodorsal del tálamo.
L: Dificultad para organizar tareas abiertas y cumplir intenciones («se me olvidó hacerlo»).
@ctx5|Giros y surcos frontopolares transversos|Área 10 · polo frontal
D: Extremo más anterior del cerebro.
F: Nivel más alto de la jerarquía prefrontal: planes a largo plazo, metacognición (pensar sobre el propio pensamiento) y memoria prospectiva.
C: Prácticamente solo con otras áreas de asociación, no con áreas sensitivas ni motoras primarias.
L: Zona expuesta en los traumatismos craneales: provoca falta de planificación con inteligencia medida normal.
@ctx24|Giros orbitarios|Áreas 11, 12 y 47 · corteza orbitofrontal
D: Cara inferior del lóbulo frontal, sobre el techo de las órbitas.
F: Calcula cuánto vale cada cosa (recompensa o castigo) y actualiza ese valor cuando cambian las circunstancias. También combina olor, sabor y textura en el «sabor» consciente. Es clave para la conducta social.
C: Amígdala y polo temporal (fascículo uncinado), ínsula, accumbens, hipotálamo y corteza olfatoria.
L: Desinhibición, impulsividad, bromas inapropiadas y malas decisiones con memoria e inteligencia intactas. Es el caso clásico de Phineas Gage (1848), que dañó sobre todo la zona frontal ventromedial.
@ctx31|Giro recto|Área 11 medial y 14
D: Tira estrecha y recta de la cara orbitaria, entre la línea media y el surco olfatorio.
F: Parte de la corteza prefrontal ventromedial: valor personal y emocional de las cosas, regulación del miedo.
C: Amígdala, hipotálamo, estriado ventral e hipocampo.
L: Cambios de personalidad y de juicio; los meningiomas del surco olfatorio la comprimen y además quitan el olfato.
@ctx32|Giro subcalloso|Área 25 · corteza subgenual
D: Pequeña zona bajo la rodilla y el pico del cuerpo calloso.
F: Regula el ánimo y las respuestas viscerales a las emociones.
C: Amígdala, hipotálamo, accumbens, sustancia gris periacueductal y núcleos del rafe.
L: Está hiperactiva en la depresión y es una de las dianas estudiadas para la estimulación cerebral profunda en depresión resistente.
@ctx46|Surco central|Cisura de Rolando
D: Surco profundo y oblicuo que baja desde el borde superior del hemisferio hacia la cisura lateral.
F: Frontera entre el lóbulo frontal (motor, delante) y el parietal (sensitivo, detrás). En sus paredes se esconden buena parte de las áreas 4 y 3.
L: Referencia imprescindible en neurocirugía: tiene una curva en forma de omega que señala la zona de la mano.
@ctx70|Surco precentral, parte superior|
D: Delante del giro precentral, en su mitad alta.
F: Aloja el campo ocular frontal y la corteza premotora dorsal: mirada voluntaria y preparación del gesto de alcanzar.
L: Al estimularlo, los ojos se mueven hacia el lado contrario.
@ctx69|Surco precentral, parte inferior|
D: Delante del giro precentral, en su mitad baja.
F: Contiene corteza premotora ventral: agarre de objetos, articulación del habla y neuronas que responden al ver la acción de otros.
@ctx55|Surco frontal superior|
D: Separa los giros frontales superior y medio.
F: Sus paredes intervienen en la memoria de trabajo espacial; su extremo posterior queda junto al campo ocular frontal.
@ctx54|Surco frontal medio|
D: Recorre la parte anterior del giro frontal medio; es muy variable entre personas.
F: Corteza prefrontal dorsolateral y polar: razonamiento abstracto.
@ctx53|Surco frontal inferior|
D: Separa los giros frontales medio e inferior.
F: Control cognitivo: aplicar reglas, resistir distracciones y mantener información verbal.
@ctx65|Surcos orbitarios en H|
D: Surcos con forma de H de la cara orbitaria; dividen esa zona en cuatro giros orbitarios.
F: Su corteza codifica el valor de la comida, el dinero o el trato social.
@ctx63|Surco orbitario lateral|
D: Límite entre los giros orbitarios y el giro frontal inferior.
F: Zona de transición entre control semántico y valoración de castigos.
@ctx64|Surco orbitario medial (olfatorio)|
D: Surco recto de la cara orbitaria, paralelo a la línea media.
F: Aloja el bulbo y el tracto olfatorios y separa el giro recto de los giros orbitarios.
L: Un surco poco profundo se asocia a falta congénita de olfato (síndrome de Kallmann).
@ctx71|Surco suborbitario|Surco rostral
D: Cara medial, bajo la parte anterior del cíngulo.
F: Corteza prefrontal ventromedial, parte de la red por defecto: pensar en uno mismo.
@ctx39|Cisura lateral, rama anterior horizontal|
D: Prolongación corta hacia delante de la cisura de Silvio.
F: Separa las partes orbital y triangular del giro frontal inferior: una guía para localizar el área 47.
@ctx40|Cisura lateral, rama anterior ascendente|
D: Prolongación corta hacia arriba de la cisura de Silvio.
F: Separa las partes triangular y opercular: marca la frontera entre las áreas 45 y 44 de Broca.

#parietal|Lóbulo parietal|#e9b44c
@ctx28|Giro postcentral|Corteza somatosensorial primaria · áreas 3, 1 y 2
D: Inmediatamente detrás del surco central.
F: Recibe el tacto, la presión, la vibración, la posición, la temperatura y parte del dolor del lado contrario del cuerpo. También forma un homúnculo: labios y dedos enormes, espalda diminuta. El área 3a recibe la posición de los músculos, la 3b el tacto, la 1 la textura y la 2 el tamaño y la forma.
C: Tálamo ventral posterolateral (cuerpo) y posteromedial (cara); envía a parietal superior, ínsula, opérculo y corteza motora.
L: Pérdida de la sensibilidad fina contraria: no se localiza el toque, no se distinguen dos puntos ni se reconocen objetos con la mano (astereognosia).
@ctx27|Giro parietal superior|Lobulillo parietal superior · áreas 5 y 7
D: Por encima del surco intraparietal, detrás del surco postcentral.
F: Une vista y posición corporal para saber dónde están las cosas respecto a ti y guiar la mano hacia ellas. Es la estación principal de la vía visual dorsal («dónde y cómo»).
C: Occipital, postcentral, premotora dorsal y pulvinar.
L: Ataxia óptica: se ve el objeto pero la mano falla al alcanzarlo. Con daño parieto-occipital bilateral, síndrome de Balint (además no se percibe más de un objeto a la vez ni se dirige bien la mirada).
@ctx25|Giro angular|Área 39
D: Parte posterior del lobulillo parietal inferior; rodea el final del surco temporal superior.
F: Cruce de información visual, auditiva y táctil. Participa en lectura, significado, cálculo, recuerdo de episodios y red por defecto.
C: Temporal medio e inferior, precúneo, prefrontal y corteza parahipocampal.
L: En el hemisferio dominante, síndrome de Gerstmann: no poder escribir (agrafia), calcular (acalculia), reconocer los dedos ni distinguir derecha e izquierda.
T: Gerstmann = «ACAD»: Agrafia, aCalculia, Agnosia digital, Desorientación derecha-izquierda.
@ctx26|Giro supramarginal|Área 40
D: Parte anterior del lobulillo parietal inferior; abraza el final de la cisura lateral.
F: En el izquierdo, mantiene los sonidos del habla en memoria (bucle fonológico) y guarda cómo se usan las herramientas. En el derecho, dirige la atención al espacio y ayuda a distinguir lo propio de lo ajeno al empatizar.
C: Arqueado y longitudinal superior con el frontal; temporal superior.
L: Izquierdo: afasia de conducción (falla la repetición) y apraxia (no saber ejecutar un gesto sin estar paralizado). Derecho: heminegligencia, se ignora la mitad izquierda del mundo.
@ctx30|Precúneo|Área 7 medial y 31
D: Cara medial, entre la rama marginal del cíngulo y el surco parieto-occipital.
F: Imaginación visual, recuerdo de episodios, orientación y sentido del yo. Es uno de los centros de la red por defecto, con un consumo de energía altísimo en reposo.
C: Cíngulo posterior, angular, prefrontal medial e hipocampo (a través de retroesplenial).
L: De los primeros lugares con depósito de amiloide y bajo metabolismo en el alzhéimer.
@ctx57|Surco intraparietal y parietal transverso|
D: Surco horizontal que separa los lobulillos parietales superior e inferior.
F: Orienta la atención y la mirada en el espacio, prepara la mano para agarrar y representa cantidades: es la base del «sentido numérico».
L: Discalculia, errores al agarrar y al atender.
@ctx68|Surco postcentral|
D: Detrás del giro postcentral, paralelo al central.
F: Separa la corteza somatosensorial primaria de la de asociación; su fondo combina tacto y vista cerca del cuerpo.
@ctx56|Surco intermedio primario (de Jensen)|
D: Pequeño surco vertical del lobulillo parietal inferior.
F: Frontera entre los giros supramarginal (40) y angular (39).
@ctx72|Surco subparietal|
D: Cara medial, bajo el precúneo.
F: Separa el precúneo del cíngulo posterior; zona central de la red por defecto.
@ctx47|Surco del cíngulo, rama marginal|
D: Final ascendente del surco del cíngulo.
F: Referencia clave en resonancia: justo delante de su extremo está el lobulillo paracentral y el surco central.

#temporal|Lóbulo temporal|#5fae8b
@ctx33|Giro temporal transverso anterior|Giro de Heschl · áreas 41 y 42 · corteza auditiva primaria
D: Escondido dentro de la cisura lateral, sobre la cara superior del lóbulo temporal.
F: Primera estación cortical del sonido. Está ordenado por tonos (tonotopía): los graves hacia delante y fuera, los agudos hacia atrás y dentro.
C: Cuerpo geniculado medial por la radiación auditiva; envía a las áreas auditivas vecinas.
L: Como cada oído llega a los dos hemisferios, una lesión de un solo lado apenas reduce la audición. Si es bilateral, sordera cortical.
@ctx34|Giro temporal superior, cara lateral|Área 22 · incluye el área de Wernicke
D: Borde inferior de la cisura lateral.
F: Análisis de sonidos complejos, sobre todo habla. En el hemisferio dominante su parte posterior es clave para reconocer las palabras; en el derecho, la melodía y la emoción de la voz.
C: Corteza auditiva primaria, parietal inferior, área de Broca (arqueado) y temporal medio (significado).
L: Afasia de Wernicke: habla fluida pero sin sentido, con palabras inventadas, mala comprensión y poca conciencia del problema. «Área de Wernicke» no tiene límites acordados: la comprensión depende de una red temporal y parietal amplia.
@ctx35|Plano polar|Parte anterior de la cara superior temporal
D: Delante del giro de Heschl, dentro de la cisura lateral.
F: Procesa sonidos cada vez más complejos: voces, melodías y frases.
C: Heschl, polo temporal y corteza orbitofrontal.
@ctx36|Plano temporal|Área 42 y 22 posterior
D: Detrás del giro de Heschl, dentro de la cisura lateral.
F: Conecta los sonidos del habla con los movimientos para producirlos y ayuda a localizar sonidos. Suele ser mayor en el lado izquierdo.
C: Arqueado hacia premotora y Broca.
L: Su daño contribuye a la afasia de conducción y a la de Wernicke.
@ctx38|Giro temporal medio|Área 21
D: Entre los surcos temporales superior e inferior.
F: Almacén y acceso al significado de las palabras; su parte posterior se relaciona con herramientas y acciones, y linda con la zona que percibe el movimiento.
C: Temporal superior, angular y prefrontal inferior.
L: Afasia sensitiva transcortical: no se comprende, pero sí se repite.
@ctx37|Giro temporal inferior|Área 20
D: Borde inferior de la cara lateral temporal.
F: Final de la vía visual ventral («qué»): reconocer objetos completos, sin importar ángulo ni tamaño.
C: Occipital, hipocampo, amígdala y polo temporal.
L: Agnosia visual: se ve, pero no se reconoce.
@ctx21|Giro fusiforme|Áreas 37 y 20 · giro occipitotemporal lateral
D: Cara inferior, entre el giro temporal inferior y el parahipocampal/lingual.
F: Experto en categorías visuales: su zona derecha reconoce caras; la izquierda, palabras escritas (área de la forma visual de la palabra). Cerca se procesa el color.
C: Corteza occipital, amígdala y surco temporal superior.
L: Prosopagnosia (no reconocer caras), alexia sin agrafia (junto con el esplenio) y pérdida de la visión en color.
@ctx23|Giro parahipocampal|Áreas 28, 34, 35 y 36 · incluye la corteza entorrinal
D: Cara medial del temporal, rodeando al hipocampo; su extremo anterior forma parte del uncus.
F: Puerta del hipocampo. La corteza entorrinal le entrega casi toda la información y tiene «células de rejilla», un sistema de coordenadas espaciales. La parte posterior reconoce lugares y escenas.
C: Hacia el hipocampo por la vía perforante; recibe de todas las cortezas de asociación.
L: Aquí empieza la patología tau del alzhéimer: primeros olvidos y desorientación.
@ctx44|Polo temporal|Área 38
D: Punta anterior del lóbulo temporal.
F: Une percepción, emoción y conocimiento de personas: saber quién es alguien y qué sientes por él.
C: Amígdala y orbitofrontal por el fascículo uncinado.
L: Demencia semántica: se pierden los conceptos. La encefalitis por herpes tiene predilección por esta zona. El daño bilateral amplio (con amígdalas) causa el síndrome de Klüver-Bucy.
@ctx41|Cisura lateral, rama posterior|Cisura de Silvio
D: El gran pliegue que separa el temporal del frontal y el parietal. En su fondo está la ínsula.
F: Por ella corre la arteria cerebral media. Alrededor se organiza casi toda la red del lenguaje («perisilviana»).
L: En la tomografía de una hemorragia subaracnoidea por aneurisma aparece blanca.
@ctx74|Surco temporal superior|
D: Paralelo a la cisura lateral, entre los giros temporales superior y medio.
F: Percepción social: voces, mirada, gestos e intenciones de los demás. También integra lo que se ve con lo que se oye (leer los labios).
L: Muestra diferencias de actividad en el autismo.
@ctx73|Surco temporal inferior|
D: Entre los giros temporales medio e inferior.
F: Reconocimiento de objetos; su extremo posterior queda junto al área visual del movimiento (MT/V5).
@ctx75|Surco temporal transverso|
D: Dentro de la cisura lateral, detrás del giro de Heschl.
F: Límite posterior de la corteza auditiva primaria y comienzo del plano temporal.
@ctx61|Surco occipitotemporal lateral|
D: Cara inferior, entre el giro temporal inferior y el fusiforme.
F: Su parte izquierda contiene la zona que responde a las palabras escritas.
@ctx51|Surco colateral transverso anterior|
D: Parte anterior del surco colateral.
F: Separa la corteza entorrinal y perirrinal del fusiforme: familiaridad de los objetos.

#occipital|Lóbulo occipital|#6f8fdc
@ctx45|Surco calcarino|Corteza visual primaria · V1 · área 17
D: Cara medial del occipital, del polo al surco parieto-occipital. La mayor parte de V1 está escondida en sus paredes.
F: Primera estación cortical de la visión: bordes, orientación, contraste y profundidad. Cada lado ve la mitad contraria del campo. El labio superior ve la mitad inferior y el inferior la superior. La mácula ocupa un espacio enorme, en el polo.
C: Cuerpo geniculado lateral por la radiación óptica; envía a V2 y de ahí a las vías dorsal («dónde») y ventral («qué»).
L: Hemianopsia homónima contraria, a menudo respetando la mácula. Si es bilateral, ceguera cortical con pupilas normales; algunos niegan estar ciegos (síndrome de Anton).
T: La imagen está al revés: arriba se ve abajo, izquierda se ve derecha.
@ctx11|Cúneo|Áreas 17, 18 y 19
D: Cuña de la cara medial entre los surcos calcarino y parieto-occipital.
F: Visión del cuadrante inferior contrario y comienzo de la vía dorsal.
C: V1, parietal superior y precúneo.
L: Cuadrantanopsia inferior contraria.
@ctx22|Giro lingual|Áreas 17, 18 y 19 · giro occipitotemporal medial
D: Bajo el surco calcarino; se continúa delante con el parahipocampal.
F: Visión del cuadrante superior contrario; color, letras y reconocimiento de lugares.
C: V1, fusiforme y parahipocampal.
L: Cuadrantanopsia superior, acromatopsia (ver en gris) y perderse en lugares conocidos.
@ctx20|Giro occipital superior|Áreas 18 y 19
D: Parte alta de la cara lateral occipital.
F: Áreas visuales de la vía dorsal: posición y movimiento.
C: Parietal superior e intraparietal.
@ctx19|Giro occipital medio|Áreas 18 y 19
D: Centro de la cara lateral occipital.
F: Forma de los objetos (complejo occipital lateral) y, hacia delante, percepción del movimiento.
C: Temporal inferior y parietal.
L: El daño bilateral de la zona V5/MT produce acinetopsia: el mundo se ve como fotos sueltas.
@ctx2|Giro y surco occipitales inferiores|Áreas 18 y 19
D: Parte baja de la cara lateral occipital.
F: Inicio de la vía ventral; contiene el área occipital de las caras, que analiza sus partes.
C: Fusiforme y temporal inferior.
@ctx43|Polo occipital|Área 17 (visión central)
D: Extremo posterior del cerebro.
F: Recibe la mácula, la parte de la retina con la que lees y miras con detalle.
C: Cuerpo geniculado lateral.
L: Escotoma central. Suele salvarse en infartos de la cerebral posterior porque también puede recibir sangre de la cerebral media.
@ctx66|Surco parieto-occipital|
D: Cara medial, entre el precúneo y el cúneo.
F: Frontera entre los lóbulos parietal y occipital. Su corteza participa en alcanzar objetos en la periferia de la visión.
@ctx58|Surco occipital medio y surco lunatus|
D: Cara lateral occipital.
F: Áreas visuales intermedias. El lunatus es grande en los simios y pequeño e inconstante en humanos.
@ctx59|Surco occipital superior y transverso|
D: Continuación posterior del surco intraparietal.
F: Contiene el área occipital de los lugares y mapas del espacio visual.
@ctx60|Surco occipital anterior|
D: Límite aproximado entre occipital y temporal en la cara lateral.
F: Muy próximo al área MT/V5, que analiza el movimiento.
@ctx62|Surco occipitotemporal medial y lingual|Surco colateral
D: Cara inferior, entre el fusiforme y los giros lingual y parahipocampal.
F: Su parte media responde a escenas y lugares.
@ctx52|Surco colateral transverso posterior|
D: Parte posterior del surco colateral, en el occipital.
F: Áreas visuales ventrales; cerca se sitúa V4, implicada en el color.

#limbico|Cíngulo y corteza límbica|#c77dba
@ctx6|Cíngulo anterior|Áreas 24, 32 y 33
D: Rodea la rodilla del cuerpo calloso.
F: Emoción y motivación: da importancia a lo que ocurre, regula el cuerpo (pulso, tensión) y el componente desagradable del dolor.
C: Amígdala, ínsula anterior, accumbens, hipotálamo y núcleo mediodorsal.
L: Apatía e indiferencia; con daño bilateral, mutismo acinético (despierto pero sin iniciativa alguna).
@ctx7|Cíngulo medio anterior|Áreas 24 y 32 dorsales
D: Sobre la parte delantera del cuerpo del cuerpo calloso.
F: Detecta errores y conflictos, sopesa el esfuerzo y mantiene la tarea. Con la ínsula anterior forma la red de saliencia.
C: Prefrontal dorsolateral, motora suplementaria e ínsula.
L: Cingulotomía: cirugía muy selectiva para dolor o trastorno obsesivo resistentes.
@ctx8|Cíngulo medio posterior|Áreas 23 y 24 posteriores
D: Parte central del giro del cíngulo.
F: Orienta el cuerpo ante estímulos y contiene áreas motoras del cíngulo.
C: Corteza motora y médula espinal, parietal.
@ctx9|Cíngulo posterior dorsal|Áreas 23 y 31
D: Parte posterior alta del giro del cíngulo.
F: Nodo principal de la red por defecto: recuerdos propios, divagación, paso de la atención interna a la externa.
C: Precúneo, angular, prefrontal medial y tálamo anterior.
L: Su metabolismo cae muy pronto en el alzhéimer.
@ctx10|Cíngulo posterior ventral|Istmo del cíngulo y corteza retroesplenial · áreas 29 y 30
D: Detrás y debajo del esplenio, uniendo el cíngulo con el parahipocampal.
F: Traduce entre la vista que tienes delante y el mapa mental del lugar: orientación.
C: Hipocampo, tálamo anterior y precúneo.
L: Desorientación topográfica y problemas de memoria.
@ctx67|Surco pericalloso|
D: Entre el cuerpo calloso y el giro del cíngulo.
F: Por él discurre la arteria pericallosa.

#insula|Ínsula|#d98a4e
@ctx18|Giros cortos de la ínsula|Ínsula anterior
D: En el fondo de la cisura lateral, delante del surco central de la ínsula.
F: Convierte las señales del cuerpo en sentimientos: latido, hambre, asco, ansiedad. Contiene la corteza gustativa primaria (con el opérculo) y forma la red de saliencia con el cíngulo.
C: Amígdala, cíngulo anterior, orbitofrontal y tálamo ventral medial posterior.
L: Pérdida del gusto o del asco y, en el lado izquierdo, posible apraxia del habla. Hay fumadores que perdieron el deseo de fumar tras lesionarla.
@ctx17|Giro largo y surco central de la ínsula|Ínsula posterior
D: Parte posterior de la ínsula.
F: Recibe dolor, temperatura y estado de las vísceras: es el mapa primario del interior del cuerpo.
C: Tálamo posterior y corteza somatosensorial secundaria.
L: Puede abolir o distorsionar el dolor y la temperatura del lado contrario. Su daño se relaciona con arritmias tras un ictus.
@ctx48|Surco circular de la ínsula, parte anterior|
D: Límite delantero de la ínsula.
F: Separa la ínsula de la corteza orbitofrontal.
@ctx50|Surco circular de la ínsula, parte superior|
D: Límite superior de la ínsula.
F: Separa la ínsula de los opérculos frontal y parietal, donde se sitúan el gusto y la corteza somatosensorial secundaria.
@ctx49|Surco circular de la ínsula, parte inferior|
D: Límite inferior de la ínsula.
F: Separa la ínsula del lóbulo temporal; debajo pasan el fascículo uncinado y el fronto-occipital inferior.

#hipocampo|Hipocampo y amígdala|#f2a65a
@ca1|Hipocampo: CA1|Asta de Ammón
D: Zona grande y arqueada en el suelo del asta temporal del ventrículo lateral.
F: Salida principal del circuito del hipocampo. Compara lo esperado con lo que ocurre y contiene «células de lugar», que se activan en un punto concreto del espacio.
C: Recibe de CA3 (colaterales de Schaffer) y de la corteza entorrinal; envía al subículo.
L: Es muy sensible a la falta de oxígeno. El daño bilateral del hipocampo causa amnesia anterógrada: no se forman recuerdos nuevos de hechos, aunque sí habilidades (paciente H. M.).
@ca23|Hipocampo: CA2 y CA3|Asta de Ammón
D: Entre el giro dentado y CA1.
F: CA3 tiene neuronas muy conectadas entre sí: recupera un recuerdo entero a partir de un fragmento. CA2 interviene en la memoria social.
C: Recibe las fibras musgosas del giro dentado; envía a CA1.
L: Zona implicada en las crisis epilépticas del lóbulo temporal.
@dentado|Giro dentado|
D: Cinta dentada encajada en la concavidad del asta de Ammón.
F: Separa recuerdos parecidos para que no se confundan. Es uno de los pocos lugares donde se ha descrito nacimiento de neuronas en adultos, aunque en humanos aún se discute cuánto.
C: Entrada desde la corteza entorrinal por la vía perforante; salida a CA3.
@subic|Subículo|
D: Entre CA1 y la corteza entorrinal.
F: Gran puerta de salida del hipocampo; también ayuda a frenar la respuesta de estrés.
C: Fórnix hacia los cuerpos mamilares y el septum; corteza entorrinal, accumbens y amígdala.
@presub|Presubículo|
D: Junto al subículo, hacia el giro parahipocampal.
F: Contiene células de dirección de la cabeza, una brújula interna.
C: Tálamo anterior y corteza entorrinal.
@uncus|Uncus (hipocampo anterior)|
D: Gancho medial en la punta del hipocampo, junto a la amígdala.
F: Parte del hipocampo ligada a emoción y estrés.
L: Hernia uncal: si sube la presión, el uncus se cuela por la tienda del cerebelo y comprime el nervio oculomotor (pupila dilatada del mismo lado). Las crisis que nacen aquí empiezan con olores desagradables.
@amgb|Amígdala: complejo basolateral|
D: Porción mayor de la amígdala, delante del hipocampo.
F: Entrada sensorial. Aprende qué estímulos son peligrosos o valiosos y refuerza los recuerdos emocionales.
C: Recibe de tálamo y corteza sensorial; envía a los núcleos centrales, accumbens, orbitofrontal e hipocampo.
L: Sin amígdalas se reconoce mal el miedo en las caras y casi no se siente ante amenazas externas (enfermedad de Urbach-Wiethe).
@amgn|Amígdala: núcleos central y medial|
D: Parte dorsal y medial de la amígdala.
F: Salida de la alarma: acelera el corazón, libera cortisol, paraliza o sobresalta.
C: Hipotálamo y tronco por la estría terminal y la vía amigdalofugal ventral.
L: Hiperactividad en ansiedad y estrés postraumático.
@amgc|Amígdala: núcleos corticales|
D: Superficie medial de la amígdala, junto al uncus.
F: Recibe directamente el olfato: olores con carga emocional y social.
C: Bulbo olfatorio, corteza piriforme e hipotálamo.
@best|Núcleo del lecho de la estría terminal|Posición esquemática
D: Junto a la comisura anterior, por debajo del caudado.
F: «Amígdala extendida»: mantiene la ansiedad sostenida ante amenazas inciertas.
C: Amígdala (estría terminal), hipotálamo, área tegmental ventral.
@septn|Núcleos septales|Posición esquemática
D: Bajo la parte anterior del septum pellucidum.
F: Marcan el ritmo theta del hipocampo con acetilcolina y GABA; participan en placer y calma.
C: Hipocampo por el fórnix, hipotálamo y habénula.
@basal|Prosencéfalo basal colinérgico|Núcleo basal de Meynert
D: Bajo el globo pálido y la comisura anterior.
F: Principal fuente de acetilcolina de la corteza: atención, vigilia y aprendizaje.
C: Toda la corteza, hipocampo y amígdala.
L: Degenera en el alzhéimer: por eso se usan fármacos que frenan la degradación de acetilcolina (donepezilo, rivastigmina).

#ganglios|Ganglios basales|#4fb0c6
@caudc|Caudado: cabeza|Núcleo estriado
D: Abombada en la pared del asta frontal del ventrículo lateral.
F: Selecciona estrategias y objetivos: la parte cognitiva de los ganglios basales.
C: Corteza prefrontal; proyecta al globo pálido y a la sustancia negra reticulada.
L: Enfermedad de Huntington: se atrofia y el ventrículo se ensancha; aparecen corea y cambios de conducta.
@caudb|Caudado: cuerpo|Núcleo estriado
D: Recorre el suelo del ventrículo lateral sobre el tálamo.
F: Aprendizaje por ensayo y error; valora opciones visuales y espaciales.
C: Cortezas frontal y parietal.
@caudt|Caudado: cola|Núcleo estriado
D: Parte fina que sigue la curva del ventrículo hacia el temporal. Aquí solo se ve su porción segmentada en el atlas.
F: Hábitos visuales: reacciones automáticas a objetos con valor conocido.
C: Corteza temporal inferior.
@putamen|Putamen|Núcleo estriado
D: Parte externa del núcleo lentiforme, junto a la cápsula externa.
F: Parte motora del estriado: automatiza y escala movimientos aprendidos.
C: Cortezas motora y somatosensorial; dopamina de la sustancia negra; salida al globo pálido.
L: En el párkinson es donde antes y más falta la dopamina. También es el lugar típico de la hemorragia por hipertensión.
@gpe|Globo pálido externo|GPe
D: Entre el putamen y el globo pálido interno.
F: Estación de la vía indirecta: modula al núcleo subtalámico.
C: Recibe GABA del estriado; envía GABA al subtalámico y al pálido interno.
@gpi|Globo pálido interno|GPi
D: Vértice interno del núcleo lentiforme, junto a la cápsula interna.
F: Freno de salida: inhibe sin parar al tálamo. Cuando el estriado lo silencia, el movimiento se libera.
C: Tálamo ventral anterior y ventral lateral, y núcleo pedunculopontino.
L: Diana de estimulación profunda en distonía y párkinson. Se daña en la intoxicación por monóxido de carbono.
@stn|Núcleo subtalámico|
D: Lente pequeña bajo el tálamo, sobre la sustancia negra.
F: Único núcleo excitador (glutamato) del circuito: pisa el freno activando al pálido interno. Da tiempo para decidir.
C: Corteza (vía hiperdirecta), GPe y GPi.
L: Hemibalismo: sacudidas violentas del lado contrario. Es la diana más usada de estimulación profunda en párkinson.
@sn|Sustancia negra|Porciones compacta y reticulada
D: Banda oscura del mesencéfalo, detrás del pedúnculo cerebral. Su color viene de la neuromelanina.
F: La porción compacta fabrica dopamina para el estriado (vía nigroestriada) y facilita el movimiento. La reticulada es una salida inhibidora, como el GPi, y controla los ojos.
C: Estriado, tálamo y colículo superior.
L: Enfermedad de Parkinson: cuando aparecen los síntomas (lentitud, rigidez, temblor de reposo) ya se ha perdido una parte grande de estas neuronas.
@accumbens|Núcleo accumbens|Estriado ventral
D: Donde se unen la cabeza del caudado y el putamen, por delante.
F: Motivación y refuerzo: convierte el «quiero» en acción. La dopamina aquí señala sobre todo que algo es mejor de lo esperado.
C: Área tegmental ventral, amígdala, hipocampo y prefrontal; salida al pálido ventral.
L: Implicado en adicciones y en la falta de placer de la depresión.
@claustro|Claustro|
D: Lámina finísima entre el putamen y la ínsula.
F: Su función sigue en debate. Está conectado con casi toda la corteza; se ha propuesto que regula la excitabilidad cortical, la atención o el sueño. La idea de que «crea» la conciencia es solo una hipótesis.
C: Casi todas las áreas corticales, en ambos sentidos.
L: Las lesiones aisladas son rarísimas; se han descrito crisis y alteraciones de la percepción.
`;
