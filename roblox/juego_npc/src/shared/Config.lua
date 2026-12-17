-- Config (ModuleScript, en ReplicatedStorage > Compartido)
-- Todos los números del juego en un solo sitio.

local Config = {}

Config.NOMBRE_JUEGO = "MODO NPC" -- provisional: cámbialo cuando tengas nombre

-- Personajes
Config.NUM_NPCS = 40
Config.NUM_GUARDIAS = 10 -- como mucho uno por ruta (hay 10 rutas)

-- Velocidades (NPCs y jugador andan igual)
Config.VELOCIDAD_ANDAR = 8
Config.VELOCIDAD_CORRER = 16
Config.UMBRAL_CORRER = 12
Config.VELOCIDAD_GUARDIA_PATRULLA = 6.5
Config.VELOCIDAD_GUARDIA_SEGUIR = 7.5 -- cuando te sigue porque sospecha
Config.VELOCIDAD_GUARDIA_PERSECUCION = 17

-- Vista de los guardias
Config.VISION_DISTANCIA = 45
Config.VISION_ANGULO = 60 -- grados a cada lado
Config.DISTANCIA_CAPTURA = 4.5
Config.TIEMPO_PERDER_RASTRO = 6
Config.DISTANCIA_SEGUIR = 7 -- a qué distancia se te pega un guardia que sospecha
Config.DISTANCIA_OBSERVAR = 20 -- a quién puede ponerse a observar un guardia

-- Partida
Config.TIEMPO_PARTIDA = 480 -- segundos (8 minutos)
Config.DISTANCIA_ACCION = 7 -- lo cerca que tienes que estar de un objetivo para usarlo
Config.DISTANCIA_ASIENTO = 6 -- lo cerca que tienes que estar de un asiento para sentarte con E

-- ¿Cuándo NO eres un NPC? Tiempos que delatan
Config.TIEMPO_PLANTADO = 6 -- quieto sin mirar nada
Config.TIEMPO_SIN_INTERES = 45 -- paseando sin pararte en ninguna obra
Config.TIEMPO_MIRAR_GUARDIA = 2 -- mirando fijamente a un guardia cercano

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
	observado = 2, -- multiplicador si el guardia te está observando a ti
	-- Bajan
	normalVisto = -3,
	noVisto = -5,
	disimulando = -11, -- sentado, mirando una obra, leyendo una placa
	-- Umbrales
	investigar = 45, -- el guardia se te acerca y te sigue
	perseguir = 100, -- persecución
	calmarse = 25, -- el guardia pierde el interés
}

return Config
