-- Config (ModuleScript, en ReplicatedStorage > Compartido)
-- Todos los números del juego en un solo sitio.

local Config = {}

Config.NOMBRE_JUEGO = "MODO NPC" -- provisional: cámbialo cuando tengas nombre

-- Personajes
Config.NUM_NPCS = 50 -- en el lobby y en el modo práctica
Config.NPCS_EQUIPOS = 85 -- en partidas por equipos (museo de dos plantas)...
Config.NPCS_POR_LADRON = 5 -- ...más estos por cada ladrón (8 jugadores = unos 110)
Config.NUM_GUARDIAS = 13 -- como mucho uno por ruta (hay 13 rutas, 3 en la planta alta)

-- Velocidades (NPCs y jugador andan igual)
Config.VELOCIDAD_ANDAR = 6 -- paso de museo (los NPCs van entre 4,5 y 7)
Config.VELOCIDAD_CORRER = 15
Config.UMBRAL_CORRER = 10
Config.VELOCIDAD_GUARDIA_PATRULLA = 5.5
Config.VELOCIDAD_GUARDIA_SEGUIR = 6.5 -- cuando te sigue porque sospecha
Config.VELOCIDAD_GUARDIA_PERSECUCION = 17

-- Vista de los guardias
Config.VISION_DISTANCIA = 45
Config.VISION_ANGULO = 60 -- grados a cada lado
Config.DISTANCIA_CAPTURA = 4.5
Config.TIEMPO_PERDER_RASTRO = 6
Config.DISTANCIA_SEGUIR = 14 -- un guardia que sospecha te sigue a esta distancia (no se te echa encima)
Config.DISTANCIA_OBSERVAR = 20 -- a quién puede ponerse a observar un guardia

-- Partida por equipos (ladrones contra guardias, todos jugadores)
Config.CUENTA_ATRAS = 15 -- segundos en el lobby desde que alguien pulsa JUGAR
Config.TIEMPO_BRIEFING = 12 -- segundos para leer tu papel antes de empezar
Config.DETENCIONES = 3 -- detenciones de cada guardia; detener a un inocente gasta una
Config.DISTANCIA_DETENER = 7
Config.TIEMPO_PANICO = 15 -- lo que dura el pánico tras detener a un inocente
Config.TIEMPO_LIBERAR = 5 -- lo que tarda un ladrón en abrir la celda (mantener E)
Config.DISTANCIA_CELDA = 7

-- Partida
Config.TIEMPO_PARTIDA = 480 -- segundos (8 minutos)
Config.DISTANCIA_ACCION = 7 -- lo cerca que tienes que estar de un objetivo para usarlo
Config.DISTANCIA_ASIENTO = 6 -- lo cerca que tienes que estar de un asiento para sentarte con E

-- ¿Cuándo NO eres un NPC? Tiempos que delatan
Config.TIEMPO_PLANTADO = 6 -- quieto sin mirar nada
Config.TIEMPO_SIN_INTERES = 35 -- paseando sin pararte en ninguna obra
Config.TIEMPO_MIRAR_GUARDIA = 2 -- mirando fijamente a un guardia cercano
Config.TIEMPO_MIN_SEGUIR = 10 -- lo mínimo que un guardia te sigue antes de perder el interés
Config.DISTANCIA_VER_HUECO = 22 -- a qué distancia un guardia nota que falta una pieza
Config.DISTANCIA_VER_FALSO = 7 -- el cuadro falso solo se nota de cerca

-- Medidor de sospecha (puntos por segundo, de 0 a 100)
Config.SOSPECHA = {
	-- Suben si un guardia te ve haciendo algo que un NPC no haría
	correr = 25,
	saltar = 35,
	zonaProhibida = 40,
	cercaGuardia = 8,
	plantado = 10,
	zigzag = 18,
	mirarGuardia = 12,
	sinInteres = 6,
	foto = 40, -- hacer una foto delante de un guardia (robar o cambiar delante de uno = 100 al instante)
	observado = 2, -- multiplicador si el guardia te está observando o siguiendo a ti
	alerta = 1.5, -- multiplicador cuando el museo está en alerta (han notado un robo)
	-- Bajan
	normalVisto = -3,
	noVisto = -2.5,
	disimulando = -7, -- sentado, mirando una obra, leyendo una placa
	-- Umbrales
	investigar = 35, -- el guardia te sigue con la mirada y de sala en sala
	perseguir = 100, -- persecución
	calmarse = 15, -- el guardia pierde el interés (y como poco te sigue 10 s)
}

return Config
