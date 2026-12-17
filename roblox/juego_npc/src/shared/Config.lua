-- Config (ModuleScript) -> va en ReplicatedStorage
-- Todos los números del juego en un solo sitio para poder ajustarlos fácil.

local Config = {}

-- Cantidad de personajes
Config.NUM_NPCS = 25
Config.NUM_GUARDIAS = 2

-- Velocidades (los NPCs y los jugadores andan a la misma velocidad)
Config.VELOCIDAD_ANDAR = 8
Config.VELOCIDAD_CORRER = 16 -- con Shift
Config.UMBRAL_CORRER = 12 -- por encima de esto el guardia ve que corres
Config.VELOCIDAD_GUARDIA_PATRULLA = 7
Config.VELOCIDAD_GUARDIA_PERSECUCION = 17

-- Vista de los guardias
Config.VISION_DISTANCIA = 45 -- studs
Config.VISION_ANGULO = 60 -- grados a cada lado de donde mira
Config.DISTANCIA_CAPTURA = 4.5
Config.TIEMPO_PERDER_RASTRO = 6 -- segundos sin verte para dejar de perseguirte
Config.TIEMPO_REAPARECER = 6 -- segundos fuera tras ser expulsado

-- Medidor de sospecha (puntos por segundo, de 0 a 100)
Config.SOSPECHA = {
	-- Suben (solo si un guardia te está viendo)
	correr = 25,
	saltar = 35,
	zonaProhibida = 40,
	cercaGuardia = 10, -- pegado a menos de 6 studs de un guardia
	-- Bajan
	vistoNormal = -3, -- te ven pero no haces nada raro
	noVisto = -6, -- nadie te ve
	disimulando = -12, -- sentado en un banco o mirando un cuadro/estatua/mapa
	-- Umbrales
	investigar = 50, -- el guardia se acerca a mirarte ("?")
	perseguir = 100, -- el guardia corre a por ti ("!")
	calmarse = 30, -- por debajo, el guardia deja de investigarte
}

return Config
