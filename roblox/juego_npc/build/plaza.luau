-- plaza.luau: la plaza delante del museo (es el lobby) y la ciudad de fondo.
local K = require("kit")
local M = K.M
local rgb = K.rgb

return function(workspace)
	local plaza = K.modelo(workspace, "Plaza")
	local P = function(x, y, z)
		return Vector3.new(x, y, z)
	end
	local FACHADA = rgb(222, 212, 190)

	-- Terreno
	K.caja(plaza, "Cesped", -400, -1, -400, 400, 0, 400, rgb(90, 130, 70), M.Grass)
	K.caja(plaza, "Plaza", -75, 0, 62, 75, 0.2, 172, rgb(185, 180, 170), M.Pavement)
	for x = -70, 70, 10 do -- juntas del pavimento
		K.caja(plaza, "Junta", x - 0.1, 0.2, 62, x + 0.1, 0.22, 172, rgb(150, 145, 135), M.Pavement, { CanCollide = false })
	end

	-- Escalinata y pórtico
	K.caja(plaza, "Escalon", -32, 0, 61, 32, 1, 66, FACHADA, M.Limestone)
	K.caja(plaza, "Escalon", -34, 0, 66, 34, 0.5, 70, FACHADA, M.Limestone)
	for _, x in ipairs({ -26, -18, -10, 10, 18, 26 }) do
		K.columna(plaza, P(x, 1, 64), 22, 2.6, FACHADA, M.Limestone)
	end
	K.caja(plaza, "Entablamento", -30, 23, 61, 30, 26, 67, FACHADA, M.Limestone)
	for i = 0, 3 do -- frontón escalonado
		local w = 30 - i * 7.5
		K.caja(plaza, "Fronton", -w, 26 + i * 1.6, 61.5, w, 27.6 + i * 1.6, 66.5, FACHADA, M.Limestone)
	end
	K.cartel(plaza, "MUSEO DE LA CIUDAD", P(0, 24.5, 67.1), P(0, 0, 1), Vector3.new(40, 2.4, 0.2), FACHADA,
		rgb(70, 55, 40), Enum.Font.Garamond, { Material = M.Limestone })
	-- Puertas de cristal abiertas
	for _, x in ipairs({ -10.5, 10.5 }) do
		K.caja(plaza, "Puerta", x - 2.5, 1, 61.2, x + 2.5, 13, 61.6, rgb(200, 225, 235), M.Glass, { Transparency = 0.5 })
	end
	-- Pancartas
	for _, x in ipairs({ -50, 50, -75, 75 }) do
		local banda = K.cartel(plaza, "EL DIAMANTE\nAZUL\n\nEXPOSICIÓN", P(x, 13, 62.2), P(0, 0, 1), Vector3.new(7, 16, 0.2),
			rgb(20, 45, 110), rgb(220, 235, 255), Enum.Font.GothamBlack)
		banda.Material = M.Fabric
		K.caja(plaza, "Barra", x - 4, 21, 62, x + 4, 21.4, 62.6, K.ORO, M.Metal)
	end
	-- Pilastras y ventanas de la fachada
	for _, s in ipairs({ -1, 1 }) do
		for _, x in ipairs({ 36, 64, 89 }) do
			K.caja(plaza, "Pilastra", s * x - 1, 1, 62, s * x + 1, 22.5, 63, rgb(232, 224, 205), M.Limestone)
		end
		for _, x in ipairs({ 41, 59, 82 }) do
			K.caja(plaza, "Ventana", s * x - 2.5, 7, 62, s * x + 2.5, 16, 62.3, rgb(40, 50, 65), M.Glass, { Transparency = 0.1 })
			K.caja(plaza, "Repisa", s * x - 3, 6.4, 62, s * x + 3, 7, 63, rgb(232, 224, 205), M.Limestone)
			K.caja(plaza, "Dintel", s * x - 3, 16, 62, s * x + 3, 17, 63, rgb(232, 224, 205), M.Limestone)
		end
	end
	K.caja(plaza, "Zocalo", -92, 0, 62, 92, 2, 63.2, rgb(200, 190, 170), M.Limestone)

	-- Apliques de la fachada
	for _, x in ipairs({ -40, -62, 40, 62, -85, 85 }) do
		local a = K.parte(plaza, "Aplique", CFrame.new(P(x, 9, 62)), Vector3.new(1, 1.6, 0.8), rgb(255, 230, 170), M.Neon)
		K.luz(a, 1.5, 18, rgb(255, 210, 150))
	end

	-- Fuente
	local fuente = K.modelo(plaza, "Fuente")
	local cf = P(0, 0.2, 115)
	K.cilindro(fuente, "Pila", cf + P(0, 0.9, 0), 1.8, 26, rgb(200, 195, 185), M.Marble)
	K.cilindro(fuente, "Agua", cf + P(0, 1.6, 0), 0.4, 24, rgb(60, 140, 190), M.Glass, { Transparency = 0.35, CanCollide = false })
	K.cilindro(fuente, "Pilar", cf + P(0, 3.5, 0), 4, 3, rgb(200, 195, 185), M.Marble)
	K.cilindro(fuente, "Copa", cf + P(0, 5.8, 0), 0.8, 9, rgb(200, 195, 185), M.Marble)
	K.cilindro(fuente, "AguaCopa", cf + P(0, 6.2, 0), 0.3, 8, rgb(70, 150, 200), M.Glass, { Transparency = 0.35, CanCollide = false })
	local surtidor = K.bola(fuente, "Surtidor", cf + P(0, 7.2, 0), 1.2, rgb(200, 195, 185), M.Marble)
	local chorro = Instance.new("ParticleEmitter")
	chorro.Rate = 60
	chorro.Speed = NumberRange.new(14, 16)
	chorro.Lifetime = NumberRange.new(1.2, 1.5)
	chorro.SpreadAngle = Vector2.new(12, 12)
	chorro.Acceleration = Vector3.new(0, -30, 0)
	chorro.Size = NumberSequence.new(0.35)
	chorro.Transparency = NumberSequence.new(0.3)
	chorro.Color = ColorSequence.new(rgb(200, 230, 255))
	chorro.EmissionDirection = Enum.NormalId.Top
	chorro.Parent = surtidor
	local luzFuente = K.parte(fuente, "LuzFuente", CFrame.new(cf + P(0, 1.9, 0)), Vector3.new(1, 0.2, 1), rgb(160, 210, 255),
		M.Neon, { CanCollide = false })
	K.luz(luzFuente, 2, 22, rgb(150, 200, 255))

	-- Bancos mirando a la fuente
	for i = 0, 5 do
		local a = i / 6 * math.pi * 2 + math.pi / 6
		local pos = cf + P(math.cos(a) * 21, -0.2, math.sin(a) * 21)
		K.sofa(plaza, CFrame.lookAt(pos, cf), 3, rgb(90, 60, 40), true)
	end

	-- Árboles, farolas y parterres
	local function arbol(pos, alto)
		local m = K.modelo(plaza, "Arbol")
		K.cilindro(m, "Tronco", pos + P(0, alto / 2, 0), alto, 1.4, rgb(90, 65, 45), M.Wood)
		for i = 1, 6 do
			local a = i * 1.05
			K.bola(m, "Copa", pos + P(math.cos(a) * 2.5, alto + K.real(-1, 1.5), math.sin(a) * 2.5), K.real(5, 7),
				K.elegir({ rgb(60, 110, 50), rgb(75, 125, 55), rgb(50, 95, 45) }), M.Grass, { CanCollide = false })
		end
		K.bola(m, "Copa", pos + P(0, alto + 2.5, 0), 7, rgb(70, 120, 55), M.Grass, { CanCollide = false })
		K.cilindro(m, "Alcorque", pos + P(0, 0.3, 0), 0.2, 4, rgb(70, 50, 35), M.Ground)
	end
	local function farola(pos)
		local m = K.modelo(plaza, "Farola")
		K.cilindro(m, "Poste", pos + P(0, 5, 0), 10, 0.5, rgb(35, 35, 40), M.Metal)
		K.cilindro(m, "Base", pos + P(0, 0.5, 0), 1, 1.2, rgb(35, 35, 40), M.Metal)
		local farol = K.parte(m, "Farol", CFrame.new(pos + P(0, 10.6, 0)), Vector3.new(1.4, 1.6, 1.4), rgb(255, 225, 160), M.Neon)
		K.parte(m, "Tapa", CFrame.new(pos + P(0, 11.6, 0)), Vector3.new(2, 0.4, 2), rgb(35, 35, 40), M.Metal)
		K.luz(farol, 1.8, 26, rgb(255, 210, 150), false)
	end
	for z = 82, 162, 20 do
		arbol(P(-62, 0.2, z), 9)
		arbol(P(62, 0.2, z), 9)
		farola(P(-40, 0.2, z + 10))
		farola(P(40, 0.2, z + 10))
	end
	for _, x in ipairs({ -48, 48 }) do
		K.caja(plaza, "Parterre", x - 10, 0.2, 72, x + 10, 1.2, 78, rgb(130, 120, 110), M.Brick)
		K.caja(plaza, "Tierra", x - 9.5, 1.2, 72.5, x + 9.5, 1.3, 77.5, rgb(70, 50, 35), M.Ground)
		for i = 0, 12 do
			K.bola(plaza, "Flor", P(x - 9 + i * 1.5, 1.8, 75 + K.real(-1.5, 1.5)), 1.2,
				K.elegir({ rgb(230, 60, 80), rgb(250, 200, 60), rgb(240, 240, 250), rgb(180, 90, 200) }), M.Grass,
				{ CanCollide = false })
		end
	end
	-- Setos alrededor de la plaza
	K.caja(plaza, "Seto", -76, 0, 62, -72, 3, 172, rgb(55, 100, 45), M.Grass)
	K.caja(plaza, "Seto", 72, 0, 62, 76, 3, 172, rgb(55, 100, 45), M.Grass)

	-- Calle y ciudad de fondo
	K.caja(plaza, "Acera", -400, 0, 172, 400, 0.4, 178, rgb(170, 165, 160), M.Concrete)
	K.caja(plaza, "Calle", -400, 0, 178, 400, 0.15, 202, rgb(45, 45, 50), M.Asphalt)
	for x = -390, 390, 14 do
		K.caja(plaza, "Linea", x, 0.15, 189.7, x + 7, 0.17, 190.3, rgb(240, 240, 240), M.SmoothPlastic, { CanCollide = false })
	end
	K.caja(plaza, "Acera", -400, 0, 202, 400, 0.4, 208, rgb(170, 165, 160), M.Concrete)
	local x = -180
	while x < 180 do
		local ancho = K.real(22, 36)
		local alto = K.real(30, 80)
		local color = K.elegir({ rgb(190, 170, 150), rgb(150, 140, 135), rgb(200, 190, 175), rgb(120, 110, 105),
			rgb(170, 120, 100) })
		K.caja(plaza, "Edificio", x, 0, 210, x + ancho, alto, 240, color, M.Concrete)
		for fy = 8, alto - 6, 8 do
			for fx = x + 3, x + ancho - 4, 6 do
				local encendida = K.real(0, 1) < 0.45
				K.caja(plaza, "Ventana", fx, fy, 209.8, fx + 2.5, fy + 3.5, 210, encendida and rgb(255, 215, 140) or rgb(60, 70, 90),
					encendida and M.Neon or M.Glass)
			end
		end
		x += ancho + K.real(2, 6)
	end

	-- Puntos para la cámara del lobby y el sitio donde esperan los jugadores
	K.marcador("CamLobby1", CFrame.lookAt(P(22, 10, 146), P(0, 14, 62)))
	K.marcador("CamLobby2", CFrame.lookAt(P(-26, 5, 138), P(0, 6, 115)))
	K.marcador("CamLobby3", CFrame.lookAt(P(0, 45, 200), P(0, 8, 80)))
	K.marcador("LobbySpawn", CFrame.new(P(0, 3, 158)))
	local spawn = K.parte(plaza, "SpawnLocation", CFrame.new(P(0, 0.3, 158)), Vector3.new(6, 0.2, 6), rgb(185, 180, 170),
		M.Pavement, { Clase = "SpawnLocation", Transparency = 1, CanCollide = false, Duration = 0, Neutral = true })
	return plaza
end
