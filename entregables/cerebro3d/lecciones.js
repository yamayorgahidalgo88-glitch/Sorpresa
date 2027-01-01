// Circuitos animados: cada paso ilumina estructuras (i) y dibuja el recorrido del impulso (r: ids, con sufijo :L o :R para fijar lado)
export const CIRCUITOS=[
{id:'vision',n:'Ver',s:'De la retina al reconocimiento',lado:'L',p:[
 {i:['nopt'],r:['nopt:L','quiasma'],t:'La retina convierte la luz en impulsos. Los axones de sus células ganglionares forman el nervio óptico.'},
 {i:['quiasma'],r:['nopt:R','quiasma','topt:L'],t:'En el quiasma se cruzan las fibras de la mitad nasal de cada retina. A partir de aquí cada lado lleva la mitad contraria del campo visual.'},
 {i:['topt','cgl'],r:['quiasma','topt:L','cgl:L'],t:'El tracto óptico llega al cuerpo geniculado lateral. Unas pocas fibras se desvían antes: al pretectum (pupila), al colículo superior (mirada refleja) y al núcleo supraquiasmático (reloj).'},
 {i:['trop','ctx45'],r:['cgl:L','trop:L','ctx45:L'],t:'La radiación óptica lleva la señal a la corteza visual primaria, que detecta bordes, orientaciones y contraste.'},
 {i:['ctx2','ctx21','ctx37','tilf'],r:['ctx45:L','ctx2:L','ctx21:L','ctx37:L'],t:'Vía ventral, el «qué»: forma, color, objetos, caras y palabras.'},
 {i:['ctx20','ctx57','ctx27'],r:['ctx45:L','ctx20:L','ctx57:L','ctx27:L'],t:'Vía dorsal, el «dónde y cómo»: posición, movimiento y guía de la mano.'}]},
{id:'oido',n:'Oír',s:'Del oído al giro de Heschl',lado:'L',p:[
 {i:['n8','kcoc'],r:['n8:L','kcoc:L'],t:'La cóclea transforma vibraciones en impulsos. El nervio coclear entra en los núcleos cocleares del mismo lado.'},
 {i:['osup'],r:['kcoc:L','osup:R'],t:'La mayoría de fibras cruza. El complejo olivar superior compara los dos oídos para saber de dónde viene el sonido.'},
 {i:['cinf'],r:['osup:R','cinf:R'],t:'Por el lemnisco lateral la señal sube al colículo inferior, parada obligatoria.'},
 {i:['cgm'],r:['cinf:R','cgm:R'],t:'De ahí al cuerpo geniculado medial del tálamo.'},
 {i:['traud','ctx33'],r:['cgm:R','ctx33:R'],t:'La radiación auditiva alcanza el giro de Heschl, ordenado por tonos.'},
 {i:['ctx34','ctx36'],r:['ctx33:R','ctx34:R'],t:'Las áreas vecinas extraen palabras, melodía y voces.'}]},
{id:'tacto',n:'Tacto y posición',s:'Columna dorsal y lemnisco medial',lado:'R',p:[
 {i:['ngra','ncun'],r:['ngra:R'],t:'El tacto fino, la vibración y la posición suben por la parte posterior de la médula, sin cruzar, hasta los núcleos grácil (piernas) y cuneiforme (brazos).'},
 {i:['tlem'],r:['ngra:R','tlem:L'],t:'La segunda neurona cruza en el bulbo y forma el lemnisco medial.'},
 {i:['tvpl'],r:['tlem:L','tvpl:L'],t:'Llega al núcleo ventral posterolateral del tálamo. La cara entra por el trigémino y usa el posteromedial.'},
 {i:['ctx28','ctx3'],r:['tvpl:L','cip:L','ctx28:L'],t:'La tercera neurona termina en el giro postcentral, en el punto exacto del mapa corporal.'}]},
{id:'dolor',n:'Dolor y su freno',s:'Espinotalámico y analgesia propia',lado:'L',p:[
 {i:['tesp'],r:['bulbo','tesp:L'],t:'El dolor y la temperatura hacen sinapsis al entrar en la médula y cruzan allí mismo. Suben por el tracto espinotalámico.'},
 {i:['tvpl','ctx28'],r:['tesp:L','tvpl:L','ctx28:L'],t:'Componente sensorial: dónde duele y cuánto.'},
 {i:['parab','ctx17','ctx18','ctx7','amgb'],r:['tesp:L','ctx17:L','ctx7:L'],t:'Componente emocional: ínsula, cíngulo y amígdala hacen que moleste y nos alarme.'},
 {i:['sgpa','rmag'],r:['ctx7:L','sgpa','rmag','bulbo'],t:'Freno descendente: la sustancia gris periacueductal activa el rafe magno, que cierra la entrada de dolor en la médula. Los opioides lo potencian.'}]},
{id:'motor',n:'Mover la mano',s:'De la intención al músculo',lado:'L',p:[
 {i:['ctx15','ctx16'],r:['ctx15:L','ctx16:L'],t:'La corteza prefrontal decide el objetivo y el área motora suplementaria prepara la secuencia.'},
 {i:['putamen','gpi','tva'],r:['ctx16:L','putamen:L','gpi:L','tva:L'],t:'Los ganglios basales dan permiso al movimiento elegido y frenan los demás.'},
 {i:['npont','cbc1','cb5','cbden','tvl'],r:['npont:L','cb5:R','cbden:R','tvl:L'],t:'El cerebelo contrario calcula tiempo, fuerza y trayectoria, y los envía al tálamo ventral lateral.'},
 {i:['ctx29'],r:['tvl:L','ctx29:L'],t:'La corteza motora primaria da la orden final.'},
 {i:['tcort','cip','pedun'],r:['ctx29:L','cip:L','pedun:L','puente','bulbo'],t:'El haz corticoespinal baja por la cápsula interna, el pedúnculo y la protuberancia. En las pirámides del bulbo cruza al otro lado: el hemisferio izquierdo mueve la mano derecha.'},
 {i:['oliva','cb5','cb8a','cbint'],r:['oliva:L','cb5:R','cbint:R'],t:'Mientras te mueves, la oliva inferior avisa de los errores y el cerebelo corrige y aprende.'}]},
{id:'ganglios',n:'Ganglios basales',s:'Vías directa, indirecta e hiperdirecta',lado:'L',p:[
 {i:['gpi','tvl','tva'],r:['gpi:L','tva:L'],t:'En reposo el globo pálido interno inhibe sin descanso al tálamo: freno puesto.'},
 {i:['putamen','gpi','tva'],r:['ctx29:L','putamen:L','gpi:L','tva:L','ctx16:L'],t:'Vía directa («adelante»): la corteza activa el estriado, este inhibe al pálido interno y el tálamo queda libre. Inhibir a un inhibidor es liberar.'},
 {i:['putamen','gpe','stn','gpi'],r:['putamen:L','gpe:L','stn:L','gpi:L','tva:L'],t:'Vía indirecta («para»): el estriado inhibe al pálido externo, se libera el subtalámico, que excita al pálido interno y aumenta el freno.'},
 {i:['stn','gpi'],r:['ctx29:L','stn:L','gpi:L'],t:'Vía hiperdirecta: la corteza habla directamente con el subtalámico para frenar en seco.'},
 {i:['sn','tnig','putamen'],r:['sn:L','tnig:L','putamen:L'],t:'La dopamina favorece el movimiento por partida doble: excita la vía directa (receptores D1) e inhibe la indirecta (D2).'},
 {i:['sn','stn'],r:['sn:L'],t:'En el párkinson falta dopamina: gana el freno y cuesta moverse. En Huntington cae primero la vía indirecta y sobran movimientos.'}]},
{id:'lenguaje',n:'Hablar y entender',s:'Dos corrientes, una red',lado:'L',p:[
 {i:['ctx33','ctx34'],r:['ctx33:L','ctx34:L'],t:'El temporal superior descifra los sonidos del habla en ambos hemisferios.'},
 {i:['ctx38','ctx37','ctx44'],r:['ctx34:L','ctx38:L','ctx44:L'],t:'Corriente ventral: del sonido al significado, a lo largo del temporal.'},
 {i:['ctx36','ctx26','tarc'],r:['ctx34:L','ctx26:L','tarc:L','ctx12:L'],t:'Corriente dorsal: del sonido a la articulación, por el fascículo arqueado. Permite repetir y aprender palabras.'},
 {i:['ctx12','ctx14','ctx18'],r:['ctx14:L','ctx12:L'],t:'El giro frontal inferior izquierdo ordena palabras y gramática, con ayuda de la ínsula.'},
 {i:['ctx69','ctx29','ctx4'],r:['ctx12:L','ctx69:L','ctx29:L','ctx4:L'],t:'La corteza premotora y motora mueve labios, lengua y laringe. El hemisferio derecho añade entonación y emoción.'}]},
{id:'memoria',n:'Formar un recuerdo',s:'Hipocampo y circuito de Papez',lado:'L',p:[
 {i:['ctx23'],r:['ctx25:L','ctx23:L'],t:'Lo que ves, oyes y sientes converge en el giro parahipocampal y la corteza entorrinal.'},
 {i:['dentado','ca23','ca1','subic'],r:['ctx23:L','dentado:L','ca23:L','ca1:L','subic:L'],t:'Circuito trisináptico: entorrinal → giro dentado (separa) → CA3 (asocia) → CA1 (compara) → subículo.'},
 {i:['fornix','mamilar'],r:['subic:L','fornix','mamilar:L'],t:'El fórnix lleva la salida a los cuerpos mamilares.'},
 {i:['tmam','tant'],r:['mamilar:L','tmam:L','tant:L'],t:'El tracto mamilotalámico sube a los núcleos anteriores del tálamo.'},
 {i:['ctx9','ctx6','tcin'],r:['tant:L','ctx7:L','ctx9:L','ctx23:L'],t:'El cíngulo cierra el circuito de Papez volviendo al parahipocampal.'},
 {i:['ca1','ctx30','ctx16'],r:['ca1:L','ctx30:L','ctx16:L'],t:'Durante el sueño, el hipocampo repite lo vivido y el recuerdo se va asentando en la corteza.'}]},
{id:'miedo',n:'Miedo',s:'La alarma de la amígdala',lado:'R',p:[
 {i:['cgl','tpul','amgb'],r:['tpul:R','amgb:R'],t:'Camino rápido: el tálamo avisa a la amígdala con una imagen tosca. Su peso real en humanos aún se discute.'},
 {i:['ctx45','ctx21','amgb'],r:['ctx45:R','ctx21:R','amgb:R'],t:'Camino lento: la corteza analiza qué es de verdad.'},
 {i:['amgn','hipot'],r:['amgb:R','amgn:R','hipot:R'],t:'El núcleo central da la alarma al hipotálamo: se acelera el corazón y se dilatan las pupilas.'},
 {i:['sgpa','locus'],r:['amgn:R','sgpa','locus:R'],t:'La sustancia gris periacueductal elige entre huir, luchar o quedarse quieto, y el locus coeruleus dispara la alerta.'},
 {i:['ctx31','ctx32','ca1'],r:['ctx31:R','amgb:R'],t:'La corteza prefrontal ventromedial y el hipocampo apagan la alarma si el contexto es seguro.'}]},
{id:'recompensa',n:'Querer y repetir',s:'Dopamina y aprendizaje',lado:'L',p:[
 {i:['atv','tmel','accumbens'],r:['atv:L','tmel:L','accumbens:L'],t:'Cuando algo sale mejor de lo esperado, el área tegmental ventral libera dopamina en el accumbens.'},
 {i:['ctx24','amgb','ca1'],r:['ctx24:L','accumbens:L'],t:'Orbitofrontal, amígdala e hipocampo aportan cuánto vale, qué se siente y dónde ocurrió.'},
 {i:['tmec','ctx15'],r:['atv:L','tmec:L','ctx15:L'],t:'La vía mesocortical ayuda a mantener la meta en mente.'},
 {i:['habenula','atv'],r:['habenula:L','atv:L'],t:'Si el premio no llega, la habénula se activa y la dopamina baja: así se aprende de la decepción.'},
 {i:['putamen','caudt'],r:['accumbens:L','caudc:L','putamen:L'],t:'Con la repetición, el control pasa al estriado dorsal y la acción se vuelve hábito.'}]},
{id:'estres',n:'Estrés y hormonas',s:'Eje hipotálamo, hipófisis y suprarrenal',lado:'L',p:[
 {i:['amgn','hpvn'],r:['amgn:L','hpvn:L'],t:'Una amenaza activa el núcleo paraventricular del hipotálamo.'},
 {i:['hpvn','tuber','infund'],r:['hpvn:L','tuber:L','infund'],t:'Libera CRH en la eminencia media.'},
 {i:['adenoh'],r:['infund','adenoh'],t:'La sangre porta la lleva a la adenohipófisis, que suelta ACTH. En las suprarrenales la ACTH provoca cortisol.'},
 {i:['ca1','subic','hpvn'],r:['subic:L','hpvn:L'],t:'El cortisol vuelve al cerebro: el hipocampo y el propio hipotálamo frenan el eje. Con estrés crónico ese freno falla.'},
 {i:['hson','hpvn','neuroh'],r:['hson:L','infund','neuroh'],t:'Vía aparte: supraóptico y paraventricular envían vasopresina y oxitocina directamente a la neurohipófisis.'}]},
{id:'sueno',n:'Dormir y despertar',s:'El interruptor del sueño',lado:'L',p:[
 {i:['locus','rafed','htm','ppn','basal'],r:['locus:L','rafed','htm:L'],t:'Despiertan: noradrenalina (locus), serotonina (rafe), histamina (tuberomamilar) y acetilcolina (pedunculopontino y prosencéfalo basal).'},
 {i:['hlat'],r:['hlat:L','htm:L','locus:L'],t:'La orexina del hipotálamo lateral mantiene estable la vigilia. Si falta: narcolepsia.'},
 {i:['hscn','pineal'],r:['quiasma','hscn:L','hpvn:L','pineal'],t:'El reloj supraquiasmático marca la noche y la pineal libera melatonina.'},
 {i:['hpre','tret'],r:['hpre:L','htm:L'],t:'El área preóptica apaga los centros de alerta. El núcleo reticular del tálamo genera los husos del sueño y aísla la corteza.'},
 {i:['ppn','puente'],r:['ppn:L','cgl:L','ctx45:L'],t:'Sueño REM: la protuberancia y la acetilcolina activan la corteza, hay sueños vívidos y el cuerpo queda paralizado.'}]},
{id:'lcr',n:'Recorrido del líquido',s:'Líquido cefalorraquídeo',lado:'L',p:[
 {i:['plexo','vlat'],r:['vlat:L'],t:'Los plexos coroideos producen unos 500 ml al día.'},
 {i:['fmonro','v3'],r:['vlat:L','fmonro','v3'],t:'Pasa por los agujeros interventriculares al tercer ventrículo.'},
 {i:['acued','v4'],r:['v3','acued','v4'],t:'Baja por el acueducto al cuarto ventrículo.'},
 {i:['v4','ccentral'],r:['v4','bulbo'],t:'Sale al espacio subaracnoideo por los agujeros de Magendie y Luschka, y rodea cerebro y médula.'},
 {i:['sss'],r:['bulbo','cb6:L','ctx30:L','sss'],t:'Se reabsorbe en los senos venosos por las granulaciones aracnoideas, y también por vías linfáticas. Parte entra en el tejido junto a los vasos y ayuda a limpiar desechos (sistema glinfático, aún en estudio).'}]},
{id:'sangre',n:'Riego sanguíneo',s:'Polígono de Willis',lado:'L',p:[
 {i:['aci','avert'],r:['aci:L'],t:'Cuatro arterias suben por el cuello: dos carótidas internas y dos vertebrales.'},
 {i:['aci','aca','acm'],r:['aci:L','acm:L'],t:'Circulación anterior: la carótida se divide en cerebral anterior (cara medial, pierna) y media (cara lateral, cara y brazo).'},
 {i:['avert','abas','acp','pica','aica','acs'],r:['avert:L','abas','acp:L'],t:'Circulación posterior: las vertebrales forman la basilar, que riega tronco y cerebelo y acaba en las cerebrales posteriores.'},
 {i:['acoma','acomp','aca','acp','aci'],r:['acoma','aci:L','acomp:L','acp:L'],t:'Las comunicantes cierran el polígono de Willis: una rotonda de seguridad, completa solo en una parte de las personas.'},
 {i:['sss','srec','stra','ssig'],r:['sss','stra:L','ssig:L'],t:'La sangre vuelve por los senos venosos hasta la yugular interna.'}]}
];
export const TEMAS=[
{t:'El cerebro en cifras',h:`<dl class="cifras"><div><dt>86 mil millones</dt><dd>de neuronas, y una cantidad parecida de células no neuronales</dd></div><div><dt>80 %</dt><dd>de las neuronas está en el cerebelo (unos 69 mil millones); la corteza tiene unos 16 mil millones</dd></div><div><dt>20 %</dt><dd>de la energía en reposo, con el 2 % del peso corporal</dd></div><div><dt>150 ml</dt><dd>de líquido cefalorraquídeo, unos 500 ml producidos al día</dd></div></dl><p>El encéfalo se divide en tres bloques: <b>prosencéfalo</b> (hemisferios y diencéfalo), <b>mesencéfalo</b> y <b>rombencéfalo</b> (protuberancia, bulbo y cerebelo).</p>`,v:['ctx16','cb6','puente']},
{t:'La neurona y el impulso',h:`<p>Una neurona recibe señales por las <b>dendritas</b>, las suma en el <b>soma</b> y responde por el <b>axón</b>.</p><ol><li><b>Reposo:</b> el interior está a unos −70 mV. La bomba saca 3 sodios y mete 2 potasios.</li><li><b>Umbral:</b> si la suma llega a unos −55 mV, se abren los canales de sodio.</li><li><b>Despolarización:</b> entra sodio y el interior sube hasta unos +30 mV.</li><li><b>Repolarización:</b> se cierran y sale potasio. Durante el periodo refractario no puede volver atrás.</li></ol><p>Es <b>todo o nada</b>: la intensidad se codifica con la frecuencia. La <b>mielina</b> hace que el impulso salte entre nodos de Ranvier, hasta unos 120 m/s. En la esclerosis múltiple se pierde mielina y la señal falla.</p>`,v:['wm','tcort']},
{t:'La sinapsis',h:`<ol><li>El impulso llega al botón y entra <b>calcio</b>.</li><li>Las vesículas vierten el neurotransmisor en la hendidura.</li><li>Se une a receptores: <b>ionotrópicos</b> (canal, milisegundos) o <b>metabotrópicos</b> (proteína G, más lentos).</li><li>La señal acaba por recaptación, enzimas o difusión.</li></ol><p><b>Plasticidad:</b> las conexiones que se usan a la vez se refuerzan (potenciación a largo plazo). El receptor NMDA detecta la coincidencia y deja entrar calcio. Es la base celular de aprender.</p>`,v:['ca1','ca23','dentado']},
{t:'Neurotransmisores',h:`<table><tr><th>Sustancia</th><th>Origen</th><th>Papel</th></tr><tr><td>Glutamato</td><td>Corteza y casi todo</td><td>Principal excitador</td></tr><tr><td>GABA</td><td>Interneuronas, estriado, Purkinje</td><td>Principal inhibidor</td></tr><tr><td>Dopamina</td><td>Sustancia negra, área tegmental ventral</td><td>Movimiento, motivación</td></tr><tr><td>Serotonina</td><td>Núcleos del rafe</td><td>Ánimo, sueño, apetito</td></tr><tr><td>Noradrenalina</td><td>Locus coeruleus</td><td>Alerta</td></tr><tr><td>Acetilcolina</td><td>Basal de Meynert, pedunculopontino</td><td>Atención, memoria</td></tr><tr><td>Histamina</td><td>Tuberomamilar</td><td>Vigilia</td></tr><tr><td>Orexina</td><td>Hipotálamo lateral</td><td>Estabiliza la vigilia</td></tr></table>`,v:['sn','atv','rafed','rafem','locus','basal','ppn','htm','hlat']},
{t:'La glía',h:`<ul><li><b>Astrocitos:</b> alimentan, recogen glutamato y potasio, y refuerzan la barrera hematoencefálica.</li><li><b>Oligodendrocitos:</b> mielina del sistema nervioso central; cada uno envuelve varios axones. Fuera lo hacen las células de <b>Schwann</b>, una por segmento.</li><li><b>Microglía:</b> defensa inmunitaria y poda de sinapsis.</li><li><b>Células ependimarias:</b> tapizan los ventrículos.</li></ul><p>La <b>barrera hematoencefálica</b> son uniones estrechas entre las células de los capilares. Falta en el área postrema, la neurohipófisis, la eminencia media y la pineal.</p>`,v:['wm','apos','neuroh','tuber','pineal']},
{t:'Capas de la corteza',h:`<table><tr><th>Capa</th><th>Qué hace</th></tr><tr><td>I</td><td>Casi sin neuronas: conexiones</td></tr><tr><td>II y III</td><td>Hablan con otras áreas corticales; la III, también con el otro hemisferio</td></tr><tr><td>IV</td><td>Recibe del tálamo; gruesa en áreas sensitivas</td></tr><tr><td>V</td><td>Salida a estriado, tronco y médula; gruesa en la motora</td></tr><tr><td>VI</td><td>Devuelve señal al tálamo</td></tr></table><p>La <b>neocorteza</b> tiene seis capas; el <b>hipocampo</b> (arquicorteza) tiene tres. Brodmann numeró las áreas por esas diferencias en 1909.</p>`,v:['ctx29','ctx28','ctx45']},
{t:'Meninges y protección',h:`<p>De fuera a dentro: <b>duramadre</b> (dura, forma la hoz y la tienda), <b>aracnoides</b> (telaraña) y <b>piamadre</b> (pegada al cerebro). El líquido circula entre las dos últimas.</p><ul><li><b>Hematoma epidural:</b> arteria meníngea media; intervalo lúcido y forma de lente.</li><li><b>Hematoma subdural:</b> venas puente; ancianos y alcoholismo; forma de semiluna.</li><li><b>Hemorragia subaracnoidea:</b> aneurisma; «el peor dolor de cabeza de mi vida».</li><li><b>Meningitis:</b> fiebre, dolor de cabeza y rigidez de nuca.</li></ul>`,v:['hoz','tentorio','sss']},
{t:'Redes del cerebro',h:`<p>Ninguna función vive en un solo punto. En reposo, la corteza se organiza en siete grandes redes (Yeo, 2011). Actívalas en el modelo con el botón <b>Colores: redes</b>.</p><ul class="redes"></ul>`,v:[],redes:1},
{t:'Regla de los 4 del tronco',h:`<ul><li><b>4 pares en cada nivel:</b> III y IV en mesencéfalo (I y II por encima), V a VIII en protuberancia, IX a XII en bulbo.</li><li><b>4 motores en la línea media:</b> III, IV, VI y XII (los que dividen a 12, salvo I y II).</li><li><b>4 mediales que empiezan por M:</b> vía Motora, lemnisco Medial, fascículo longitudinal Medial y núcleo Motor.</li><li><b>4 laterales que empiezan por S:</b> eSpinocerebelosa, eSpinotalámica, núcleo Sensitivo del V y vía Simpática.</li></ul><p>El nervio dice la altura y las vías largas dicen si es medial o lateral: con eso se localiza la lesión.</p>`,v:['mesen','puente','bulbo','k3','k4','k6','k12']},
{t:'¿Derecho o izquierdo?',h:`<p>Cada hemisferio controla el lado contrario. El izquierdo domina el lenguaje en casi todos los diestros y en la mayoría de los zurdos; el derecho destaca en atención espacial, caras y entonación.</p><p>Pero no existen «personas de cerebro derecho»: los dos trabajan juntos en todo, unidos por el cuerpo calloso. Tampoco es cierto que usemos solo el 10 % del cerebro: se usa entero.</p>`,v:['ccr','ccg','ccc','cci','cce']}
];
export const REDES=[['#7b3f98','Visual','procesa lo que ves'],['#4f82b8','Somatomotora','siente y mueve el cuerpo; incluye la auditiva'],['#2f9e44','Atención dorsal','enfoca a propósito'],['#d65db1','Saliencia / atención ventral','detecta lo importante'],['#dfe6a3','Límbica','emoción y olfato'],['#ef8e2d','Frontoparietal','control y problemas nuevos'],['#d6455d','Por defecto','recuerdos, imaginación, pensar en uno mismo y en los demás']];
export const CASOS=[
['Hombre de 68 años: de repente no mueve el brazo derecho, se le cae la cara y habla con mucho esfuerzo, pero entiende.','acm','La cerebral media izquierda riega la corteza motora de cara y brazo y el área de Broca.',['aca','acp','abas']],
['Mujer que arrastra la pierna izquierda, con brazo casi normal y pérdida de iniciativa.','aca','La cerebral anterior derecha riega el lobulillo paracentral (pierna) y el cíngulo.',['acm','acp','pica']],
['Un paciente habla deprisa, con palabras inventadas, y no comprende órdenes.','ctx34','Afasia de Wernicke: temporal superior posterior del hemisferio dominante.',['ctx12','ctx26','ctx45']],
['Entiende y habla bien, pero es incapaz de repetir una frase.','tarc','Afasia de conducción: clásicamente el fascículo arqueado (y la corteza supramarginal vecina).',['tunc','trop','tcin']],
['Temblor de reposo en una mano, rigidez y pasos cortos.','sn','Párkinson: pérdida de neuronas dopaminérgicas de la sustancia negra.',['stn','cbden','rojo']],
['Sacudidas violentas e involuntarias del brazo derecho tras un pequeño infarto.','stn','Hemibalismo por lesión del núcleo subtalámico izquierdo.',['sn','putamen','tvl']],
['Alcohólico desnutrido que no retiene nada nuevo e inventa historias.','mamilar','Síndrome de Korsakoff: cuerpos mamilares y tálamo mediodorsal por falta de tiamina.',['amgb','habenula','hscn']],
['Pierde la visión de los dos lados, como si llevara anteojeras.','quiasma','Hemianopsia bitemporal: compresión del quiasma, casi siempre por un tumor hipofisario.',['nopt','topt','ctx45']],
['Orina diez litros al día y bebe sin parar; su glucosa es normal.','hson','Diabetes insípida central: falta vasopresina del núcleo supraóptico.',['harc','hvm','hscn']],
['No reconoce la cara de su mujer hasta que ella habla.','ctx21','Prosopagnosia: giro fusiforme.',['ctx34','ctx27','ctx38']],
['Solo se afeita media cara y choca con las puertas de la izquierda. Ve bien.','ctx26','Heminegligencia: parietal inferior derecho.',['ctx29','ctx12','ctx43']],
['Escribe una frase, pero después no puede leerla.','cce','Alexia sin agrafia: esplenio del cuerpo calloso y occipital izquierdo.',['ccg','cant','fornix']],
['Camina como si estuviera ebrio y se le pasa la mano al coger un vaso, lado derecho.','cb5','Ataxia y dismetría del mismo lado que la lesión cerebelosa.',['ctx29','putamen','tvpl']],
['Vértigo, ronquera, Horner y pérdida de dolor en la cara de un lado y el cuerpo del otro.','pica','Síndrome de Wallenberg: bulbo lateral.',['abas','acs','aca']],
['Totalmente consciente, pero solo puede mover los ojos hacia arriba y abajo.','abas','Síndrome de enclaustramiento por oclusión de la basilar en la protuberancia.',['aci','acp','pica']],
['Párpado caído, ojo hacia abajo y afuera y pupila dilatada, con dolor de cabeza súbito.','n3','Parálisis del III: pensar en aneurisma de la comunicante posterior.',['n4','n6','n7']],
['La lengua se desvía a la derecha al sacarla.','n12','Hipogloso derecho: la lengua apunta a la lesión.',['n10','n9','n7']],
['Se le cae toda la mitad de la cara y no puede arrugar la frente.','n7','Parálisis periférica del facial (Bell). Si arrugara la frente, sería central.',['n5','n3','n11']],
['Dos meses después de un ictus sufre un dolor quemante en medio cuerpo.','tvpl','Síndrome de dolor talámico (Dejerine-Roussy).',['tant','tmd','tpul']],
['Una persona no siente miedo ante amenazas ni lo reconoce en los demás.','amgb','Lesión bilateral de la amígdala.',['accumbens','dentado','septn']],
['Duerme a cualquier hora y se desploma al reírse.','hlat','Narcolepsia con cataplejía: faltan neuronas de orexina.',['hpre','pineal','harc']],
['Al mirar a la derecha, el ojo izquierdo no cruza la línea media. Mujer de 28 años.','tflm','Oftalmoplejía internuclear por esclerosis múltiple.',['tlem','tpcm','tesp']]
];
