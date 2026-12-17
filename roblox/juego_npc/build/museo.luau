-- museo.luau: construye el museo (9 salas) y todos sus puntos de juego.
local K = require("kit")
local M = K.M
local rgb = K.rgb

local Y = 1 -- altura del suelo
local H = 22 -- altura de las paredes
local TECHO = Y + H
local Y2 = TECHO + 1.6 -- suelo de la planta alta
local H2 = 16 -- altura de las paredes de arriba
local TECHO2 = Y2 + H2

return function(workspace)
	local museo = K.modelo(workspace, "Museo")
	local P = function(x, y, z)
		return Vector3.new(x, y, z)
	end

	---------------------------------------------------------------------------
	-- Salas
	---------------------------------------------------------------------------
	local SALAS = {
		{ id = "Seguridad", nombre = "Seguridad", x1 = 70, z1 = -100, x2 = 90, z2 = -80,
			pared = rgb(170, 175, 180), suelo = rgb(90, 95, 100), mat = M.Carpet, sinSuelo = true, sinTecho = true },
		{ id = "Egipto", nombre = "Antiguo Egipto", x1 = -90, z1 = -100, x2 = -30, z2 = -40,
			pared = rgb(196, 160, 105), suelo = rgb(205, 175, 125), mat = M.Sandstone, luz = rgb(255, 210, 150) },
		{ id = "Joyas", nombre = "Sala de las Joyas", x1 = -30, z1 = -100, x2 = 30, z2 = -40,
			pared = rgb(28, 32, 58), suelo = rgb(35, 35, 42), mat = M.Slate, luz = rgb(200, 215, 255), brillo = 0.5 },
		{ id = "Paisajes", nombre = "Paisajes", x1 = 30, z1 = -100, x2 = 90, z2 = -40,
			pared = rgb(118, 140, 115), suelo = rgb(165, 125, 85), mat = M.WoodPlanks },
		{ id = "Galeria", nombre = "Galería Clásica", x1 = -90, z1 = -40, x2 = -30, z2 = 20,
			pared = rgb(122, 32, 38), suelo = rgb(115, 75, 48), mat = M.WoodPlanks },
		{ id = "Salon", nombre = "Gran Salón", x1 = -30, z1 = -40, x2 = 30, z2 = 20,
			pared = rgb(205, 192, 168), suelo = rgb(220, 215, 205), mat = M.Marble, atrio = true },
		{ id = "Moderno", nombre = "Arte Moderno", x1 = 30, z1 = -40, x2 = 90, z2 = 20,
			pared = rgb(246, 246, 244), suelo = rgb(200, 200, 198), mat = M.Concrete },
		{ id = "Cafeteria", nombre = "Cafetería", x1 = -90, z1 = 20, x2 = -30, z2 = 60,
			pared = rgb(228, 200, 160), suelo = rgb(225, 220, 210), mat = M.CeramicTiles, luz = rgb(255, 220, 170) },
		{ id = "Vestibulo", nombre = "Vestíbulo", x1 = -30, z1 = 20, x2 = 30, z2 = 60,
			pared = rgb(236, 226, 205), suelo = rgb(235, 232, 225), mat = M.Marble, sinLuces = true },
		{ id = "Escultura", nombre = "Escultura", x1 = 30, z1 = 20, x2 = 90, z2 = 60,
			pared = rgb(150, 160, 178), suelo = rgb(238, 238, 236), mat = M.Marble },
	}
	-- Planta alta: 5 salas nuevas alrededor del Gran Salón, que pasa a ser un atrio de doble altura
	local SALAS2 = {
		{ id = "Retratos", nombre = "Retratos", x1 = -90, z1 = -100, x2 = -30, z2 = -40,
			pared = rgb(52, 62, 88), suelo = rgb(120, 80, 50), mat = M.WoodPlanks },
		{ id = "Renacimiento", nombre = "Renacimiento", x1 = -30, z1 = -100, x2 = 30, z2 = -40,
			pared = rgb(38, 72, 58), suelo = rgb(215, 205, 185), mat = M.Marble, luz = rgb(255, 225, 180) },
		{ id = "Impresionismo", nombre = "Impresionismo", x1 = 30, z1 = -100, x2 = 90, z2 = -40,
			pared = rgb(160, 185, 200), suelo = rgb(190, 150, 105), mat = M.WoodPlanks },
		{ id = "Grabados", nombre = "Dibujos y Grabados", x1 = -90, z1 = -40, x2 = -30, z2 = 20,
			pared = rgb(225, 214, 190), suelo = rgb(95, 65, 45), mat = M.WoodPlanks, luz = rgb(255, 230, 190), brillo = 0.7 },
		{ id = "Fotografia", nombre = "Fotografía", x1 = 30, z1 = -40, x2 = 90, z2 = 20,
			pared = rgb(48, 48, 52), suelo = rgb(170, 170, 168), mat = M.Concrete, luz = rgb(235, 240, 255) },
		{ id = "Atrio", nombre = "Gran Salón", x1 = -30, z1 = -40, x2 = 30, z2 = 20, pared = rgb(205, 192, 168), atrio = true },
	}
	local FACHADA = rgb(222, 212, 190)

	-- Nivel en el que se está construyendo (las utilidades de abajo lo usan)
	local BAJA = { y = Y, base = Y, techo = TECHO, salas = SALAS, cx = { -90, -30, 30, 70, 90 },
		cz = { -100, -80, -40, 20, 60 }, cuadro = 9, puerta = 13 }
	local ALTA = { y = Y2, base = TECHO, techo = TECHO2, salas = SALAS2, cx = { -90, -30, 30, 90 },
		cz = { -100, -40, 20 }, cuadro = 7.5, puerta = 11 }
	local NV = BAJA

	local function salaEn(x, z)
		for _, s in ipairs(NV.salas) do
			if x > s.x1 and x < s.x2 and z > s.z1 and z < s.z2 then
				return s
			end
		end
		return nil
	end

	for _, s in ipairs(SALAS) do
		if not s.sinSuelo then
			K.caja(museo, "Suelo", s.x1, 0, s.z1, s.x2, Y, s.z2, s.suelo, s.mat)
		end
		-- El Gran Salón (atrio) no tiene techo aquí: sube hasta el tejado de la planta alta
		if not s.sinTecho and not s.atrio then
			K.caja(museo, "Techo", s.x1, TECHO, s.z1, s.x2, TECHO + 1, s.z2, rgb(245, 243, 238))
		end
		if not s.sinLuces and not s.sinTecho and not s.atrio then
			for x = s.x1 + 10, s.x2 - 5, 20 do
				for z = s.z1 + 10, s.z2 - 5, 20 do
					local l = K.lamparaTecho(museo, P(x, TECHO - 0.15, z), s.brillo or 0.9, 34)
					l:FindFirstChildOfClass("PointLight").Color = s.luz or rgb(255, 240, 215)
				end
			end
		end
	end

	---------------------------------------------------------------------------
	-- Paredes con puertas (cada cara se pinta del color de su sala)
	---------------------------------------------------------------------------
	local ZOCALO = rgb(60, 45, 35)

	local function cajaEje(eje, a, b, c, d, y1, y2, color, mat, nombre, props)
		if eje == "x" then
			return K.caja(museo, nombre, a, y1, c, b, y2, d, color, mat, props)
		end
		return K.caja(museo, nombre, c, y1, a, d, y2, b, color, mat, props)
	end

	local function ladoSala(eje, fijo, medio, signo)
		if eje == "x" then
			return salaEn(medio, fijo + signo * 2)
		end
		return salaEn(fijo + signo * 2, medio)
	end

	-- Un tramo macizo de pared entre 'a' y 'b' (desde y1 hasta y2)
	local function tramo(eje, fijo, a, b, y1, y2, conZocalo)
		local cortes = eje == "x" and NV.cx or NV.cz
		local puntos = { a }
		for _, c in ipairs(cortes) do
			if c > a and c < b then
				table.insert(puntos, c)
			end
		end
		table.insert(puntos, b)
		for i = 1, #puntos - 1 do
			local p1, p2 = puntos[i], puntos[i + 1]
			local medio = (p1 + p2) / 2
			for _, signo in ipairs({ -1, 1 }) do
				local sala = ladoSala(eje, fijo, medio, signo)
				local color = sala and sala.pared or FACHADA
				local mat = sala and M.SmoothPlastic or M.Limestone
				local c1, c2 = fijo, fijo + signo
				cajaEje(eje, p1, p2, math.min(c1, c2), math.max(c1, c2), y1, y2, color, mat, "Pared")
				if sala and conZocalo and not (sala.atrio and NV == ALTA) then
					local cara = fijo + signo
					cajaEje(eje, p1, p2, math.min(cara, cara + signo * 0.3), math.max(cara, cara + signo * 0.3), NV.y, NV.y + 1.2,
						ZOCALO, M.Wood, "Zocalo")
					cajaEje(eje, p1, p2, math.min(cara, cara + signo * 0.4), math.max(cara, cara + signo * 0.4), NV.techo - 0.8,
						NV.techo, rgb(250, 248, 240), M.SmoothPlastic, "Moldura")
				end
			end
		end
	end

	local function muro(eje, fijo, desde, hasta, puertas, altoPuerta)
		altoPuerta = altoPuerta or NV.puerta
		puertas = puertas or {}
		table.sort(puertas, function(p, q)
			return p[1] < q[1]
		end)
		local cursor = desde
		for _, pu in ipairs(puertas) do
			local a, b = pu[1] - pu[2] / 2, pu[1] + pu[2] / 2
			tramo(eje, fijo, cursor, a, NV.base, NV.techo, true)
			tramo(eje, fijo, a, b, NV.y + altoPuerta, NV.techo, false)
			-- Marco de la puerta
			for _, signo in ipairs({ -1, 1 }) do
				local cara = fijo + signo
				local c1, c2 = math.min(cara, cara + signo * 0.4), math.max(cara, cara + signo * 0.4)
				cajaEje(eje, a - 0.8, a, c1, c2, NV.y, NV.y + altoPuerta + 0.8, rgb(90, 65, 45), M.Wood, "MarcoPuerta")
				cajaEje(eje, b, b + 0.8, c1, c2, NV.y, NV.y + altoPuerta + 0.8, rgb(90, 65, 45), M.Wood, "MarcoPuerta")
				cajaEje(eje, a - 0.8, b + 0.8, c1, c2, NV.y + altoPuerta, NV.y + altoPuerta + 0.8, rgb(90, 65, 45), M.Wood,
					"MarcoPuerta")
			end
			cursor = b
		end
		tramo(eje, fijo, cursor, hasta, NV.base, NV.techo, true)
	end

	muro("x", -100, -91, 91)
	muro("x", -40, -90, 90, { { -60, 12 }, { 0, 14 }, { 60, 12 } })
	muro("x", 20, -90, 90, { { -60, 12 }, { 0, 20 }, { 60, 12 } })
	muro("x", 60, -91, 91, { { 0, 16 } })
	muro("z", -90, -100, 60)
	muro("z", 90, -100, 60)
	muro("z", -30, -100, 60, { { 2, 12 }, { 40, 12 } })
	muro("z", 30, -100, 60, { { 2, 12 }, { 40, 12 } })
	muro("z", 70, -100, -80)
	muro("x", -80, 70, 90, { { 80, 8 } }, 10)

	-- Cornisa y tejado exterior de la parte baja (la franja sur: cafetería, vestíbulo y escultura)
	K.caja(museo, "Tejado", -92, TECHO + 1, 21, 92, TECHO + 1.6, 62, rgb(120, 110, 100), M.Slate)
	K.caja(museo, "Cornisa", -92.5, TECHO - 0.5, 61, 92.5, TECHO + 1.2, 62.5, FACHADA, M.Limestone)
	K.caja(museo, "Cornisa", -92.5, TECHO - 0.5, 21, -91, TECHO + 1.2, 62.5, FACHADA, M.Limestone)
	K.caja(museo, "Cornisa", 91, TECHO - 0.5, 21, 92.5, TECHO + 1.2, 62.5, FACHADA, M.Limestone)
	-- Imposta: la moldura que separa las dos plantas por fuera
	K.caja(museo, "Imposta", -91.6, TECHO - 0.3, -101.6, 91.6, Y2 + 0.4, -100.9, FACHADA, M.Limestone)
	K.caja(museo, "Imposta", -91.6, TECHO - 0.3, -101.6, -90.9, Y2 + 0.4, 21, FACHADA, M.Limestone)
	K.caja(museo, "Imposta", 90.9, TECHO - 0.3, -101.6, 91.6, Y2 + 0.4, 21, FACHADA, M.Limestone)

	---------------------------------------------------------------------------
	-- Utilidades para colgar cuadros y crear puntos
	---------------------------------------------------------------------------
	local TITULOS_A = { "Atardecer", "Retrato", "Composición", "Noche", "El puerto", "Jardín", "La dama", "Bodegón",
		"Tormenta", "Campos", "El viajero", "Marina", "Invierno", "La fuente", "El músico", "Amanecer" }
	local TITULOS_B = { "en azul", "de otoño", "n.º 7", "sobre el río", "con frutas", "dorado", "en silencio", "del norte",
		"y la luna", "en rojo", "de la costa", "n.º 12", "al alba", "con sombrero" }
	local AUTORES = { "A. Morell, 1887", "L. Varga, 1902", "C. Ibarra, 1756", "M. Ostrova, 1931", "J. Delacroix-Ruiz, 1840",
		"E. Lindqvist, 1915", "R. Abad, 1968", "T. Nakamura, 1979", "P. Serrano, 1821", "H. Weber, 1899" }

	local function titulo()
		return K.elegir(TITULOS_A) .. " " .. K.elegir(TITULOS_B)
	end

	local function cara(sala, pared, a)
		local y = NV.y + NV.cuadro
		if pared == "N" then
			return P(a, y, sala.z1 + 1), P(0, 0, 1)
		elseif pared == "S" then
			return P(a, y, sala.z2 - 1), P(0, 0, -1)
		elseif pared == "O" then
			return P(sala.x1 + 1, y, a), P(1, 0, 0)
		end
		return P(sala.x2 - 1, y, a), P(-1, 0, 0)
	end

	local function sala(id)
		for _, lista in ipairs({ SALAS, SALAS2 }) do
			for _, s in ipairs(lista) do
				if s.id == id then
					return s
				end
			end
		end
		error("sala " .. id)
	end

	-- Cuelga un cuadro y crea el punto donde la gente se para a mirarlo
	-- 'centro' está en la superficie de la pared (o del panel) y 'normal' sale de ella
	local function colgarEn(id, centro, normal, ancho, alto, estilos, nombre, colorMarco)
		local t = nombre or titulo()
		local _, lienzo, placa = K.cuadro(museo, centro, normal, ancho, alto, K.elegir(estilos), t, K.elegir(AUTORES), colorMarco)
		local de_pie = centro + normal * 7
		local punto = K.punto("Cuadro", P(de_pie.X, NV.y, de_pie.Z), centro, id)
		punto:SetAttribute("Titulo", t)
		if placa then -- punto para acercarse a leer la placa
			local pp = placa.CFrame.Position
			local lectura = pp + normal * 3.5
			K.punto("Placa", P(lectura.X, NV.y, lectura.Z), pp, id)
		end
		return punto, lienzo, t
	end

	local function colgar(id, pared, a, ancho, alto, estilos, nombre, colorMarco)
		local centro, normal = cara(sala(id), pared, a)
		return colgarEn(id, centro, normal, ancho, alto, estilos, nombre, colorMarco)
	end

	local function sentarseEn(asientos, id)
		for _, a in ipairs(asientos) do
			local delante = (a.CFrame * CFrame.new(0, 0, -2.4)).Position
			K.punto("Asiento", P(delante.X, NV.y, delante.Z), (a.CFrame * CFrame.new(0, 0, -10)).Position, id, a)
		end
	end

	local function mirarA(tipo, x, z, objetivo, id)
		K.punto(tipo, P(x, NV.y, z), objetivo, id)
	end

	local CLASICO = { "paisaje", "retrato", "bodegon", "marina", "noche" }
	local MODERNO = { "abstracto", "geometrico" }
	local PAISAJE = { "paisaje", "marina", "noche" }

	local cuadrosFoto = {} -- cuadros que pueden salir en la misión de fotos

	---------------------------------------------------------------------------
	-- VESTÍBULO (entrada)
	---------------------------------------------------------------------------
	do
		local s = sala("Vestibulo")
		-- Suelo ajedrezado
		for i = 0, 9 do
			for j = 0, 6 do
				if (i + j) % 2 == 0 then
					K.caja(museo, "Baldosa", -30 + i * 6, Y, 20 + j * 6, -24 + i * 6, Y + 0.04, math.min(26 + j * 6, 60),
						rgb(70, 70, 75), M.Marble, { CanCollide = false })
				end
			end
		end
		K.alfombra(museo, -5, 22, 5, 59, Y + 0.05, rgb(150, 25, 35), rgb(196, 160, 82))
		for _, x in ipairs({ -13, 13 }) do
			for _, z in ipairs({ 28, 50 }) do
				K.columna(museo, P(x, Y, z), H, 2.6)
			end
		end
		K.arana(museo, P(0, TECHO - 6, 32))
		K.arana(museo, P(0, TECHO - 6, 48))
		for _, x in ipairs({ -22, 22 }) do
			K.lamparaTecho(museo, P(x, TECHO - 0.15, 40), 0.8, 30)
		end

		-- Mostrador de información
		local mostrador = K.modelo(museo, "Informacion")
		K.caja(mostrador, "Mostrador", -26, Y, 27, -18, Y + 3.6, 33, rgb(240, 238, 232), M.Marble)
		K.caja(mostrador, "Encimera", -26.3, Y + 3.6, 26.7, -17.7, Y + 3.9, 33.3, rgb(60, 45, 35), M.Wood)
		K.cartel(museo, "INFORMACIÓN", P(-17.6, Y + 2, 30), P(1, 0, 0), Vector3.new(5, 1.2, 0.2), rgb(30, 40, 70))
		mirarA("Mostrador", -14, 30, P(-20, Y + 4, 30), "Vestibulo")

		-- Taquilla
		local taquilla = K.modelo(museo, "Taquilla")
		K.caja(taquilla, "Mostrador", 18, Y, 27, 26, Y + 3.6, 33, rgb(240, 238, 232), M.Marble)
		K.caja(taquilla, "Encimera", 17.7, Y + 3.6, 26.7, 26.3, Y + 3.9, 33.3, rgb(60, 45, 35), M.Wood)
		K.caja(taquilla, "Cristal", 18, Y + 3.9, 29.8, 26, Y + 8, 30.2, rgb(200, 230, 240), M.Glass, { Transparency = 0.7 })
		K.cartel(museo, "ENTRADAS", P(17.6, Y + 2, 30), P(-1, 0, 0), Vector3.new(5, 1.2, 0.2), rgb(120, 20, 30))
		mirarA("Taquilla", 14, 30, P(20, Y + 4, 30), "Vestibulo")

		-- Sofás y plantas
		local _, a1 = K.sofa(museo, CFrame.lookAt(P(-22, Y, 46), P(0, Y, 46)), 3, rgb(40, 60, 90), true)
		local _, a2 = K.sofa(museo, CFrame.lookAt(P(22, Y, 46), P(0, Y, 46)), 3, rgb(40, 60, 90), true)
		sentarseEn(a1, "Vestibulo")
		sentarseEn(a2, "Vestibulo")
		for _, p in ipairs({ P(-11, Y, 57), P(11, Y, 57), P(-27, Y, 23), P(27, Y, 23), P(-27, Y, 57), P(27, Y, 57) }) do
			K.planta(museo, p, 6, "blanca")
		end

		-- Mapa y carteles
		K.cartel(museo, "MAPA DEL MUSEO\n\nPLANTA ALTA (escaleras del Gran Salón)\nRetratos · Renacimiento · Impresionismo\nGrabados · Fotografía\n\nPLANTA BAJA\nEgipto · Joyas · Paisajes\nGalería · Gran Salón · Moderno\nCafetería · Vestíbulo · Escultura",
			P(-8, Y + 4.5, 40), P(1, 0, 0), Vector3.new(6, 7, 0.3), rgb(25, 45, 90))
		K.parte(museo, "PieMapa", CFrame.new(P(-8.2, Y + 1, 40)), Vector3.new(0.6, 2, 4), rgb(40, 40, 40), M.Metal)
		mirarA("Mapa", -4, 40, P(-8, Y + 4, 40), "Vestibulo")
		K.cartel(museo, "EXPOSICIÓN TEMPORAL\nEL DIAMANTE AZUL", P(-20, Y + 12, 21.1), P(0, 0, 1), Vector3.new(12, 6, 0.2),
			rgb(15, 35, 90), rgb(200, 225, 255), Enum.Font.GothamBlack)
		K.cartel(museo, "ARTE DE TODAS LAS ÉPOCAS", P(20, Y + 12, 21.1), P(0, 0, 1), Vector3.new(12, 6, 0.2),
			rgb(120, 25, 35), rgb(255, 240, 220), Enum.Font.GothamBlack)
		K.cartel(museo, "GRAN SALÓN", P(0, Y + 15, 20.9), P(0, 0, 1), Vector3.new(10, 1.6, 0.2), rgb(30, 30, 30))
		K.cartel(museo, "CAFETERÍA", P(-28.9, Y + 15, 40), P(1, 0, 0), Vector3.new(8, 1.6, 0.2), rgb(30, 30, 30))
		K.cartel(museo, "ESCULTURA", P(28.9, Y + 15, 40), P(-1, 0, 0), Vector3.new(8, 1.6, 0.2), rgb(30, 30, 30))

		K.marcador("EntradaMuseo", CFrame.lookAt(P(0, Y + 3, 54), P(0, Y + 3, 40)))
		local salida = K.invisible(K.juego.Marcadores, "Salida", CFrame.new(P(0, Y + 5, 57)), Vector3.new(16, 10, 7))
		salida:SetAttribute("Nota", "Zona de salida: con la misión hecha, llega aquí para ganar")
	end

	---------------------------------------------------------------------------
	-- GRAN SALÓN (dinosaurio)
	---------------------------------------------------------------------------
	do
		K.caja(museo, "Plataforma", -24, Y, -20, 24, Y + 1.2, -4, rgb(70, 65, 60), M.Slate)
		K.caja(museo, "BordePlataforma", -24.3, Y + 1.2, -20.3, 24.3, Y + 1.4, -3.7, rgb(196, 160, 82), M.Metal)
		K.dinosaurio(museo, CFrame.new(-4, Y + 1.2, -12) * CFrame.Angles(0, math.rad(90), 0))
		local esquinas = { P(-25.5, Y, -21.5), P(25.5, Y, -21.5), P(25.5, Y, -2.5), P(-25.5, Y, -2.5) }
		for i = 1, 4 do
			K.valla(museo, esquinas[i], esquinas[i % 4 + 1])
		end
		K.zona("Dinosaurio", CFrame.new(P(0, Y + 5, -12)), Vector3.new(51, 10, 19))
		K.cartel(museo, "TIRANOSAURIO\nHace 66 millones de años", P(0, Y + 2.3, -2.2), P(0, 0, 1), Vector3.new(6, 2, 0.2),
			rgb(30, 30, 30), rgb(240, 230, 200))
		for _, x in ipairs({ -16, 0, 16 }) do
			mirarA("Dinosaurio", x, 1, P(x, Y + 10, -12), "Salon")
			mirarA("Dinosaurio", x, -25, P(x, Y + 10, -12), "Salon")
		end
		local _, a1 = K.sofa(museo, CFrame.lookAt(P(-12, Y, 5), P(-12, Y, -5)), 3, rgb(110, 30, 35), false)
		local _, a2 = K.sofa(museo, CFrame.lookAt(P(12, Y, 5), P(12, Y, -5)), 3, rgb(110, 30, 35), false)
		sentarseEn(a1, "Salon")
		sentarseEn(a2, "Salon")
		for _, x in ipairs({ -26, 26 }) do
			K.planta(museo, P(x, Y, -36), 7, "blanca")
		end
		local p1 = colgar("Salon", "N", -19, 12, 8, CLASICO)
		local p2 = colgar("Salon", "N", 19, 12, 8, CLASICO)
		colgar("Salon", "O", -32, 6, 6, CLASICO)
		colgar("Salon", "E", -32, 6, 6, CLASICO)
		table.insert(cuadrosFoto, p1)
		table.insert(cuadrosFoto, p2)
		K.cartel(museo, "SALA DE LAS JOYAS", P(0, Y + 15, -39.1), P(0, 0, 1), Vector3.new(12, 1.6, 0.2), rgb(25, 30, 60))
		K.cartel(museo, "GALERÍA CLÁSICA", P(-28.9, Y + 15, 2), P(1, 0, 0), Vector3.new(9, 1.6, 0.2), rgb(30, 30, 30))
		K.cartel(museo, "ARTE MODERNO", P(28.9, Y + 15, 2), P(-1, 0, 0), Vector3.new(9, 1.6, 0.2), rgb(30, 30, 30))
	end

	---------------------------------------------------------------------------
	-- GALERÍA CLÁSICA
	---------------------------------------------------------------------------
	do
		local fotos = {}
		for _, z in ipairs({ -30, -18, -6, 6 }) do
			table.insert(fotos, (colgar("Galeria", "O", z, 8, K.real(6, 9), CLASICO)))
		end
		for _, x in ipairs({ -82, -72, -48, -38 }) do
			colgar("Galeria", "N", x, 7, K.real(6, 8), CLASICO)
			colgar("Galeria", "S", x, 7, K.real(6, 8), CLASICO)
		end
		for _, z in ipairs({ -33, -22, -10 }) do
			colgar("Galeria", "E", z, 7, 7, CLASICO)
		end
		-- El cuadro del "cambiazo"
		local pDama, lienzoDama = colgar("Galeria", "E", 15, 5, 7, { "retrato" }, "La Dama de Rojo")
		K.objetivo("DamaDeRojo", "La Dama de Rojo", "Cambiar", 5, pDama.CFrame.Position, "Galeria", lienzoDama)
		table.insert(cuadrosFoto, fotos[1])
		table.insert(cuadrosFoto, fotos[3])

		K.alfombra(museo, -82, -14, -38, -4, Y, rgb(30, 50, 40), rgb(196, 160, 82))
		local _, a1 = K.sofa(museo, CFrame.lookAt(P(-60, Y, -7.5), P(-60, Y, 10)), 3, rgb(70, 40, 30), false)
		local _, a2 = K.sofa(museo, CFrame.lookAt(P(-60, Y, -10.5), P(-60, Y, -30)), 3, rgb(70, 40, 30), false)
		sentarseEn(a1, "Galeria")
		sentarseEn(a2, "Galeria")
		K.busto(museo, CFrame.lookAt(P(-80, Y, -9), P(-60, Y, -9)))
		K.busto(museo, CFrame.lookAt(P(-40, Y, -9), P(-60, Y, -9)))
		mirarA("Escultura", -76, -9, P(-80, Y + 6, -9), "Galeria")
		mirarA("Escultura", -44, -9, P(-40, Y + 6, -9), "Galeria")
		for _, p in ipairs({ P(-87, Y, -37), P(-33, Y, -37), P(-87, Y, 17), P(-33, Y, 17) }) do
			K.planta(museo, p, 6)
		end
	end

	---------------------------------------------------------------------------
	-- ARTE MODERNO
	---------------------------------------------------------------------------
	do
		local fotos = {}
		for _, z in ipairs({ -28, -10, 8 }) do
			table.insert(fotos, (colgar("Moderno", "E", z, 11, 8, MODERNO, nil, rgb(20, 20, 20))))
		end
		for _, x in ipairs({ 42, 78 }) do
			colgar("Moderno", "N", x, 10, 8, MODERNO, nil, rgb(20, 20, 20))
			colgar("Moderno", "S", x, 10, 8, MODERNO, nil, rgb(20, 20, 20))
		end
		colgar("Moderno", "O", -28, 9, 9, MODERNO, nil, rgb(240, 240, 240))
		colgar("Moderno", "O", -14, 9, 9, MODERNO, nil, rgb(240, 240, 240))
		table.insert(cuadrosFoto, fotos[2])

		K.peana(museo, CFrame.new(P(60, Y, -12)), 6, 1, rgb(30, 30, 30))
		K.bola(museo, "EsferaRoja", P(60, Y + 4.5, -12), 7, rgb(200, 30, 35), M.SmoothPlastic)
		mirarA("Escultura", 60, -3, P(60, Y + 4, -12), "Moderno")
		mirarA("Escultura", 60, -21, P(60, Y + 4, -12), "Moderno")
		local colores = { rgb(20, 20, 20), rgb(240, 200, 40), rgb(30, 80, 180), rgb(230, 230, 230) }
		for i, pos in ipairs({ P(44, Y, -24), P(76, Y, -24), P(44, Y, 2), P(76, Y, 2) }) do
			K.esculturaAbstracta(museo, CFrame.new(pos), colores[i], i % 2 == 0 and M.Metal or M.SmoothPlastic)
			mirarA("Escultura", pos.X + (pos.X < 60 and 5 or -5), pos.Z, pos + Vector3.new(0, 5, 0), "Moderno")
		end
		K.aro(museo, P(60, Y + 8, 12), 4, 0.6, rgb(240, 200, 40), M.Metal)
		K.parte(museo, "PieAro", CFrame.new(P(60, Y + 2, 12)), Vector3.new(0.6, 4, 0.6), rgb(30, 30, 30), M.Metal)
		local _, a1 = K.sofa(museo, CFrame.lookAt(P(60, Y, -32), P(60, Y, -12)), 4, rgb(235, 235, 235), false)
		sentarseEn(a1, "Moderno")
	end

	---------------------------------------------------------------------------
	-- CAFETERÍA
	---------------------------------------------------------------------------
	do
		local barra = K.modelo(museo, "Barra")
		K.caja(barra, "Barra", -88, Y, 26, -81, Y + 3.8, 54, rgb(90, 60, 40), M.Wood)
		K.caja(barra, "Encimera", -88, Y + 3.8, 25.7, -80.6, Y + 4.1, 54.3, rgb(240, 240, 235), M.Marble)
		K.caja(barra, "Cafetera", -87, Y + 4.1, 30, -84.5, Y + 6.3, 33, rgb(180, 180, 185), M.Metal)
		K.caja(barra, "Vitrina", -87, Y + 4.1, 38, -82, Y + 6.5, 46, rgb(200, 230, 240), M.Glass, { Transparency = 0.6 })
		for i = 0, 5 do
			K.bola(barra, "Pastel", P(-84.5, Y + 4.7, 39 + i * 1.3), 1, K.elegir({ rgb(200, 120, 80), rgb(240, 220, 180),
				rgb(120, 60, 40) }), M.SmoothPlastic)
		end
		K.cartel(museo, "CAFÉ  ·  1,80 €\nTÉ  ·  1,50 €\nZUMO  ·  2,50 €\nTARTA  ·  3,00 €", P(-88.9, Y + 10, 40), P(1, 0, 0),
			Vector3.new(10, 6, 0.2), rgb(35, 35, 35), rgb(255, 245, 220))
		mirarA("Barra", -77, 34, P(-84, Y + 4, 34), "Cafeteria")
		mirarA("Barra", -77, 46, P(-84, Y + 4, 46), "Cafeteria")
		for _, x in ipairs({ -70, -56, -42 }) do
			for _, z in ipairs({ 30, 47 }) do
				local _, asientos = K.mesaCafe(museo, P(x, Y, z), 3, rgb(150, 100, 60))
				sentarseEn(asientos, "Cafeteria")
			end
		end
		for _, p in ipairs({ P(-33, Y, 57), P(-33, Y, 23), P(-78, Y, 57) }) do
			K.planta(museo, p, 6)
		end
		K.lamparaTecho(museo, P(-84, TECHO - 0.15, 40), 0.8, 26)
	end

	---------------------------------------------------------------------------
	-- ESCULTURA
	---------------------------------------------------------------------------
	do
		for _, x in ipairs({ 42, 54, 66, 78 }) do
			for _, z in ipairs({ 28, 52 }) do
				local hacia = P(x, Y, 40)
				K.busto(museo, CFrame.lookAt(P(x, Y, z), hacia), K.elegir({ rgb(235, 232, 225), rgb(60, 60, 65), rgb(170, 120, 70) }))
				mirarA("Escultura", x, z + (z < 40 and 4.5 or -4.5), P(x, Y + 6, z), "Escultura")
			end
		end
		K.peana(museo, CFrame.new(P(60, Y, 40)), 6, 1.5, rgb(40, 40, 45))
		K.aro(museo, P(60, Y + 7, 40), 5, 0.9, rgb(230, 230, 230), M.Marble, CFrame.Angles(0, math.rad(45), 0))
		mirarA("Escultura", 52, 40, P(60, Y + 6, 40), "Escultura")
		mirarA("Escultura", 68, 40, P(60, Y + 6, 40), "Escultura")
		colgar("Escultura", "E", 32, 6, 8, { "retrato" })
		colgar("Escultura", "E", 48, 6, 8, { "retrato" })
		for _, p in ipairs({ P(87, Y, 23), P(87, Y, 57), P(33, Y, 57), P(33, Y, 23) }) do
			K.planta(museo, p, 6, "blanca")
		end
	end

	---------------------------------------------------------------------------
	-- ANTIGUO EGIPTO
	---------------------------------------------------------------------------
	do
		local arena = rgb(210, 180, 125)
		for _, x in ipairs({ -78, -42 }) do
			for _, z in ipairs({ -88, -52 }) do
				K.columna(museo, P(x, Y, z), H, 3, rgb(200, 165, 110), M.Sandstone)
			end
		end
		-- Sarcófago en vitrina grande
		local _, top = K.vitrina(museo, CFrame.new(P(-60, Y, -62)), 5, 9, 3.5)
		K.sarcofago(museo, top)
		mirarA("Vitrina", -54, -62, P(-60, Y + 4, -62), "Egipto")
		mirarA("Vitrina", -66, -62, P(-60, Y + 4, -62), "Egipto")
		-- Máscara del faraón (objetivo) dentro de un cordón
		local _, topM = K.vitrina(museo, CFrame.new(P(-60, Y, -84)), 3, 3, 3)
		local mascara = K.modelo(museo, "Mascara")
		K.parte(mascara, "Cara", topM * CFrame.new(0, 1.2, 0), Vector3.new(1.4, 1.8, 0.8), K.ORO, M.Metal)
		K.parte(mascara, "Tocado", topM * CFrame.new(0, 1.3, 0.3), Vector3.new(2.2, 2.2, 0.6), rgb(30, 60, 140), M.SmoothPlastic)
		for i = 0, 4 do
			K.parte(mascara, "Franja", topM * CFrame.new(0, 0.5 + i * 0.4, 0.62), Vector3.new(2.25, 0.12, 0.05), K.ORO, M.Metal)
		end
		local zm = { P(-66, Y, -90), P(-54, Y, -90), P(-54, Y, -78), P(-66, Y, -78) }
		for i = 1, 4 do
			K.valla(museo, zm[i], zm[i % 4 + 1])
		end
		K.zona("Mascara", CFrame.new(P(-60, Y + 5, -84)), Vector3.new(12, 10, 12))
		K.objetivo("Mascara", "Máscara del Faraón", "Robar", 4, (topM * CFrame.new(0, 1.2, 0)).Position, "Egipto", mascara)
		mirarA("Vitrina", -60, -74, P(-60, Y + 4, -84), "Egipto")

		K.piramide(museo, P(-82, Y, -94), 8, 6, arena)
		K.piramide(museo, P(-38, Y, -94), 8, 6, arena)
		K.obelisco(museo, P(-84, Y, -46), 12, rgb(190, 150, 95))
		K.obelisco(museo, P(-36, Y, -46), 12, rgb(190, 150, 95))
		K.estatuaFaraon(museo, CFrame.lookAt(P(-86, Y, -70), P(-60, Y, -70)), 14, rgb(185, 150, 100))
		K.estatuaFaraon(museo, CFrame.lookAt(P(-34, Y, -70), P(-60, Y, -70)), 14, rgb(185, 150, 100))
		mirarA("Estatua", -78, -70, P(-86, Y + 8, -70), "Egipto")
		mirarA("Estatua", -42, -70, P(-34, Y + 8, -70), "Egipto")
		mirarA("Piramide", -82, -84, P(-82, Y + 2, -94), "Egipto")
		mirarA("Piramide", -38, -84, P(-38, Y + 2, -94), "Egipto")
		-- Jeroglíficos
		for _, x in ipairs({ -75, -45 }) do
			local panel = K.cartel(museo, "𓀀 ☥ 𓂀 ◉ ⌒ ▲\n≈ ☥ ◉ 𓆣 ▲ ⌒\n⌒ ▲ ≈ ◉ ☥ 𓂀", P(x, Y + 11, -98.9), P(0, 0, 1),
				Vector3.new(14, 10, 0.2), rgb(200, 170, 115), rgb(90, 55, 25), Enum.Font.Arcade)
			panel.Material = M.Sandstone
		end
	end

	---------------------------------------------------------------------------
	-- SALA DE LAS JOYAS (Diamante Azul)
	---------------------------------------------------------------------------
	do
		local _, top = K.vitrina(museo, CFrame.new(P(0, Y, -75)), 4, 4, 4)
		local diamante = K.modelo(museo, "DiamanteAzul")
		local d = K.parte(diamante, "Gema", top * CFrame.new(0, 1.8, 0) * CFrame.Angles(math.rad(45), 0, math.rad(45)),
			Vector3.new(1.6, 1.6, 1.6), rgb(90, 170, 255), M.Glass, { Transparency = 0.15, Reflectance = 0.3 })
		K.parte(diamante, "Brillo", top * CFrame.new(0, 1.8, 0), Vector3.new(0.6, 0.6, 0.6), rgb(150, 210, 255), M.Neon)
		K.luz(d, 3, 14, rgb(120, 190, 255), false)
		K.parte(diamante, "Cojin", top * CFrame.new(0, 0.3, 0), Vector3.new(2, 0.6, 2), rgb(130, 20, 40), M.Fabric)
		local zd = { P(-8, Y, -83), P(8, Y, -83), P(8, Y, -67), P(-8, Y, -67) }
		for i = 1, 4 do
			K.valla(museo, zd[i], zd[i % 4 + 1])
		end
		for i = 1, 6 do -- láseres decorativos
			local y = Y + 0.8 + i * 0.5
			K.barra(museo, "Laser", P(-7.5, y, -82.5 + i * 0.3), P(7.5, y, -67.5 - i * 0.3), 0.06, rgb(255, 30, 30), M.Neon,
				{ CanCollide = false, CanQuery = false })
		end
		K.zona("Diamante", CFrame.new(P(0, Y + 5, -75)), Vector3.new(16, 10, 16))
		K.objetivo("Diamante", "Diamante Azul", "Robar", 4, (top * CFrame.new(0, 1.8, 0)).Position, "Joyas", diamante)
		K.cartel(museo, "EL DIAMANTE AZUL\n312 quilates", P(0, Y + 2.3, -66.8), P(0, 0, 1), Vector3.new(5, 1.8, 0.2),
			rgb(15, 25, 60), rgb(180, 210, 255))
		for _, p in ipairs({ { 0, -63 }, { -12, -75 }, { 12, -75 }, { 0, -88 } }) do
			mirarA("Vitrina", p[1], p[2], P(0, Y + 5, -75), "Joyas")
		end
		-- Vitrinas con joyas a los lados
		local gemas = { rgb(220, 40, 60), rgb(40, 200, 120), rgb(160, 80, 220), rgb(255, 200, 60), rgb(240, 240, 255) }
		for _, x in ipairs({ -24, -12, 12, 24 }) do
			for _, z in ipairs({ -94, -48 }) do
				local _, t = K.vitrina(museo, CFrame.new(P(x, Y, z)), 3, 3, 2.5)
				if K.real(0, 1) < 0.5 then
					K.aro(museo, (t * CFrame.new(0, 0.8, 0)).Position, 0.6, 0.2, K.ORO, M.Metal, CFrame.Angles(math.rad(90), 0, 0))
					for i = 1, 5 do
						K.bola(museo, "Gema", (t * CFrame.new(math.cos(i * 1.25) * 0.6, 1.1, math.sin(i * 1.25) * 0.6)).Position,
							0.3, K.elegir(gemas), M.Glass)
					end
				else
					for i = 1, 3 do
						K.parte(museo, "Gema", t * CFrame.new(-0.8 + i * 0.4 - 0.4, 0.5, 0) * CFrame.Angles(0.6, 0.6, 0),
							Vector3.new(0.5, 0.5, 0.5), K.elegir(gemas), M.Glass, { Transparency = 0.2 })
					end
				end
				mirarA("Vitrina", x, z + (z < -70 and 4 or -4), P(x, Y + 4, z), "Joyas")
			end
		end
		K.alfombra(museo, -4, -66, 4, -41, Y, rgb(110, 20, 35), K.ORO)
		for _, x in ipairs({ -29, 29 }) do
			local signo = x < 0 and 1 or -1
			for _, z in ipairs({ -86, -56 }) do
				local banda = K.cartel(museo, "COLECCIÓN\nREAL", P(x + signo * 0.1, Y + 11, z), P(signo, 0, 0),
					Vector3.new(5, 12, 0.2), rgb(90, 15, 30), K.ORO, Enum.Font.Garamond)
				banda.Material = M.Fabric
				local foco = K.parte(museo, "Foco", CFrame.new(P(x + signo * 3, TECHO - 0.5, z)), Vector3.new(1, 1, 1),
					rgb(40, 40, 45), M.Metal)
				K.foco(foco, Enum.NormalId.Bottom, 50, 2, 24, rgb(255, 230, 190))
			end
		end
	end

	---------------------------------------------------------------------------
	-- PAISAJES + SEGURIDAD
	---------------------------------------------------------------------------
	do
		local fotos = {}
		for _, x in ipairs({ 40, 52, 64 }) do
			table.insert(fotos, (colgar("Paisajes", "N", x, 9, 7, PAISAJE)))
		end
		for _, z in ipairs({ -90, -78, -66, -54 }) do
			colgar("Paisajes", "O", z, 8, 7, PAISAJE)
		end
		for _, z in ipairs({ -70, -58, -48 }) do
			local s = sala("Paisajes")
			local centro = P(s.x2 - 1, Y + 9, z)
			K.cuadro(museo, centro, P(-1, 0, 0), 8, 6, K.elegir(PAISAJE), titulo(), K.elegir(AUTORES))
			K.punto("Cuadro", P(82, Y, z), centro, "Paisajes")
		end
		colgar("Paisajes", "S", 42, 8, 6, PAISAJE)
		colgar("Paisajes", "S", 78, 8, 6, PAISAJE)
		table.insert(cuadrosFoto, fotos[2])
		local _, a1 = K.sofa(museo, CFrame.lookAt(P(50, Y, -66), P(50, Y, -100)), 3, rgb(60, 80, 60), false)
		local _, a2 = K.sofa(museo, CFrame.lookAt(P(50, Y, -63), P(30, Y, -63)), 3, rgb(60, 80, 60), false)
		sentarseEn(a1, "Paisajes")
		sentarseEn(a2, "Paisajes")
		for _, p in ipairs({ P(33, Y, -43), P(87, Y, -43), P(67, Y, -97) }) do
			K.planta(museo, p, 6)
		end

		-- Sala de seguridad (prohibida)
		K.caja(museo, "Moqueta", 70, Y, -100, 90, Y + 0.05, -80, rgb(80, 85, 95), M.Carpet, { CanCollide = false })
		K.cartel(museo, "SEGURIDAD · CELDA", P(80, Y + 12, -79.1), P(0, 0, 1), Vector3.new(8, 1.4, 0.2), rgb(160, 20, 20))
		-- Rejas de la celda (en la puerta). Los ladrones detenidos esperan dentro a que un compañero los libere.
		for x = 76.5, 83.5, 1 do
			K.parte(museo, "Reja", CFrame.new(P(x, Y + 5, -80)), Vector3.new(0.25, 10, 0.25), rgb(50, 50, 55), M.Metal,
				{ CanCollide = false })
		end
		for _, yy in ipairs({ Y + 0.2, Y + 5, Y + 9.8 }) do
			K.parte(museo, "Reja", CFrame.new(P(80, yy, -80)), Vector3.new(8, 0.3, 0.3), rgb(50, 50, 55), M.Metal, { CanCollide = false })
		end
		K.parte(museo, "PuertaCelda", CFrame.new(P(80, Y + 5, -80)), Vector3.new(8, 10, 0.6), rgb(255, 255, 255), M.SmoothPlastic,
			{ Transparency = 1, CanQuery = false })
		K.marcador("Celda", CFrame.lookAt(P(80, Y + 3, -88), P(80, Y + 3, -70)))
		K.marcador("SalidaCelda", CFrame.lookAt(P(80, Y + 3, -75), P(80, Y + 3, -60)))
		K.marcador("SpawnGuardias", CFrame.lookAt(P(-10, Y + 3, 34), P(-10, Y + 3, 0)))
		K.caja(museo, "Mesa", 73, Y, -99, 87, Y + 3, -95, rgb(70, 70, 75), M.Metal)
		for i = 0, 3 do
			local pantalla = K.parte(museo, "Monitor", CFrame.lookAt(P(74.5 + i * 3.5, Y + 5, -97.5), P(74.5 + i * 3.5, Y + 5, -80)),
				Vector3.new(3, 2, 0.2), rgb(70, 140, 200), M.Neon)
			pantalla.Transparency = 0.1
		end
		K.caja(museo, "Taquillas", 88, Y, -96, 90 - 1, Y + 7, -84, rgb(90, 110, 130), M.Metal)
		local luzSeg = K.lamparaTecho(museo, P(80, TECHO - 0.15, -90), 0.7, 20)
		luzSeg.Color = rgb(220, 230, 255)
		K.zona("Seguridad", CFrame.new(P(80, Y + 5, -90)), Vector3.new(20, 10, 20))
	end

	---------------------------------------------------------------------------
	-- PLANTA ALTA: escaleras dobles en el Gran Salón, balcones y 5 salas nuevas
	---------------------------------------------------------------------------
	do
		local MARMOL = rgb(232, 226, 214)
		local VIDRIO = rgb(200, 225, 235)
		local LATON = K.ORO
		local yL = (Y + Y2) / 2 -- rellano a media altura

		local function invisible(x1, y1, z1, x2, y2, z2)
			K.caja(museo, "Tope", x1, y1, z1, x2, y2, z2, rgb(255, 255, 255), M.SmoothPlastic,
				{ Transparency = 1, CanQuery = false, CanTouch = false })
		end

		-- Barandilla de cristal entre a y b (a la altura de a); los guardias ven a través
		local function baranda(a, b)
			local m = K.modelo(museo, "Barandilla")
			local alto = 3.4
			local arriba = Vector3.new(0, alto / 2, 0)
			K.parte(m, "Cristal", CFrame.lookAt((a + b) / 2 + arriba, b + arriba), Vector3.new(0.25, alto, (b - a).Magnitude),
				VIDRIO, M.Glass, { Transparency = 0.7, CanQuery = false })
			K.barra(m, "Pasamanos", a + Vector3.new(0, alto + 0.1, 0), b + Vector3.new(0, alto + 0.1, 0), 0.35, LATON, M.Metal)
			local n = math.max(1, math.floor((b - a).Magnitude / 4))
			for i = 0, n do
				K.parte(m, "Poste", CFrame.new(a:Lerp(b, i / n) + arriba), Vector3.new(0.3, alto, 0.3), LATON, M.Metal,
					{ CanQuery = false })
			end
		end

		-- Tramo de escalera a lo largo de X: de xa (altura ya) a xb (altura yb), entre z1 y z2.
		-- Los peldaños se ven pero no chocan: se pisa una rampa invisible (así suben NPCs y guardias).
		local function tramoEscalera(xa, xb, ya, yb, z1, z2, maciza)
			local n = math.floor(math.abs(xb - xa) + 0.5)
			local paso, sube = (xb - xa) / n, (yb - ya) / n
			for i = 1, n do
				local xi, xf = xa + (i - 1) * paso, xa + i * paso
				local arriba = ya + (i - 0.5) * sube
				local abajo = maciza and Y or (arriba - 1.4)
				K.caja(museo, "Peldano", xi, abajo, z1, xf, arriba, z2, MARMOL, M.Marble, { CanCollide = false })
				K.caja(museo, "Mamperlan", xi, arriba - 0.05, z1, xi + paso * 0.12, arriba + 0.03, z2, LATON, M.Metal,
					{ CanCollide = false })
			end
			local zm = (z1 + z2) / 2
			local a, b = P(xa, ya, zm), P(xb, yb, zm)
			local largo = (b - a).Magnitude
			K.parte(museo, "Rampa", CFrame.lookAt(a, b) * CFrame.new(0, -0.4, -largo / 2), Vector3.new(math.abs(z2 - z1), 0.8, largo),
				rgb(255, 255, 255), M.SmoothPlastic, { Transparency = 1, CanTouch = false })
			-- Pasamanos inclinado del lado del atrio
			local zr = math.min(z1, z2) + 0.2
			K.barra(museo, "Pasamanos", P(xa, ya + 3.4, zr), P(xb, yb + 3.4, zr), 0.35, LATON, M.Metal)
			for i = 0, n, 2 do
				local x = xa + i * paso
				local y = ya + i * sube
				K.parte(museo, "Balaustre", CFrame.new(P(x, y + 1.7, zr)), Vector3.new(0.25, 3.4, 0.25), LATON, M.Metal,
					{ CanCollide = false, CanQuery = false })
			end
		end

		-- Dos escaleras simétricas: suben pegadas a la pared sur hacia fuera, rellano en la esquina
		-- y vuelven hacia el centro hasta el balcón sur. Debajo del segundo tramo queda un hueco escondido.
		for _, s in ipairs({ -1, 1 }) do
			tramoEscalera(s * 8, s * 24, Y, yL, 14, 19, true) -- tramo 1 (macizo)
			K.caja(museo, "Rellano", s * 24, yL - 0.5, 8.5, s * 29, yL, 19, MARMOL, M.Marble)
			K.caja(museo, "Apoyo", s * 24, Y, 14, s * 29, yL - 0.5, 19, rgb(205, 192, 168), M.SmoothPlastic)
			K.caja(museo, "Canto", s * 24, yL - 0.5, 8.4, s * 29, yL + 0.1, 8.5, LATON, M.Metal)
			tramoEscalera(s * 24, s * 8, yL, Y2, 8.5, 13.7, false) -- tramo 2 (volado)
			invisible(s * 8, Y, 13.7, s * 24, yL - 0.5, 14) -- no caerse del tramo 1 al hueco
			invisible(s * 8, yL, 8.2, s * 24, Y2 + 4, 8.5) -- no caerse del tramo 2 al atrio
			baranda(P(s * 24, yL, 8.6), P(s * 29, yL, 8.6))
			K.cartel(museo, "PLANTA ALTA  ↑", P(s * 10, Y + 7, 18.9), P(0, 0, -1), Vector3.new(7, 1.4, 0.2), rgb(30, 30, 30))
		end

		-- Balcón sur (llegada de las escaleras) y balcón norte, sobre el Gran Salón
		local function balcon(x1, z1, x2, z2)
			K.caja(museo, "Balcon", x1, TECHO, z1, x2, Y2, z2, MARMOL, M.Marble)
		end
		balcon(-8, 8.5, 8, 19)
		for _, s in ipairs({ -1, 1 }) do
			balcon(s * 8, 14, s * 24, 19)
			balcon(s * 24, 8.5, s * 30, 19)
			baranda(P(s * 8, Y2, 14.1), P(s * 24, Y2, 14.1))
			baranda(P(s * 24, Y2, 8.6), P(s * 29, Y2, 8.6))
			baranda(P(s * 24.1, Y2, 8.5), P(s * 24.1, Y2, 14))
		end
		baranda(P(-8, Y2, 8.6), P(8, Y2, 8.6))
		balcon(-30, -40, 30, -31)
		baranda(P(-29, Y2, -31.1), P(29, Y2, -31.1))
		-- Luces bajo los balcones
		for _, pos in ipairs({ P(0, TECHO - 0.15, 14), P(-16, TECHO - 0.15, 16.5), P(16, TECHO - 0.15, 16.5),
			P(-16, TECHO - 0.15, -35.5), P(0, TECHO - 0.15, -35.5), P(16, TECHO - 0.15, -35.5) }) do
			K.lamparaTecho(museo, pos, 0.8, 26)
		end

		-- Asomarse a ver el dinosaurio desde arriba
		NV = ALTA
		for _, x in ipairs({ -18, -6, 6, 18 }) do
			mirarA("Dinosaurio", x, -33.5, P(x, Y + 12, -12), "Salon")
		end
		for _, x in ipairs({ -4, 4 }) do
			mirarA("Dinosaurio", x, 11, P(x, Y + 12, -12), "Salon")
		end

		-- Suelos, techos y luces de las salas de arriba
		for _, s in ipairs(SALAS2) do
			if not s.atrio then
				K.caja(museo, "Suelo", s.x1, TECHO + 1, s.z1, s.x2, Y2, s.z2, s.suelo, s.mat)
				K.caja(museo, "Techo", s.x1, TECHO2, s.z1, s.x2, TECHO2 + 1, s.z2, rgb(245, 243, 238))
				for x = s.x1 + 10, s.x2 - 5, 20 do
					for z = s.z1 + 10, s.z2 - 5, 20 do
						local l = K.lamparaTecho(museo, P(x, TECHO2 - 0.15, z), s.brillo or 0.9, 26)
						l:FindFirstChildOfClass("PointLight").Color = s.luz or rgb(255, 240, 215)
					end
				end
			end
		end

		-- Techo del atrio con la claraboya (ahora a doble altura)
		local cx1, cx2, cz1, cz2 = -16, 16, -26, 2
		local BLANCO = rgb(245, 243, 238)
		K.caja(museo, "Techo", -30, TECHO2, -40, 30, TECHO2 + 1, cz1, BLANCO)
		K.caja(museo, "Techo", -30, TECHO2, cz2, 30, TECHO2 + 1, 20, BLANCO)
		K.caja(museo, "Techo", -30, TECHO2, cz1, cx1, TECHO2 + 1, cz2, BLANCO)
		K.caja(museo, "Techo", cx2, TECHO2, cz1, 30, TECHO2 + 1, cz2, BLANCO)
		K.caja(museo, "Claraboya", cx1, TECHO2 + 0.4, cz1, cx2, TECHO2 + 0.6, cz2, rgb(235, 225, 205), M.Glass,
			{ Transparency = 0.3 })
		for x = cx1, cx2, 8 do
			K.caja(museo, "Viga", x - 0.3, TECHO2, cz1, x + 0.3, TECHO2 + 0.8, cz2, rgb(60, 60, 65), M.Metal)
		end
		for _, x in ipairs({ -22, 22 }) do
			K.arana(museo, P(x, TECHO2 - 8, -12))
			K.barra(museo, "Cadena", P(x, TECHO2 - 4, -12), P(x, TECHO2, -12), 0.2, LATON, M.Metal)
		end

		-- Paredes de arriba
		muro("x", -100, -91, 91)
		muro("x", -40, -90, 90, { { -60, 12 }, { 0, 12 }, { 60, 12 } })
		muro("x", 20, -91, 91)
		muro("z", -90, -100, 20)
		muro("z", 90, -100, 20)
		muro("z", -30, -100, 20, { { -70, 12 }, { -35, 7 }, { 15, 8 } })
		muro("z", 30, -100, 20, { { -70, 12 }, { -35, 7 }, { 15, 8 } })

		-- Tejado (con hueco para la claraboya) y cornisa de arriba
		local TEJA = rgb(120, 110, 100)
		local t1, t2 = TECHO2 + 1, TECHO2 + 1.6
		K.caja(museo, "Tejado", -92, t1, -102, 92, t2, cz1, TEJA, M.Slate)
		K.caja(museo, "Tejado", -92, t1, cz2, 92, t2, 21, TEJA, M.Slate)
		K.caja(museo, "Tejado", -92, t1, cz1, cx1, t2, cz2, TEJA, M.Slate)
		K.caja(museo, "Tejado", cx2, t1, cz1, 92, t2, cz2, TEJA, M.Slate)
		local c1, c2 = TECHO2 - 0.5, TECHO2 + 1.2
		K.caja(museo, "Cornisa", -92.5, c1, -102.5, 92.5, c2, -101, FACHADA, M.Limestone)
		K.caja(museo, "Cornisa", -92.5, c1, 21, 92.5, c2, 22.5, FACHADA, M.Limestone)
		K.caja(museo, "Cornisa", -92.5, c1, -102.5, -91, c2, 22.5, FACHADA, M.Limestone)
		K.caja(museo, "Cornisa", 91, c1, -102.5, 92.5, c2, 22.5, FACHADA, M.Limestone)

		-- Ventanas ciegas en la fachada de arriba (sur, este y oeste)
		for x = -80, 80, 16 do
			K.caja(museo, "Ventana", x - 3, Y2 + 3, 21, x + 3, Y2 + 12, 21.3, rgb(60, 80, 110), M.Glass, { Reflectance = 0.15 })
			K.caja(museo, "Dintel", x - 3.6, Y2 + 12, 21, x + 3.6, Y2 + 12.8, 21.6, FACHADA, M.Limestone)
		end
		for _, x in ipairs({ -91, 91 }) do
			for z = -88, 8, 16 do
				local sx = x < 0 and -0.3 or 0.3
				K.caja(museo, "Ventana", x, Y2 + 3, z - 3, x + sx, Y2 + 12, z + 3, rgb(60, 80, 110), M.Glass, { Reflectance = 0.15 })
			end
		end

		-- Carteles sobre las puertas de arriba
		local function letrero(texto, pos, normal, ancho)
			K.cartel(museo, texto, pos, normal, Vector3.new(ancho or 9, 1.5, 0.2), rgb(30, 30, 30))
		end
		letrero("RENACIMIENTO", P(0, Y2 + 12.6, -38.9), P(0, 0, 1), 10)
		letrero("GRABADOS", P(-28.9, Y2 + 12.6, -35), P(1, 0, 0), 7)
		letrero("FOTOGRAFÍA", P(28.9, Y2 + 12.6, -35), P(-1, 0, 0), 7)
		letrero("GRABADOS", P(-28.9, Y2 + 12.6, 15), P(1, 0, 0), 7)
		letrero("FOTOGRAFÍA", P(28.9, Y2 + 12.6, 15), P(-1, 0, 0), 7)
		letrero("RETRATOS", P(-60, Y2 + 12.6, -40.9), P(0, 0, -1), 8)
		letrero("IMPRESIONISMO", P(60, Y2 + 12.6, -40.9), P(0, 0, -1), 10)

		-- Panel exento (tabique) con cuadros por las dos caras: crea rincones
		local function panel(id, x1, z1, x2, z2, color, cuadros)
			K.caja(museo, "Tabique", x1, Y2, z1, x2, Y2 + 11, z2, color, M.SmoothPlastic)
			K.caja(museo, "Remate", x1 - 0.1, Y2 + 11, z1 - 0.1, x2 + 0.1, Y2 + 11.3, z2 + 0.1, rgb(250, 248, 240), M.SmoothPlastic)
			local enX = math.abs(x2 - x1) > math.abs(z2 - z1)
			local fotos = {}
			for _, c in ipairs(cuadros) do
				for _, lado in ipairs({ -1, 1 }) do
					local centro, normal
					if enX then
						centro = P(c[1], Y2 + 6.5, (lado < 0 and z1 or z2))
						normal = P(0, 0, lado)
					else
						centro = P((lado < 0 and x1 or x2), Y2 + 6.5, c[1])
						normal = P(lado, 0, 0)
					end
					table.insert(fotos, (colgarEn(id, centro, normal, c[2], c[3], c[4], nil, c[5])))
				end
			end
			return fotos
		end

		local function banco(id, x, z, mirarX, mirarZ, color)
			local _, a = K.sofa(museo, CFrame.lookAt(P(x, Y2, z), P(mirarX, Y2, mirarZ)), 3, color, false)
			sentarseEn(a, id)
		end

		local RETRATO = { "retrato" }
		local OSCURO = rgb(25, 25, 25)

		-- RETRATOS (sobre Egipto)
		do
			local f = {}
			for _, x in ipairs({ -82, -70, -50, -38 }) do
				table.insert(f, (colgar("Retratos", "N", x, 6, 8, RETRATO)))
			end
			for _, z in ipairs({ -90, -76, -62, -50 }) do
				colgar("Retratos", "O", z, 6, 8, RETRATO)
			end
			colgar("Retratos", "E", -90, 6, 8, RETRATO)
			colgar("Retratos", "E", -50, 6, 8, RETRATO)
			colgar("Retratos", "S", -80, 6, 8, RETRATO)
			colgar("Retratos", "S", -42, 6, 8, RETRATO)
			panel("Retratos", -72, -70.5, -50, -69.5, rgb(40, 48, 70), { { -66, 5, 7, RETRATO }, { -56, 5, 7, RETRATO } })
			banco("Retratos", -61, -84, -61, -100, rgb(90, 30, 35))
			table.insert(cuadrosFoto, f[2])
			for _, p in ipairs({ P(-87, Y2, -97), P(-33, Y2, -97), P(-87, Y2, -43) }) do
				K.planta(museo, p, 6)
			end
		end

		-- RENACIMIENTO (sobre las Joyas)
		do
			colgar("Renacimiento", "N", 0, 16, 10, CLASICO, "El Tríptico de Valdemora")
			colgar("Renacimiento", "N", -19, 8, 9, CLASICO)
			colgar("Renacimiento", "N", 19, 8, 9, CLASICO)
			for _, pared in ipairs({ "O", "E" }) do
				colgar("Renacimiento", pared, -90, 7, 8, CLASICO)
				colgar("Renacimiento", pared, -52, 7, 8, CLASICO)
			end
			colgar("Renacimiento", "S", -18, 7, 8, CLASICO)
			colgar("Renacimiento", "S", 18, 7, 8, CLASICO)
			banco("Renacimiento", -8, -80, -8, -100, rgb(60, 40, 30))
			banco("Renacimiento", 8, -80, 8, -100, rgb(60, 40, 30))
			K.busto(museo, CFrame.lookAt(P(-14, Y2, -60), P(0, Y2, -60)), rgb(235, 232, 225))
			K.busto(museo, CFrame.lookAt(P(14, Y2, -60), P(0, Y2, -60)), rgb(235, 232, 225))
			mirarA("Escultura", -9.5, -60, P(-14, Y2 + 6, -60), "Renacimiento")
			mirarA("Escultura", 9.5, -60, P(14, Y2 + 6, -60), "Renacimiento")
			for _, p in ipairs({ P(-27, Y2, -97), P(27, Y2, -97), P(-27, Y2, -43), P(27, Y2, -43) }) do
				K.planta(museo, p, 6, "blanca")
			end
		end

		-- IMPRESIONISMO (sobre Paisajes)
		do
			local f = {}
			for _, x in ipairs({ 42, 54, 66, 78 }) do
				table.insert(f, (colgar("Impresionismo", "N", x, 9, 7, PAISAJE)))
			end
			for _, z in ipairs({ -90, -78, -64, -52 }) do
				colgar("Impresionismo", "E", z, 8, 7, PAISAJE)
			end
			colgar("Impresionismo", "O", -90, 8, 7, PAISAJE)
			colgar("Impresionismo", "O", -52, 8, 7, PAISAJE)
			colgar("Impresionismo", "S", 40, 8, 6, PAISAJE)
			colgar("Impresionismo", "S", 80, 8, 6, PAISAJE)
			banco("Impresionismo", 60, -70, 60, -100, rgb(60, 80, 100))
			table.insert(cuadrosFoto, f[3])
			for _, p in ipairs({ P(33, Y2, -97), P(87, Y2, -97), P(87, Y2, -43) }) do
				K.planta(museo, p, 6)
			end
		end

		-- DIBUJOS Y GRABADOS (sobre la Galería)
		do
			for _, z in ipairs({ -28, -14, 0, 12 }) do
				colgar("Grabados", "O", z, 5, 6, { "retrato", "paisaje", "bodegon" }, nil, OSCURO)
			end
			colgar("Grabados", "N", -82, 5, 6, { "paisaje", "bodegon" }, nil, OSCURO)
			colgar("Grabados", "N", -42, 5, 6, { "paisaje", "bodegon" }, nil, OSCURO)
			for _, x in ipairs({ -80, -66, -54, -40 }) do
				colgar("Grabados", "S", x, 5, 6, { "retrato", "noche" }, nil, OSCURO)
			end
			colgar("Grabados", "E", -22, 5, 6, { "bodegon" }, nil, OSCURO)
			colgar("Grabados", "E", -8, 5, 6, { "bodegon" }, nil, OSCURO)
			local fotos = panel("Grabados", -60.5, -24, -59.5, -2, rgb(200, 188, 165),
				{ { -18, 4, 5, { "retrato", "paisaje" }, OSCURO }, { -8, 4, 5, { "retrato", "paisaje" }, OSCURO } })
			table.insert(cuadrosFoto, fotos[1])
			-- Mesas-vitrina con dibujos
			for _, z in ipairs({ -30, 10 }) do
				local _, top = K.vitrina(museo, CFrame.new(P(-60, Y2, z)), 6, 3, 1.5)
				K.parte(museo, "Dibujo", top * CFrame.new(0, 0.15, 0), Vector3.new(5, 0.05, 2.4), rgb(235, 225, 200), M.SmoothPlastic)
				mirarA("Vitrina", -60, z + (z < 0 and -4 or 4), P(-60, Y2 + 3, z), "Grabados")
			end
		end

		-- FOTOGRAFÍA (sobre Arte Moderno)
		do
			local FOTO = { "noche", "marina", "paisaje", "retrato" }
			for _, z in ipairs({ -30, -18, -6, 6 }) do
				colgar("Fotografia", "E", z, 8, 6, FOTO, nil, OSCURO)
			end
			colgar("Fotografia", "N", 42, 8, 6, FOTO, nil, OSCURO)
			colgar("Fotografia", "N", 78, 8, 6, FOTO, nil, OSCURO)
			for _, x in ipairs({ 42, 54, 66, 78 }) do
				colgar("Fotografia", "S", x, 7, 5, FOTO, nil, rgb(240, 240, 240))
			end
			colgar("Fotografia", "O", -22, 6, 5, FOTO, nil, OSCURO)
			colgar("Fotografia", "O", -8, 6, 5, FOTO, nil, OSCURO)
			panel("Fotografia", 50, -10.5, 70, -9.5, rgb(235, 235, 235), { { 55, 6, 5, FOTO, OSCURO }, { 65, 6, 5, FOTO, OSCURO } })
			banco("Fotografia", 60, 4, 60, 20, rgb(30, 30, 30))
		end
		NV = BAJA
	end

	---------------------------------------------------------------------------
	-- Objetivos de foto, rutas de guardias y cámaras extra
	---------------------------------------------------------------------------
	for i, p in ipairs(cuadrosFoto) do
		K.objetivo("Foto" .. i, "«" .. p:GetAttribute("Titulo") .. "»", "Foto", 2, p.CFrame.Position, p:GetAttribute("Sala"))
	end

	local function R(nombre, lista)
		local pts = {}
		for _, xz in ipairs(lista) do
			table.insert(pts, P(xz[1], Y, xz[2]))
		end
		K.ruta(nombre, pts)
	end
	R("Vestibulo", { { -20, 26 }, { 20, 26 }, { 20, 52 }, { -20, 52 } })
	R("Salon", { { -20, -32 }, { 20, -32 }, { 20, 12 }, { -20, 12 } })
	R("Galeria", { { -80, -30 }, { -40, -30 }, { -40, 10 }, { -80, 10 } })
	R("Moderno", { { 40, -30 }, { 80, -30 }, { 80, 10 }, { 40, 10 } })
	R("Egipto", { { -80, -90 }, { -40, -90 }, { -40, -50 }, { -80, -50 } })
	R("Joyas", { { -20, -90 }, { 20, -90 }, { 20, -52 }, { -20, -52 } })
	R("Paisajes", { { 40, -90 }, { 62, -90 }, { 62, -50 }, { 40, -50 } })
	R("RondaSur", { { -60, 40 }, { 0, 40 }, { 60, 40 }, { 60, 0 }, { 0, 10 }, { -60, 0 } })
	R("RondaNorte", { { -60, -60 }, { -60, -20 }, { 0, -30 }, { 0, -60 }, { 60, -20 }, { 60, -60 } })
	R("CafeEscultura", { { -75, 40 }, { -45, 52 }, { 0, 46 }, { 45, 30 }, { 75, 50 } })
	-- Planta alta
	local function R2(nombre, lista)
		local pts = {}
		for _, xz in ipairs(lista) do
			table.insert(pts, P(xz[1], Y2, xz[2]))
		end
		K.ruta(nombre, pts)
	end
	R2("PlantaAltaOeste", { { -80, -90 }, { -40, -90 }, { -40, -50 }, { -60, -46 }, { -60, -30 }, { -40, 10 }, { -80, 10 }, { -80, -50 } })
	R2("PlantaAltaEste", { { 80, -90 }, { 40, -90 }, { 40, -50 }, { 60, -46 }, { 60, -30 }, { 40, 10 }, { 80, 10 }, { 80, -50 } })
	R2("PlantaAltaCentro", { { -20, -90 }, { 20, -90 }, { 0, -50 }, { 0, -35 }, { 20, -35 }, { -20, -35 }, { 0, 15 } })

	return museo
end
