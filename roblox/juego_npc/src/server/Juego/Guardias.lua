-- Guardias: Patrulla -> Investigar (?) -> Persecución (!) -> Captura
local Compartido = game:GetService("ReplicatedStorage"):WaitForChild("Compartido")
local Config = require(Compartido:WaitForChild("Config"))
local Mapa = require(script.Parent.Mapa)
local Personajes = require(script.Parent.Personajes)
local Movimiento = require(script.Parent.Movimiento)

local S = Config.SOSPECHA
local Guardias = {}
Guardias.lista = {}
Guardias.alCapturar = function(_player) end
Guardias.alAvisar = function(_player, _texto) end

Guardias.carpeta = Instance.new("Folder")
Guardias.carpeta.Name = "Guardias"
Guardias.carpeta.Parent = workspace

local rng = Random.new()

local function raiz(player)
	local char = player and player.Character
	local root = char and char:FindFirstChild("HumanoidRootPart")
	if root and root.Parent then
		return root
	end
	return nil
end
Guardias.raiz = raiz

local function poner(g, estado, objetivo)
	g.estado, g.objetivo = estado, objetivo
	g.hum.WalkSpeed = estado == "Persecucion" and Config.VELOCIDAD_GUARDIA_PERSECUCION or Config.VELOCIDAD_GUARDIA_PATRULLA
	if estado == "Persecucion" then
		g.icono.Text, g.icono.TextColor3 = "!", Color3.fromRGB(255, 60, 50)
	elseif estado == "Investigar" then
		g.icono.Text, g.icono.TextColor3 = "?", Color3.fromRGB(255, 210, 60)
	else
		g.icono.Text = ""
	end
end
Guardias.poner = poner

local function crear(i, ruta)
	local modelo, hum, root = Personajes.crear(Personajes.aspectoGuardia(), "Guardia" .. i, ruta.puntos[1], Guardias.carpeta)
	Personajes.vestirGuardia(modelo)
	Personajes.animar(hum)
	hum.WalkSpeed = Config.VELOCIDAD_GUARDIA_PATRULLA
	local cabeza = modelo:WaitForChild("Head")

	local bb = Instance.new("BillboardGui")
	bb.Size = UDim2.fromOffset(60, 60)
	bb.StudsOffset = Vector3.new(0, 3, 0)
	bb.AlwaysOnTop = true
	bb.Adornee = cabeza
	bb.Parent = cabeza
	local icono = Instance.new("TextLabel")
	icono.Size = UDim2.fromScale(1, 1)
	icono.BackgroundTransparency = 1
	icono.Font = Enum.Font.GothamBlack
	icono.TextScaled = true
	icono.TextStrokeTransparency = 0
	icono.Text = ""
	icono.Parent = bb

	local g = {
		modelo = modelo, hum = hum, root = root, cabeza = cabeza, icono = icono,
		ruta = ruta.puntos, indice = 2, estado = "Patrulla", objetivo = nil, vistos = {},
		camino = Movimiento.camino(true),
	}
	table.insert(Guardias.lista, g)
	return g
end

local function vida(g)
	while g.modelo.Parent do
		if g.estado == "Patrulla" then
			local destino = g.ruta[g.indice]
			g.indice = g.indice % #g.ruta + 1
			Movimiento.caminarA(g.hum, g.root, g.camino, destino, function()
				return g.estado ~= "Patrulla"
			end)
			if g.estado == "Patrulla" then -- se para a echar un vistazo
				local a = rng:NextNumber(0, math.pi * 2)
				Movimiento.mirarHacia(g.root, g.root.Position + Vector3.new(math.cos(a), 0, math.sin(a)))
				local t0, pausa = os.clock(), rng:NextNumber(1, 3)
				while g.estado == "Patrulla" and os.clock() - t0 < pausa do
					task.wait(0.1)
				end
			end
		elseif g.estado == "Investigar" then
			local proot = raiz(g.objetivo)
			if not proot then
				poner(g, "Patrulla")
			elseif (proot.Position - g.root.Position).Magnitude > 9 then
				Movimiento.caminarA(g.hum, g.root, g.camino, proot.Position, function()
					return g.estado ~= "Investigar" or (proot.Position - g.root.Position).Magnitude < 8
				end)
			else
				g.hum:MoveTo(g.root.Position)
				Movimiento.mirarHacia(g.root, proot.Position)
				task.wait(0.3)
			end
		elseif g.estado == "Persecucion" then
			local proot = raiz(g.objetivo)
			if not proot then
				poner(g, "Patrulla")
			else
				local t0 = os.clock()
				Movimiento.caminarA(g.hum, g.root, g.camino, proot.Position, function()
					return g.estado ~= "Persecucion" or os.clock() - t0 > 0.5
				end)
			end
		end
		task.wait()
	end
end

function Guardias.iniciar()
	local n = math.min(Config.NUM_GUARDIAS, #Mapa.rutas)
	for i = 1, n do
		task.spawn(function()
			task.wait(i * 0.2)
			vida(crear(i, Mapa.rutas[i]))
		end)
	end
end

-- ¿Ve este guardia al personaje?
local paramsVista = RaycastParams.new()
paramsVista.FilterType = Enum.RaycastFilterType.Exclude
local COS_VISION = math.cos(math.rad(Config.VISION_ANGULO))

function Guardias.excluirDeLaVista(lista)
	paramsVista.FilterDescendantsInstances = lista
end

function Guardias.ve(g, char, root)
	local ojos = g.cabeza.Position
	local hacia = (root.Position + Vector3.new(0, 1.5, 0)) - ojos
	local dist = hacia.Magnitude
	if dist > Config.VISION_DISTANCIA then
		return false
	end
	if dist > 6 then
		local h = Vector3.new(hacia.X, 0, hacia.Z)
		if h.Magnitude > 0 and g.root.CFrame.LookVector:Dot(h.Unit) < COS_VISION then
			return false
		end
	end
	local res = workspace:Raycast(ojos, hacia, paramsVista)
	return res == nil or res.Instance:IsDescendantOf(char)
end

local function encargado(player)
	for _, g in ipairs(Guardias.lista) do
		if g.objetivo == player and g.estado ~= "Patrulla" then
			return g
		end
	end
	return nil
end

local function masCercano(pos)
	local mejor, dmin = nil, math.huge
	for _, g in ipairs(Guardias.lista) do
		if g.estado == "Patrulla" then
			local d = (g.root.Position - pos).Magnitude
			if d < dmin then
				mejor, dmin = g, d
			end
		end
	end
	return mejor
end

-- Decisiones de todos los guardias (cada 0,2 s). 'datos' es la tabla de jugadores de Partidas.
function Guardias.actualizar(datos, ahora)
	for _, g in ipairs(Guardias.lista) do
		local d = g.objetivo and datos[g.objetivo]
		local ultimo = d and math.max(g.vistos[g.objetivo] or 0, d.ultimaCamara or 0) or 0
		if g.estado == "Persecucion" then
			local proot = raiz(g.objetivo)
			if not d or d.estado ~= "Jugando" or not proot then
				poner(g, "Patrulla")
			elseif ahora - ultimo > Config.TIEMPO_PERDER_RASTRO then
				d.sospecha = math.min(d.sospecha, S.investigar + 10)
				Guardias.alAvisar(g.objetivo, "Has despistado al guardia...")
				poner(g, "Patrulla")
			elseif (proot.Position - g.root.Position).Magnitude < Config.DISTANCIA_CAPTURA then
				Guardias.alCapturar(g.objetivo)
			end
		else
			local mejor, maxS = nil, -1
			for player, dj in pairs(datos) do
				if dj.estado == "Jugando" and ahora - (g.vistos[player] or 0) < 0.5 and dj.sospecha > maxS then
					mejor, maxS = player, dj.sospecha
				end
			end
			if mejor and maxS >= S.perseguir then
				poner(g, "Persecucion", mejor)
				Guardias.alAvisar(mejor, "¡Te han descubierto! ¡Corre!")
			elseif mejor and maxS >= S.investigar and g.estado == "Patrulla" then
				poner(g, "Investigar", mejor)
			elseif g.estado == "Investigar" then
				if not d or d.estado ~= "Jugando" or d.sospecha < S.calmarse or ahora - ultimo > 5 then
					poner(g, "Patrulla")
				end
			end
		end
	end

	-- Las cámaras avisan al guardia libre más cercano
	for player, d in pairs(datos) do
		if d.estado == "Jugando" and ahora - (d.ultimaCamara or 0) < 0.5 and d.sospecha >= S.investigar then
			local g = encargado(player)
			local root = raiz(player)
			if root and (not g or (g.estado == "Investigar" and d.sospecha >= S.perseguir)) then
				g = g or masCercano(root.Position)
				if g then
					if d.sospecha >= S.perseguir then
						poner(g, "Persecucion", player)
						Guardias.alAvisar(player, "¡Una cámara te ha visto! Viene un guardia...")
					else
						poner(g, "Investigar", player)
					end
				end
			end
		end
	end
end

function Guardias.soltar(player)
	for _, g in ipairs(Guardias.lista) do
		g.vistos[player] = nil
		if g.objetivo == player then
			poner(g, "Patrulla")
		end
	end
end

return Guardias
