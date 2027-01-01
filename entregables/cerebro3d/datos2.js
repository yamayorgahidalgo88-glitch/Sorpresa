// Fichas de estudio (2): diencéfalo, tronco, cerebelo, ventrículos, tractos, nervios y vasos. Mismo formato que datos1.js
export default String.raw`
#talamo|Tálamo y epitálamo|#8ccf7e
@tant|Núcleos anteriores|Tálamo límbico · límites aproximados
D: Punta delantera y superior del tálamo.
F: Memoria de episodios y orientación; estación del circuito de Papez.
C: Recibe del cuerpo mamilar (tracto mamilotalámico) y del hipocampo (fórnix); envía al cíngulo.
L: Amnesia. Su estimulación profunda se usa en epilepsia resistente.
@tva|Núcleo ventral anterior (VA)|Límites aproximados
D: Parte anterior del grupo ventral.
F: Inicio y planificación del movimiento.
C: Recibe sobre todo de los ganglios basales (GPi y sustancia negra reticulada); envía a premotora y motora suplementaria.
T: VA va con ganglios bAsales; VL, con cerebeLo (sobre todo).
@tvl|Núcleo ventral lateral (VL)|Límites aproximados
D: Detrás del ventral anterior.
F: Coordina y ajusta el movimiento.
C: Recibe del núcleo dentado contrario del cerebelo (y del GPi en su parte anterior); envía a la corteza motora primaria.
L: Su parte posterior (núcleo Vim) es la diana para tratar el temblor esencial.
@tvpl|Núcleo ventral posterolateral (VPL)|Límites aproximados
D: Parte posterior y lateral del grupo ventral.
F: Relevo de la sensibilidad del cuerpo: tacto, posición, dolor y temperatura.
C: Recibe el lemnisco medial y el tracto espinotalámico; envía al giro postcentral.
L: Pérdida de toda la sensibilidad del lado contrario. Meses después puede aparecer dolor talámico (Dejerine-Roussy).
T: VPL = Limbs (extremidades). VPM = Mouth (boca y cara).
@tvpm|Núcleo ventral posteromedial (VPM)|Límites aproximados
D: Medial al VPL.
F: Relevo de la sensibilidad de la cara y, en su parte más medial, del gusto.
C: Recibe del trigémino y del núcleo solitario; envía a la zona facial del giro postcentral y a la ínsula.
L: Pérdida de sensibilidad de la cara contraria.
@tld|Núcleo lateral dorsal (LD)|Límites aproximados
D: Parte superior, detrás de los núcleos anteriores.
F: Orientación espacial; se considera parte del tálamo límbico.
C: Hipocampo, cíngulo posterior y corteza retroesplenial.
@tlp|Núcleo lateral posterior (LP)|Límites aproximados
D: Entre el lateral dorsal y el pulvinar.
F: Integra visión y cuerpo para guiar la acción.
C: Corteza parietal superior e inferior.
@tmd|Núcleo mediodorsal (MD)|Límites aproximados
D: Gran núcleo medial, junto al tercer ventrículo.
F: Socio de la corteza prefrontal: memoria de trabajo, decisiones y emoción.
C: Corteza prefrontal, amígdala, corteza olfatoria y pálido ventral.
L: Apatía, confusión y problemas de memoria. Se daña en el síndrome de Wernicke-Korsakoff (falta de vitamina B1).
@tcm|Núcleo centromediano|Intralaminar · límites aproximados
D: Dentro de la lámina medular interna.
F: Alerta y atención para actuar; informa al estriado de lo inesperado.
C: Formación reticular y GPi; envía al putamen y a la corteza motora.
@tpf|Núcleo parafascicular|Intralaminar · límites aproximados
D: Medial al centromediano.
F: Junto al anterior, activa amplias zonas de corteza y estriado: nivel de conciencia y dolor.
C: Tronco encefálico, caudado y corteza.
L: Un daño bilateral de los intralaminares reduce el nivel de conciencia.
@tpul|Pulvinar|Límites aproximados
D: El núcleo más grande; forma el extremo posterior del tálamo.
F: Atención visual: sincroniza las áreas corticales que deben trabajar juntas y resalta lo relevante.
C: Cortezas occipital, parietal y temporal; colículo superior.
L: Heminegligencia o dificultad para filtrar distracciones.
@tret|Núcleo reticular del tálamo|Límites aproximados
D: Lámina fina que envuelve la cara lateral del tálamo.
F: Portero del tálamo. Sus neuronas GABA no envían nada a la corteza: frenan a los demás núcleos. Genera los husos del sueño.
C: Recibe copias del tráfico entre tálamo y corteza.
L: Su desajuste participa en las crisis de ausencia.
@tlm|Núcleos de la línea media|Límites aproximados
D: Junto al tercer ventrículo.
F: Vigilia, estrés y comunicación entre prefrontal e hipocampo.
C: Hipotálamo, tronco, hipocampo y prefrontal medial.
@cgl|Cuerpo geniculado lateral|Metatálamo
D: Bajo el pulvinar, al final del tracto óptico.
F: Relevo de la visión. Tiene seis capas: 1, 4 y 6 reciben del ojo contrario; 2, 3 y 5 del ojo del mismo lado. Las magnocelulares (1 y 2) llevan movimiento; las parvocelulares (3 a 6), detalle y color.
C: Tracto óptico; envía a V1 por la radiación óptica.
L: Hemianopsia homónima contraria.
T: Lateral = Luz. Medial = Música.
@cgm|Cuerpo geniculado medial|Metatálamo
D: Medial al geniculado lateral.
F: Relevo de la audición.
C: Colículo inferior (por su brazo); envía al giro de Heschl.
@zi|Zona incerta|Subtálamo · posición esquemática
D: Entre el tálamo y el núcleo subtalámico.
F: Región inhibidora que filtra sensaciones y modula movimiento, atención y conducta. Aún poco conocida.
C: Corteza, tálamo, colículo superior y tronco.
@habenula|Habénula|Epitálamo
D: Pequeño relieve junto a la glándula pineal.
F: Señal de «peor de lo esperado»: la habénula lateral se activa con la decepción y frena la dopamina.
C: Recibe por la estría medular; envía al núcleo tegmental rostromedial, área tegmental ventral y rafe.
L: Parece hiperactiva en la depresión; se investiga como diana de tratamiento.
@pineal|Glándula pineal|Epitálamo
D: En la línea media, sobre los colículos superiores.
F: Fabrica melatonina cuando hay oscuridad y marca la noche al resto del cuerpo.
C: Retina → supraquiasmático → médula torácica → ganglio cervical superior → pineal.
L: Sus tumores comprimen el mesencéfalo dorsal (síndrome de Parinaud: no se puede mirar hacia arriba) y el acueducto (hidrocefalia).
@smed|Estría medular del tálamo|Epitálamo
D: Cinta de fibras sobre el borde superior medial del tálamo.
F: Lleva información del septum, el hipotálamo y el pálido a la habénula.

#hipotalamo|Hipotálamo e hipófisis|#ef6f9c
@hipot|Hipotálamo (conjunto)|
D: Paredes y suelo del tercer ventrículo, bajo el tálamo. Pesa unos 4 gramos.
F: Mantiene estable el cuerpo: temperatura, hambre, sed, sueño, sexo, estrés y hormonas. Manda por dos vías: nerviosa (sistema autónomo) y hormonal (hipófisis).
C: Amígdala, hipocampo, tronco, retina e hipófisis.
L: Según la zona: obesidad o anorexia, diabetes insípida, fiebre o hipotermia, somnolencia.
T: Anterior = enfriA y pArasimpático. Posterior = calienta y simpático.
@hpre|Área preóptica|Posición esquemática
D: Delante del todo, sobre el quiasma.
F: Termostato: provoca sudor y vasodilatación al calentarse. Contiene neuronas de GnRH (hormonas sexuales) y el núcleo preóptico ventrolateral, que induce el sueño.
L: Hipertermia e insomnio.
@hscn|Núcleo supraquiasmático|Posición esquemática
D: Justo encima del quiasma óptico.
F: Reloj maestro del cuerpo: ritmo de unas 24 horas que la luz pone en hora cada día.
C: Retina directa (tracto retinohipotalámico, células con melanopsina); controla la pineal.
L: Pérdida del ritmo de sueño y vigilia.
@hson|Núcleo supraóptico|Posición esquemática
D: Sobre el comienzo del tracto óptico.
F: Produce sobre todo vasopresina (hormona antidiurética): retiene agua en el riñón.
C: Axones hasta la neurohipófisis.
L: Diabetes insípida central: orina muy abundante y mucha sed.
@hpvn|Núcleo paraventricular|Posición esquemática
D: Junto a la pared alta del tercer ventrículo.
F: Produce oxitocina, vasopresina, CRH (que inicia el eje del estrés) y TRH (tiroides). También manda sobre el sistema autónomo.
C: Neurohipófisis, eminencia media, tronco y médula.
@hant|Núcleo anterior|Posición esquemática
D: Detrás del área preóptica.
F: Pérdida de calor y actividad parasimpática.
L: Hipertermia.
T: A/C: el núcleo Anterior es el aire acondicionado (Cooling).
@harc|Núcleo arqueado (infundibular)|Posición esquemática
D: Base del tercer ventrículo, junto al tallo de la hipófisis.
F: Lee las hormonas del hambre: leptina e insulina (sacian) y grelina (abre el apetito). Libera dopamina que frena la prolactina y GHRH que estimula la del crecimiento.
C: Paraventricular, lateral y eminencia media.
L: Fallos en la vía de leptina o melanocortina causan obesidad grave.
@hvm|Núcleo ventromedial|Posición esquemática
D: Centro del hipotálamo tuberal.
F: Saciedad y gasto de energía; también defensa y conducta sexual.
L: Su lesión produce hambre voraz y obesidad. Los modelos actuales reparten la saciedad entre varios núcleos, no en un solo «centro».
T: Ventromedial dañado: creces hacia el Vientre. Lateral dañado: adelgazas.
@hdm|Núcleo dorsomedial|Posición esquemática
D: Encima del ventromedial.
F: Une el reloj interno con la comida, el sueño y la temperatura; respuesta al estrés.
@hlat|Área hipotalámica lateral|Posición esquemática
D: Parte externa del hipotálamo.
F: Impulsa a comer y a estar despierto. Aquí están las neuronas de orexina (hipocretina).
C: Sistemas de alerta del tronco, accumbens, área tegmental ventral.
L: Pérdida de apetito. La falta de orexina causa narcolepsia con cataplejía.
@hpost|Núcleo posterior|Posición esquemática
D: Parte posterior y alta.
F: Conserva y produce calor (tiritona), activación simpática y alerta.
L: Incapacidad para regular la temperatura y somnolencia.
@htm|Núcleo tuberomamilar|Posición esquemática
D: Junto a los cuerpos mamilares.
F: Única fuente de histamina del cerebro: mantiene despierto.
L: Por eso los antihistamínicos antiguos, que entran en el cerebro, dan sueño.
@mamilar|Cuerpos mamilares|
D: Dos bolitas en la base, detrás del tallo de la hipófisis.
F: Memoria: reciben el fórnix y lo reenvían al tálamo anterior.
C: Hipocampo (fórnix) → mamilar → tálamo anterior (tracto mamilotalámico).
L: Síndrome de Korsakoff: amnesia con relleno de huecos inventados, por falta de tiamina (alcoholismo).
@tuber|Túber cinéreo y eminencia media|
D: Suelo del hipotálamo, entre el quiasma y los cuerpos mamilares.
F: Aquí las hormonas del hipotálamo pasan a la sangre que va a la hipófisis anterior. No tiene barrera hematoencefálica.
@infund|Tallo hipofisario (infundíbulo)|
D: Une el hipotálamo con la hipófisis.
F: Lleva los vasos porta hacia la hipófisis anterior y los axones hacia la posterior.
L: Si se corta, bajan las hormonas hipofisarias salvo la prolactina, que sube al perder el freno de la dopamina.
@adenoh|Adenohipófisis (lóbulo anterior)|
D: Parte delantera de la hipófisis, en la silla turca.
F: Fabrica ACTH, TSH, GH, prolactina, FSH y LH, a las órdenes del hipotálamo.
L: Adenomas: exceso hormonal (acromegalia, Cushing, prolactinoma) o pérdida de visión lateral al comprimir el quiasma.
T: FLAT PiG: FSH, LH, ACTH, TSH, Prolactina, GH.
@neuroh|Neurohipófisis (lóbulo posterior)|
D: Parte trasera de la hipófisis.
F: No fabrica: almacena y libera vasopresina y oxitocina hechas en el hipotálamo.
L: Diabetes insípida (falta de vasopresina) o SIADH (exceso).

#mesencefalo|Mesencéfalo|#b08cff
@mesen|Mesencéfalo (conjunto)|
D: Parte superior y más corta del tronco, entre el diencéfalo y la protuberancia. De detrás a delante: techo, tegmento y pedúnculos.
F: Reflejos visuales y auditivos, movimientos oculares, dopamina, alerta y paso de las grandes vías.
L: Síndrome de Weber: parálisis del III del mismo lado y debilidad del cuerpo contrario. Síndrome de Benedikt: III del mismo lado más temblor o movimientos contrarios (núcleo rojo).
@pedun|Pedúnculos cerebrales|Base del pedúnculo
D: Dos columnas en la cara anterior del mesencéfalo.
F: Autopista descendente: en el centro, fibras corticoespinales y corticonucleares; a los lados, corticopontinas.
L: Debilidad de todo el lado contrario.
@csup|Colículo superior|Techo del mesencéfalo
D: Par superior de relieves posteriores.
F: Mapa del espacio que dirige ojos y cabeza hacia lo que aparece, antes de que seas consciente.
C: Retina, corteza visual, campo ocular frontal; pulvinar y tronco.
L: Compresión dorsal: síndrome de Parinaud.
T: SUPerior SUPervisa (ve); INFerior INForma del sonido (oye).
@cinf|Colículo inferior|Techo del mesencéfalo
D: Par inferior de relieves posteriores.
F: Estación obligada de la audición; compara ambos oídos para localizar el sonido.
C: Lemnisco lateral; envía al geniculado medial.
@rojo|Núcleo rojo|
D: Centro del tegmento mesencefálico; rojizo por su hierro y vasos.
F: Enlace entre cerebelo y movimiento. En humanos predomina la parte que dialoga con la oliva inferior para aprender y corregir.
C: Recibe del dentado y del interpuesto; envía a la oliva y a la médula (rubroespinal).
L: Temblor y ataxia del lado contrario (Benedikt, Claude).
@atv|Área tegmental ventral|ATV
D: Medial a la sustancia negra.
F: Dopamina de la motivación: aprende de la diferencia entre lo esperado y lo obtenido (error de predicción).
C: Accumbens (vía mesolímbica) y prefrontal (mesocortical).
L: Las drogas adictivas aumentan la dopamina de esta vía.
@sgpa|Sustancia gris periacueductal|
D: Rodea el acueducto cerebral.
F: Analgesia propia del cuerpo y conductas de defensa: luchar, huir o quedarse quieto.
C: Hipotálamo y amígdala; baja al rafe magno y de ahí a la médula para frenar el dolor.
L: Aquí actúan en parte los opioides.
@ppn|Núcleo pedunculopontino|
D: Entre mesencéfalo y protuberancia.
F: Acetilcolina para la vigilia y el sueño REM; inicio de la marcha y postura.
C: Ganglios basales, tálamo y médula.
L: Se relaciona con los bloqueos de la marcha del párkinson.
@rafed|Núcleo dorsal del rafe|
D: Línea media, bajo el acueducto.
F: Principal fuente de serotonina del prosencéfalo: ánimo, paciencia, sueño y apetito.
C: Corteza, ganglios basales, amígdala.
L: Los antidepresivos ISRS aumentan la serotonina disponible en sus dianas.
@rafem|Núcleo mediano del rafe|
D: Línea media, más abajo que el dorsal.
F: Serotonina para hipocampo y septum: regula memoria y ansiedad.
@k3|Núcleo del oculomotor (III)|Posición esquemática
D: Línea media, a la altura del colículo superior.
F: Mueve casi todo el ojo (rectos superior, medial e inferior y oblicuo inferior) y eleva el párpado.
L: Ojo hacia abajo y afuera con párpado caído.
@kew|Núcleo de Edinger-Westphal|Posición esquemática
D: Junto al núcleo del III.
F: Parasimpático: contrae la pupila y enfoca de cerca.
C: Recibe del pretectum de ambos lados: por eso al iluminar un ojo se cierran las dos pupilas.
L: Pupila dilatada que no responde a la luz.
@k4|Núcleo del troclear (IV)|Posición esquemática
D: A la altura del colículo inferior.
F: Mueve el oblicuo superior del ojo contrario.

#puente|Protuberancia|#f08a8a
@puente|Protuberancia (conjunto)|Puente de Varolio
D: Abultamiento central del tronco, delante del cerebelo.
F: Delante, puente entre corteza y cerebelo; detrás (tegmento), nervios V a VIII, alerta, sueño REM y respiración.
L: Síndrome de enclaustramiento por infarto de la basilar: conciencia intacta pero solo se mueven los ojos en vertical. Síndrome de Millard-Gubler: VI y VII del mismo lado y debilidad contraria.
@npont|Núcleos pontinos|Posición esquemática
D: Dispersos en la parte anterior.
F: Transmiten los planes de la corteza al hemisferio contrario del cerebelo.
C: Corteza → núcleos pontinos → pedúnculo cerebeloso medio.
@locus|Locus coeruleus|Posición esquemática
D: Suelo del cuarto ventrículo, parte alta.
F: Noradrenalina para todo el cerebro: alerta, sorpresa, concentración.
C: Casi todo el sistema nervioso central.
L: De las primeras zonas dañadas en alzhéimer y párkinson.
@parab|Núcleos parabraquiales|Posición esquemática
D: Alrededor del pedúnculo cerebeloso superior.
F: Relevo de dolor, gusto, respiración y estado visceral; interviene en despertar.
C: Núcleo solitario y médula; hacia amígdala, hipotálamo y tálamo.
@k5m|Núcleo motor del trigémino (V)|Posición esquemática
D: Protuberancia media.
F: Músculos de la masticación.
L: La mandíbula se desvía hacia el lado de la lesión.
@k5p|Núcleo principal del trigémino (V)|Posición esquemática
D: Protuberancia media, lateral al motor.
F: Tacto fino de la cara.
C: Hacia el tálamo VPM.
@k5me|Núcleo mesencefálico del trigémino (V)|Posición esquemática
D: Columna fina desde la protuberancia hasta el mesencéfalo.
F: Posición de la mandíbula. Es un caso único: neuronas sensitivas primarias dentro del sistema nervioso central.
@k6|Núcleo del abducens (VI)|Posición esquemática
D: Bajo el suelo del cuarto ventrículo.
F: Mueve el ojo hacia fuera y, mediante el fascículo longitudinal medial, coordina el otro ojo para mirar al mismo lado.
L: No se puede mirar hacia ese lado con ninguno de los dos ojos.
@k7|Núcleo motor del facial (VII)|Posición esquemática
D: Protuberancia baja.
F: Expresión de la cara. La parte de la frente recibe órdenes de los dos hemisferios; la inferior, solo del contrario.
L: Lesión central (corteza): solo cae la parte baja de la cara contraria. Lesión periférica (parálisis de Bell): toda la mitad de la cara, frente incluida.
@ksal|Núcleos salivatorios|Posición esquemática
D: Unión de protuberancia y bulbo.
F: Superior (VII): lágrimas y glándulas submandibular y sublingual. Inferior (IX): parótida.
@osup|Complejo olivar superior|Posición esquemática
D: Protuberancia baja.
F: Primer lugar donde se cruzan los dos oídos: compara tiempo e intensidad para localizar sonidos.
C: Núcleos cocleares; envía por el lemnisco lateral al colículo inferior.
@kves|Núcleos vestibulares (VIII)|Posición esquemática
D: Suelo lateral del cuarto ventrículo. Son cuatro: superior, lateral, medial e inferior.
F: Equilibrio y reflejo que mantiene fija la mirada al mover la cabeza.
C: Oído interno, cerebelo, núcleos oculares y médula.
L: Vértigo, nistagmo y caída hacia un lado.
@kcoc|Núcleos cocleares (VIII)|Posición esquemática
D: Unión bulboprotuberancial, muy laterales.
F: Primera estación del sonido.
L: Única lesión central que deja sordo un solo oído: a partir de aquí la vía es bilateral.

#bulbo|Bulbo raquídeo|#d8b28a
@bulbo|Bulbo raquídeo (conjunto)|Médula oblongada
D: Parte inferior del tronco, continúa con la médula espinal.
F: Funciones vitales: respiración, corazón, tensión, vómito, tos y deglución. En sus pirámides se cruza la mayor parte de la vía motora.
L: Síndrome lateral (Wallenberg, por PICA o vertebral): vértigo, disfagia, ronquera, Horner, ataxia y pérdida de dolor en la cara del mismo lado y el cuerpo contrario. Síndrome medial: lengua del mismo lado, fuerza y posición del lado contrario.
@oliva|Núcleo olivar inferior|Posición esquemática
D: Relieve ovalado a cada lado de las pirámides.
F: Señal de error para el cerebelo: origen de las fibras trepadoras con las que se aprende a corregir.
C: Recibe de núcleo rojo y médula; envía al cerebelo contrario por el pedúnculo inferior.
@ngra|Núcleo grácil|Posición esquemática
D: Parte posterior y medial del bulbo bajo.
F: Tacto fino, vibración y posición de la mitad inferior del cuerpo (por debajo de D6 aproximadamente).
C: Sus axones cruzan y forman el lemnisco medial.
T: Grácil, como las piernas de una bailarina.
@ncun|Núcleo cuneiforme (cuneado)|Posición esquemática
D: Lateral al grácil.
F: Tacto fino, vibración y posición de brazos y tronco superior.
C: Cruza y se une al lemnisco medial.
@k5e|Núcleo espinal del trigémino (V)|Posición esquemática
D: Columna larga desde la protuberancia hasta la médula cervical alta.
F: Dolor y temperatura de la cara.
L: En Wallenberg, pérdida de dolor en la cara del mismo lado.
@ksol|Núcleo del tracto solitario|Posición esquemática
D: Parte dorsal del bulbo.
F: Recibe el gusto (VII, IX y X) y las señales de vísceras, tensión arterial y oxígeno.
C: Parabraquial, hipotálamo, tálamo VPM e ínsula.
T: Solitario = Sensaciones (gusto y vísceras).
@kamb|Núcleo ambiguo|Posición esquemática
D: Profundo, en la parte lateral del bulbo.
F: Músculos de paladar, faringe y laringe (IX y X) y freno parasimpático del corazón.
L: Ronquera, disfagia y pérdida del reflejo nauseoso. Muy característico de Wallenberg.
T: Ambiguo = músculos para trAgar y hAblar.
@k10|Núcleo motor dorsal del vago (X)|Posición esquemática
D: Suelo del cuarto ventrículo, parte baja.
F: Parasimpático de las vísceras: digestión sobre todo.
L: Según la hipótesis de Braak, es uno de los primeros sitios del cerebro afectados en el párkinson.
@k12|Núcleo del hipogloso (XII)|Posición esquemática
D: Junto a la línea media.
F: Mueve la lengua.
L: La lengua se desvía hacia el lado de la lesión.
T: La lengua «lame su herida».
@apos|Área postrema|Posición esquemática
D: Extremo inferior del cuarto ventrículo.
F: Detector de tóxicos en sangre: provoca el vómito. Carece de barrera hematoencefálica.
L: Por aquí actúan algunos antieméticos y dan náuseas varios medicamentos.
@rmag|Núcleos caudales del rafe|Rafe magno, oscuro y pálido · posición esquemática
D: Línea media de protuberancia baja y bulbo.
F: Serotonina hacia la médula: frena el dolor y regula respiración y temperatura.
C: Recibe de la sustancia gris periacueductal.
@fret|Formación reticular|Posición esquemática
D: Red difusa a lo largo de todo el tronco.
F: Mantiene la conciencia (sistema reticular activador ascendente), el tono muscular, la respiración y el ritmo cardíaco.
C: Tálamo, hipotálamo, prosencéfalo basal y médula.
L: Su daño en la parte alta del tronco produce coma.

#cerebelo|Cerebelo|#58a6a6
@cb1|Lobulillos I a IV|Lóbulo anterior
D: Parte superior y delantera, junto al mesencéfalo.
F: Movimiento y postura, sobre todo de la pierna del mismo lado.
L: Marcha inestable con piernas separadas; se atrofia con el alcohol.
@cb5|Lobulillo V|Lóbulo anterior
D: Delante de la fisura primaria.
F: Mano y brazo del mismo lado.
L: Dismetría: la mano se pasa o se queda corta.
@cb6|Lobulillo VI|Lóbulo posterior
D: Detrás de la fisura primaria.
F: Transición de lo motor a lo cognitivo: habla, secuencias y memoria verbal.
L: Habla entrecortada (disartria).
@cbc1|Crus I|Lobulillo VIIA
D: Gran parte de la cara superior y lateral.
F: Funciones ejecutivas, lenguaje y cognición social, en diálogo con la corteza prefrontal contraria.
L: Síndrome cognitivo-afectivo cerebeloso (Schmahmann).
@cbc2|Crus II|Lobulillo VIIA
D: Debajo de Crus I, separado por la fisura horizontal.
F: Cognición social, memoria de trabajo y red por defecto.
L: Parte del síndrome cognitivo-afectivo.
@cb7b|Lobulillo VIIB|Lóbulo posterior
D: Cara inferior, bajo Crus II.
F: Memoria de trabajo y atención.
@cb8a|Lobulillo VIIIA|Lóbulo posterior
D: Cara inferior.
F: Segundo mapa motor del cuerpo.
@cb8b|Lobulillo VIIIB|Lóbulo posterior
D: Cara inferior, bajo VIIIA.
F: Segundo mapa, sobre todo sensitivo.
@cb9|Lobulillo IX|Amígdala cerebelosa
D: Parte inferior y medial.
F: Equilibrio y movimientos oculares; relacionado con la red por defecto.
L: Si baja por el agujero magno comprime el bulbo (hernia amigdalina, mortal). Malformación de Chiari.
@cb10|Lobulillo X|Flóculo
D: Pequeño lóbulo junto al nervio vestibulococlear.
F: Vestibulocerebelo: equilibrio, seguimiento visual y ajuste del reflejo vestíbulo-ocular.
L: Vértigo, nistagmo e inestabilidad.
@vm6|Vermis VI|Línea media
D: Parte alta y posterior del vermis.
F: Movimientos oculares rápidos y coordinación del tronco; también emoción.
@vmc2|Vermis VII|Túber y folium
D: Parte posterior del vermis.
F: Sacadas y regulación emocional.
L: Síndrome afectivo.
@vm7b|Vermis VIIB|Túber
D: Parte posterior e inferior del vermis.
F: Coordinación ocular y afectiva.
@vm8a|Vermis VIIIA|Pirámide
D: Vermis inferior.
F: Coordinación del tronco y las extremidades.
@vm8b|Vermis VIIIB|Pirámide
D: Vermis inferior.
F: Sensibilidad y postura del tronco.
@vm9|Vermis IX|Úvula
D: Vermis inferior, frente al cuarto ventrículo.
F: Gravedad, inclinación y respuestas autónomas.
@vm10|Vermis X|Nódulo
D: Extremo del vermis, en el techo del cuarto ventrículo.
F: Equilibrio respecto a la gravedad.
L: Ataxia del tronco: no se mantiene sentado. Lugar típico del meduloblastoma infantil.
@cbden|Núcleo dentado|Núcleos profundos
D: En la sustancia blanca de cada hemisferio cerebeloso; el mayor y más lateral.
F: Salida del cerebelo lateral: planifica, da ritmo e inicia movimientos; también cognición.
C: Por el pedúnculo superior al tálamo VL y núcleo rojo contrarios.
L: Temblor al acercarse al objetivo (intencional), del mismo lado.
T: De lateral a medial: «De Esta Gran Fruta»: Dentado, Emboliforme, Globoso, Fastigio.
@cbint|Núcleo interpuesto|Emboliforme y globoso
D: Entre el dentado y el fastigio.
F: Corrige el movimiento de las extremidades mientras ocurre.
C: Núcleo rojo y tálamo contrarios.
@cbfas|Núcleo del fastigio|Núcleos profundos
D: Junto a la línea media, sobre el cuarto ventrículo.
F: Salida del vermis: equilibrio, postura y mirada.
C: Núcleos vestibulares y formación reticular.
@cbwm|Sustancia blanca del cerebelo|Árbol de la vida
D: Centro del cerebelo; en un corte se ramifica como un árbol.
F: Lleva las entradas (fibras musgosas y trepadoras) y la única salida de la corteza cerebelosa: los axones de Purkinje, que son inhibidores.

#ventriculos|Ventrículos y líquido|#57b7e8
@vlat|Ventrículos laterales|Primer y segundo ventrículos
D: Uno por hemisferio, con forma de C: asta frontal, cuerpo, asta occipital y asta temporal.
F: Producen y contienen líquido cefalorraquídeo.
C: Desembocan en el tercero por los agujeros interventriculares.
L: Hidrocefalia: se dilatan. En la de presión normal: marcha alterada, incontinencia y deterioro mental.
@fmonro|Agujero interventricular|De Monro
D: Entre cada ventrículo lateral y el tercero.
F: Paso del líquido.
L: Un quiste coloide puede taparlo de golpe.
@v3|Tercer ventrículo|
D: Ranura entre los dos tálamos y los dos hipotálamos.
F: Paso del líquido y bolsillo donde se liberan señales hormonales.
@acued|Acueducto cerebral|De Silvio
D: Canal fino que atraviesa el mesencéfalo.
F: Une el tercer y el cuarto ventrículo.
L: Es el punto más estrecho: su estenosis es una causa frecuente de hidrocefalia congénita.
@v4|Cuarto ventrículo|
D: Entre el tronco y el cerebelo.
F: De aquí sale el líquido al espacio subaracnoideo por un agujero medio (Magendie) y dos laterales (Luschka).
T: Magendie = Medio. Luschka = Lateral.
@ccentral|Canal central|
D: Continuación del cuarto ventrículo en la médula.
F: Resto del tubo neural; en adultos suele estar casi cerrado.
L: Su dilatación (siringomielia) corta las fibras de dolor y temperatura que cruzan.
@plexo|Plexo coroideo|
D: Dentro de los ventrículos.
F: Fabrica la mayor parte del líquido cefalorraquídeo: unos 500 ml al día para un volumen de unos 150 ml, que se renueva varias veces al día.
@septum|Septum pellucidum|
D: Lámina fina entre las astas frontales.
F: Separa los dos ventrículos laterales.

#blanca|Sustancia blanca y tractos|#e8e2d0
@wm|Sustancia blanca del hemisferio|
D: Interior del hemisferio, bajo la corteza.
F: Cables del cerebro: axones con mielina. Hay fibras de asociación (mismo hemisferio), comisurales (entre hemisferios) y de proyección (con niveles inferiores).
L: Se daña en la esclerosis múltiple y en la enfermedad de vaso pequeño.
@ccr|Cuerpo calloso: pico|Rostrum
D: Extremo inferior y anterior.
F: Une las cortezas orbitofrontales.
@ccg|Cuerpo calloso: rodilla|Genu
D: Curva anterior.
F: Une las cortezas prefrontales mediante el fórceps menor.
@ccc|Cuerpo calloso: cuerpo|Tronco
D: Parte central.
F: Une áreas motoras, premotoras y parietales.
L: Al cortarlo (callosotomía en epilepsias graves), cada hemisferio actúa por su cuenta: «cerebro dividido».
@cci|Cuerpo calloso: istmo|
D: Estrechamiento antes del esplenio.
F: Une áreas auditivas y temporales superiores.
@cce|Cuerpo calloso: esplenio|
D: Extremo posterior, el más grueso.
F: Une las cortezas visuales y temporales mediante el fórceps mayor.
L: Con daño occipital izquierdo, alexia sin agrafia: se escribe, pero no se puede leer ni lo propio.
@cant|Comisura anterior|
D: Cruza por delante del tercer ventrículo.
F: Une los lóbulos temporales y las vías olfatorias.
@cpost|Comisura posterior|
D: Sobre el comienzo del acueducto.
F: Cruce del reflejo pupilar y de la mirada vertical.
@cia|Cápsula interna: brazo anterior|
D: Entre la cabeza del caudado y el lentiforme.
F: Conexiones entre tálamo y prefrontal, y fibras frontopontinas.
@cir|Cápsula interna: rodilla|
D: En el vértice de la V.
F: Haz corticonuclear: órdenes para cara, lengua y garganta.
@cip|Cápsula interna: brazo posterior|
D: Entre tálamo y lentiforme.
F: Haz corticoespinal y fibras sensitivas del tálamo; al final, radiaciones óptica y auditiva.
L: Un infarto lacunar diminuto aquí paraliza cara, brazo y pierna contrarios por igual.
@fornix|Fórnix|
D: Arco que va del hipocampo a los cuerpos mamilares, bajo el cuerpo calloso.
F: Principal vía de salida del hipocampo.
L: Su sección bilateral causa amnesia.
@stterm|Estría terminal|
D: Acompaña al caudado, entre este y el tálamo.
F: Une la amígdala con el hipotálamo y el núcleo de su lecho.
@tcort|Haz corticoespinal|Trayecto esquemático
D: Corteza motora → cápsula interna (brazo posterior) → pedúnculo → protuberancia → pirámides del bulbo.
F: Movimiento voluntario, sobre todo fino de las manos. Entre el 85 y el 90 % de las fibras cruza en el bulbo.
L: Por encima del cruce, debilidad del lado contrario; por debajo, del mismo lado.
@tlem|Lemnisco medial|Trayecto esquemático
D: De los núcleos grácil y cuneiforme al tálamo VPL.
F: Tacto fino, vibración y posición. Ya ha cruzado en el bulbo.
L: Pérdida de posición y vibración del lado contrario.
@tesp|Tracto espinotalámico|Trayecto esquemático
D: Parte lateral del tronco, hasta el tálamo VPL.
F: Dolor, temperatura y tacto grueso. Cruza en la médula, nada más entrar.
L: Pérdida de dolor y temperatura contraria.
@tarc|Fascículo arqueado|Trayecto esquemático
D: Arco entre el temporal posterior y el frontal inferior, rodeando la cisura lateral.
F: Une comprensión y producción del lenguaje; permite repetir.
L: Afasia de conducción (junto con la corteza vecina).
@tslf|Fascículo longitudinal superior|Trayecto esquemático
D: Entre parietal y frontal, sobre la ínsula.
F: Atención espacial y control visual del movimiento.
L: En el derecho, heminegligencia.
@tilf|Fascículo longitudinal inferior|Trayecto esquemático
D: De occipital a temporal anterior.
F: Vía ventral: reconocer objetos, caras y palabras.
@tifo|Fascículo fronto-occipital inferior|Trayecto esquemático
D: De occipital a frontal, pasando bajo la ínsula.
F: Significado del lenguaje y de lo que se ve.
@tunc|Fascículo uncinado|Trayecto esquemático
D: Gancho entre el polo temporal y la corteza orbitofrontal.
F: Une emoción, memoria y decisión; nombres propios.
L: Sensible a los traumatismos.
@tcin|Haz del cíngulo|Trayecto esquemático
D: Dentro del giro del cíngulo, rodea el cuerpo calloso hasta el hipocampo.
F: Une las cortezas límbicas: memoria, emoción y control.
@topt|Tracto óptico|
D: Del quiasma al geniculado lateral.
F: Lleva la mitad contraria del campo visual de los dos ojos.
L: Hemianopsia homónima contraria.
@trop|Radiación óptica|Trayecto esquemático
D: Del geniculado lateral a V1. Parte de ella da un rodeo por el temporal (asa de Meyer).
F: Lleva la visión a la corteza.
L: Asa de Meyer: se pierde el cuadrante superior contrario («tarta en el cielo»). Parte parietal: el cuadrante inferior («tarta en el suelo»).
@traud|Radiación auditiva|Trayecto esquemático
D: Del geniculado medial al giro de Heschl.
F: Lleva el sonido a la corteza.
@tcor|Corona radiada|Trayecto esquemático
D: Abanico de fibras entre la cápsula interna y toda la corteza.
F: Proyecciones de subida y bajada.
@tmam|Tracto mamilotalámico|Trayecto esquemático
D: Del cuerpo mamilar al tálamo anterior.
F: Tramo del circuito de Papez.
L: Amnesia.
@tflm|Fascículo longitudinal medial|Trayecto esquemático
D: Junto a la línea media del tronco.
F: Coordina los dos ojos y los une con el equilibrio.
L: Oftalmoplejía internuclear: un ojo no cruza la línea media al mirar al lado. Típica de la esclerosis múltiple en jóvenes.
@tpcs|Pedúnculo cerebeloso superior|Trayecto esquemático
D: Del cerebelo al mesencéfalo, donde cruza.
F: Salida principal del cerebelo hacia núcleo rojo y tálamo.
@tpcm|Pedúnculo cerebeloso medio|Trayecto esquemático
D: De la protuberancia al cerebelo; el mayor.
F: Entrada con los planes de la corteza contraria.
@tpci|Pedúnculo cerebeloso inferior|Trayecto esquemático
D: Del bulbo al cerebelo.
F: Entrada desde médula, oliva y oído interno.
@tnig|Vía nigroestriada|Dopamina · trayecto esquemático
D: De la sustancia negra al caudado y putamen.
F: Facilita el movimiento. Contiene alrededor del 80 % de la dopamina cerebral.
L: Párkinson. Los antipsicóticos que la bloquean producen rigidez y temblor.
@tmel|Vía mesolímbica|Dopamina · trayecto esquemático
D: Del área tegmental ventral al accumbens y la amígdala.
F: Motivación y refuerzo.
L: Exceso relacionado con delirios y alucinaciones.
@tmec|Vía mesocortical|Dopamina · trayecto esquemático
D: Del área tegmental ventral al prefrontal.
F: Concentración y memoria de trabajo.
L: Su falta se relaciona con los síntomas negativos de la esquizofrenia.

#nervios|Pares craneales|#f4d35e
@olf|I · Olfatorio|Bulbo y tracto · trayecto esquemático
D: El bulbo está bajo el lóbulo frontal; recibe filetes que atraviesan la lámina cribosa.
F: Olfato. Es el único sentido que llega a la corteza sin pasar antes por el tálamo.
C: Corteza piriforme, amígdala y entorrinal.
L: Anosmia: traumatismos, virus; señal temprana de párkinson y alzhéimer.
T: Nombres I-XII: Oh, Oh, Oh, Tía Tere Anda Feliz Vendiendo Gorras Verdes A Hipopótamos.
@nopt|II · Óptico|
D: Del ojo al quiasma. En realidad es una prolongación del cerebro.
F: Visión y entrada del reflejo de la pupila.
L: Ceguera del ojo y defecto pupilar aferente. Neuritis óptica en la esclerosis múltiple.
@quiasma|Quiasma óptico|
D: Sobre la hipófisis.
F: Se cruzan las fibras de la mitad nasal de cada retina (las que ven hacia los lados).
L: Compresión por un tumor hipofisario: hemianopsia bitemporal, visión «en túnel».
@n3|III · Oculomotor|Trayecto esquemático
D: Sale entre los pedúnculos del mesencéfalo.
F: Mueve el ojo, eleva el párpado y cierra la pupila.
L: Párpado caído, ojo abajo y afuera. Con pupila dilatada, pensar en compresión: aneurisma de la comunicante posterior o hernia. Con pupila normal, suele ser diabetes.
@n4|IV · Troclear|Trayecto esquemático
D: Único que sale por detrás del tronco. Es el más fino y el de mayor recorrido dentro del cráneo.
F: Oblicuo superior: baja el ojo cuando mira hacia dentro.
L: Visión doble al bajar escaleras; la cabeza se inclina hacia el lado sano.
T: Músculos del ojo: OS4, RL6, el resto 3.
@n5|V · Trigémino|Trayecto esquemático
D: Sale del lateral de la protuberancia; tres ramas: oftálmica (V1), maxilar (V2) y mandibular (V3).
F: Sensibilidad de la cara y masticación.
L: Neuralgia del trigémino: descargas de dolor en la cara.
@n6|VI · Abducens|Trayecto esquemático
D: Sale entre protuberancia y bulbo y atraviesa el seno cavernoso.
F: Recto lateral: mueve el ojo hacia fuera.
L: Visión doble horizontal. Puede fallar por presión intracraneal alta sin lesión local.
@n7|VII · Facial|Trayecto esquemático
D: Ángulo entre protuberancia y cerebelo; cruza el hueso temporal.
F: Expresión, gusto de los dos tercios anteriores de la lengua, lágrimas y saliva.
L: Parálisis de Bell.
@n8|VIII · Vestibulococlear|Trayecto esquemático
D: Junto al facial, hacia el oído interno.
F: Audición y equilibrio.
L: Schwannoma vestibular: pérdida de audición de un lado y acúfenos.
@n9|IX · Glosofaríngeo|Trayecto esquemático
D: Surco lateral del bulbo.
F: Sensibilidad de la faringe, gusto del tercio posterior de la lengua, parótida y sensores del seno carotídeo.
L: Falta la entrada del reflejo nauseoso.
@n10|X · Vago|Trayecto esquemático
D: Bajo el glosofaríngeo; llega hasta el abdomen.
F: Voz, deglución, corazón, pulmón y digestión.
L: Ronquera; la úvula se desvía al lado sano.
@n11|XI · Accesorio|Trayecto esquemático
D: Sus raíces nacen en la médula cervical y suben al cráneo.
F: Esternocleidomastoideo (gira la cabeza al lado contrario) y trapecio (eleva el hombro).
L: Hombro caído; puede dañarse en cirugías del cuello.
@n12|XII · Hipogloso|Trayecto esquemático
D: Delante de la oliva del bulbo.
F: Mueve la lengua.
L: La lengua se desvía al lado de la lesión y se atrofia.

#arterias|Arterias|#e5484d
@aci|Arteria carótida interna|Circulación anterior
D: Entra por la base del cráneo y se divide en cerebral anterior y media.
F: Con su pareja, aporta alrededor del 80 % de la sangre del cerebro.
L: Estenosis: ictus o ceguera breve de un ojo (amaurosis fugaz).
@aca|Arteria cerebral anterior|ACA
D: Por la cara medial, sobre el cuerpo calloso.
F: Riega la cara medial frontal y parietal.
L: Debilidad y pérdida de sensibilidad en la pierna contraria, apatía.
@acoma|Arteria comunicante anterior|
D: Une las dos cerebrales anteriores.
F: Cierra por delante el polígono de Willis.
L: Uno de los lugares más frecuentes de aneurisma.
@acm|Arteria cerebral media|ACM
D: Por la cisura lateral hacia la cara externa.
F: Riega casi toda la cara lateral: cara, brazo, lenguaje y atención.
L: El ictus más común: debilidad de cara y brazo contrarios, hemianopsia, afasia (izquierda) o heminegligencia (derecha).
@lentic|Arterias lenticuloestriadas|Ramas perforantes de la ACM
D: Suben desde el inicio de la cerebral media.
F: Riegan ganglios basales y cápsula interna.
L: Infartos lacunares y hemorragias por hipertensión.
@aoft|Arteria oftálmica|
D: Primera gran rama de la carótida dentro del cráneo.
F: Riega el ojo; de ella sale la arteria central de la retina.
L: Ceguera súbita sin dolor.
@acoa|Arteria coroidea anterior|
D: Rama de la carótida hacia el temporal medial.
F: Riega brazo posterior de la cápsula interna, tracto óptico, geniculado lateral y parte del hipocampo.
L: Tríada: debilidad, pérdida de sensibilidad y hemianopsia contrarias.
@acomp|Arteria comunicante posterior|
D: Une carótida y cerebral posterior.
F: Conecta la circulación anterior con la posterior.
L: Su aneurisma comprime el III par: párpado caído y pupila dilatada.
@avert|Arteria vertebral|Circulación posterior
D: Sube por las vértebras cervicales; las dos se unen en la basilar.
F: Riega bulbo y cerebelo inferior.
L: Disección tras un giro brusco del cuello: síndrome de Wallenberg.
@aesp|Arteria espinal anterior|
D: Baja por la línea media del bulbo y la médula.
F: Riega el bulbo medial y los dos tercios anteriores de la médula.
L: Síndrome bulbar medial.
@pica|Arteria cerebelosa posteroinferior|PICA
D: Rama de la vertebral.
F: Riega bulbo lateral y cerebelo inferior.
L: Síndrome de Wallenberg.
@abas|Arteria basilar|
D: Delante de la protuberancia.
F: Riega protuberancia y, por sus ramas, cerebelo y mesencéfalo.
L: Oclusión: coma o síndrome de enclaustramiento.
@aica|Arteria cerebelosa anteroinferior|AICA
D: Rama baja de la basilar.
F: Riega protuberancia lateral, cerebelo y oído interno.
L: Parálisis facial, sordera y vértigo del mismo lado.
@apont|Arterias pontinas|
D: Ramas cortas de la basilar.
F: Riegan la protuberancia.
L: Infartos lacunares motores.
@acs|Arteria cerebelosa superior|ACS
D: Última rama antes de las cerebrales posteriores.
F: Riega cerebelo superior y núcleos profundos.
L: Ataxia. Si roza el trigémino, causa neuralgia.
@acp|Arteria cerebral posterior|ACP
D: Final de la basilar; rodea el mesencéfalo.
F: Riega occipital, temporal inferior y parte del tálamo.
L: Hemianopsia contraria con visión central conservada.
@atalam|Arterias talámicas y coroideas posteriores|
D: Ramas profundas de la cerebral posterior.
F: Riegan tálamo, mesencéfalo y plexo coroideo.
L: Infarto talámico. La arteria de Percheron (variante) daña los dos tálamos a la vez: somnolencia y amnesia.

#venas|Venas y meninges|#4a6fd1
@hoz|Hoz del cerebro|Duramadre · forma esquemática
D: Tabique vertical entre los dos hemisferios.
F: Limita el movimiento del cerebro y aloja los senos sagitales.
L: Hernia subfalcina: el cíngulo pasa por debajo y comprime la cerebral anterior.
@tentorio|Tienda del cerebelo|Duramadre
D: Techo de duramadre entre los lóbulos occipitales y el cerebelo.
F: Separa lo supratentorial de lo infratentorial; el tronco pasa por su abertura.
L: Borde donde se produce la hernia uncal.
@sss|Seno sagital superior|Trayecto esquemático
D: Borde superior de la hoz.
F: Recoge sangre de la corteza y reabsorbe líquido cefalorraquídeo por las granulaciones aracnoideas.
L: Trombosis venosa: dolor de cabeza, crisis y focalidad en ambos lados.
@sis|Seno sagital inferior|Trayecto esquemático
D: Borde libre de la hoz.
F: Drena la cara medial de los hemisferios hacia el seno recto.
@vcint|Venas cerebrales internas|Trayecto esquemático
D: Techo del tercer ventrículo.
F: Recogen sangre de tálamo y ganglios basales.
@galeno|Vena cerebral magna (de Galeno)|Trayecto esquemático
D: Bajo el esplenio.
F: Lleva la sangre profunda al seno recto.
@srec|Seno recto|Trayecto esquemático
D: Unión de la hoz y la tienda.
F: Lleva la sangre profunda a la confluencia de los senos.
@stra|Seno transverso|Trayecto esquemático
D: Borde posterior de la tienda.
F: Lleva la sangre desde la confluencia hacia el sigmoide. El derecho suele ser mayor.
@ssig|Seno sigmoide|Trayecto esquemático
D: Curva en S hasta el agujero yugular.
F: Se continúa con la vena yugular interna.
L: Trombosis por infecciones del oído.
@scav|Seno cavernoso|Forma esquemática
D: A ambos lados de la hipófisis.
F: Lo atraviesan la carótida interna y los nervios III, IV, V1, V2 y VI.
L: Trombosis por infección de la cara: ojo saltón, doloroso y paralizado.
`;
