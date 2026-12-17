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
Config.VELOCIDAD_GUARDIA_PATRULLA = 7
Config.VELOCIDAD_GUARDIA_PERSECUCION = 17

-- Vista de guardias y cámaras
Config.VISION_DISTANCIA = 45
Config.VISION_ANGULO = 60 -- grados a cada lado
Config.CAMARA_DISTANCIA = 60
Config.CAMARA_ANGULO = 28
Config.DISTANCIA_CAPTURA = 4.5
Config.TIEMPO_PERDER_RASTRO = 6

-- Partida
Config.TIEMPO_PARTIDA = 480 -- segundos (8 minutos)
Config.DISTANCIA_ACCION = 7 -- lo cerca que tienes que estar de un objetivo para usarlo

-- Medidor de sospecha (puntos por segundo, de 0 a 100)
Config.SOSPECHA = {
	-- Suben si te ve un guardia o una cámara
	correr = 25,
	saltar = 35,
	zonaProhibida = 40,
	cercaGuardia = 10,
	robar = 80, -- robar o cambiar un cuadro delante de alguien
	foto = 40, -- hacer una foto delante de alguien
	-- Bajan
	vistoNormal = -3,
	noVisto = -6,
	disimulando = -12, -- sentado o mirando una obra
	-- Umbrales
	investigar = 50,
	perseguir = 100,
	calmarse = 30,
}

return Config
