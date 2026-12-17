-- Guardias: Patrulla -> Observar (mira a alguien un rato) -> Investigar (?, te sigue) -> Persecución (!) -> Captura
-- Andan tranquilos y sin saltar; solo corren (y saltan) cuando persiguen.
local Compartido = game:GetService("ReplicatedStorage"):WaitForChild("Compartido")
local Config = require(Compartido:WaitForChild("Config"))
local Mapa = require(script.Parent.Mapa)
local Personajes = require(script.Parent.Personajes)
local Movimiento = require(script.Parent.Movimiento)
local NPCs = require(script.Parent.NPCs)

local S = Config.SOSPECHA
local Guardias = {}
Guardias.lista = {}
Guardias.alCapturar = function(_player) end
Guardias.alAvisar = function(_player, _texto) end
Guardias.alerta = false -- se pone a true cuando un guardia nota que falta una pieza
Guardias.activo = false -- los guardias IA solo salen en el modo de un jugador (en equipos, los guardias son jugadores)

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

local VELOCIDAD = {
	Patrulla = Config.VELOCIDAD_GUARDIA_PATRULLA,
	Observar = Config.VELOCIDAD_GUARDIA_PATRULLA,
	Investigar = Config.VELOCIDAD_GUARDIA_SEGUIR,
	Persecucion = Config.VELOCIDAD_GUARDIA_PERSECUCION,
}

local function poner(g, estado, objetivo)
	g.estado, g.objetivo = estado, objetivo
	g.desde = os.clock()
	g.hum.WalkSpeed = VELOCIDAD[estado] + ((Guardias.alerta and estado ~= "Persecucion") and 1 or 0)
	Movimiento.sinSalto(g.hum, estado ~= "Persecucion")
	if estado ~= "Observar" then
		g.observado = nil
	end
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
		camino = Movimiento.camino(false), caminoPersecucion = Movimiento.camino(true),
		proximaObservacion = os.clock() + rng:NextNumber(8, 25),
	}
	poner(g, "Patrulla")
	table.insert(Guardias.lista, g)
	if not Guardias.activo then
		modelo.Parent = nil
	end
	return g
end

local function quieto(g)
	g.hum:MoveTo(g.root.Position)
end

local function vida(g)
	while true do
		if not Guardias.activo or not g.modelo.Parent then
			task.wait(0.5)
		elseif g.estado == "Patrulla" then
			local destino = g.ruta[g.indice]
			g.indice = g.indice % #g.ruta + 1
			Movimiento.caminarA(g.hum, g.root, g.camino, destino, function()
				return g.estado ~= "Patrulla" or not Guardias.activo
			end)
			if g.estado == "Patrulla" then -- se para a echar un vistazo
				local a = rng:NextNumber(0, math.pi * 2)
				Movimiento.mirarHacia(g.root, g.root.Position + Vector3.new(math.cos(a), 0, math.sin(a)))
				local t0, pausa = os.clock(), rng:NextNumber(1.5, 4)
				while g.estado == "Patrulla" and os.clock() - t0 < pausa do
					task.wait(0.1)
				end
			end
		elseif g.estado == "Observar" then
			quieto(g)
			local o = g.observado
			if o and o.root and o.root.Parent then
				if (o.root.Position - g.root.Position).Magnitude > Config.DISTANCIA_SEGUIR + 2 then
					g.hum:MoveTo(o.root.Position) -- le sigue unos pasos para no perderle de vista
				else
					Movimiento.mirarHacia(g.root, o.root.Position)
				end
			end
			task.wait(0.2)
		elseif g.estado == "Investigar" then
			-- No te deja en paz: te sigue con la mirada y de sala en sala, a distancia (no se te echa encima)
			local proot = raiz(g.objetivo)
			if not proot then
				poner(g, "Patrulla")
			elseif (proot.Position - g.root.Position).Magnitude > Config.DISTANCIA_SEGUIR + 1.5 then
				local t0 = os.clock()
				Movimiento.caminarA(g.hum, g.root, g.camino, proot.Position, function()
					return g.estado ~= "Investigar" or os.clock() - t0 > 1.2
						or (proot.Position - g.root.Position).Magnitude < Config.DISTANCIA_SEGUIR
				end)
			else
				quieto(g)
				Movimiento.mirarHacia(g.root, proot.Position)
				task.wait(0.2)
			end
		elseif g.estado == "Persecucion" then
			local proot = raiz(g.objetivo)
			if not proot then
				poner(g, "Patrulla")
			else
				local t0 = os.clock()
				Movimiento.caminarA(g.hum, g.root, g.caminoPersecucion, proot.Position, function()
					return g.estado ~= "Persecucion" or os.clock() - t0 > 0.5
				end)
			end
		end
		task.wait()
	end
end

-- Saca o guarda a los guardias IA
function Guardias.activar(si)
	Guardias.activo = si
	Guardias.alerta = false
	for _, g in ipairs(Guardias.lista) do
		g.vistos = {}
		if si then
			g.modelo.Parent = Guardias.carpeta
			g.modelo:PivotTo(CFrame.new(g.ruta[1] + Vector3.new(0, 3, 0)))
			pcall(function()
				g.root:SetNetworkOwner(nil)
			end)
			g.indice = 2
			poner(g, "Patrulla")
		else
			g.modelo.Parent = nil
		end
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

-- ¿Ve este guardia a esta persona?
local paramsVista = RaycastParams.new()
paramsVista.FilterType = Enum.RaycastFilterType.Exclude
local COS_VISION = math.cos(math.rad(Config.VISION_ANGULO))

function Guardias.excluirDeLaVista(lista)
	paramsVista.FilterDescendantsInstances = lista
end

function Guardias.ve(g, char, root, distancia)
	local ojos = g.cabeza.Position
	local hacia = (root.Position + Vector3.new(0, 1.5, 0)) - ojos
	local dist = hacia.Magnitude
	if dist > (distancia or Config.VISION_DISTANCIA) then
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

-- ¿Ve este guardia un sitio concreto (por ejemplo, el hueco de un cuadro robado)?
function Guardias.veLugar(g, pos, distancia)
	local ojos = g.cabeza.Position
	local hacia = pos - ojos
	if hacia.Magnitude > distancia then
		return false
	end
	local h = Vector3.new(hacia.X, 0, hacia.Z)
	if h.Magnitude > 3 and g.root.CFrame.LookVector:Dot(h.Unit) < COS_VISION then
		return false
	end
	local res = workspace:Raycast(ojos, hacia * 0.97, paramsVista)
	return res == nil
end

-- ¿Qué guardia está observando a este jugador ahora mismo?
function Guardias.observando(player)
	for _, g in ipairs(Guardias.lista) do
		if g.estado == "Observar" and g.observado and g.observado.player == player then
			return g
		end
	end
	return nil
end

-- Elige a alguien a quien mirar un rato: un visitante cualquiera... o tú.
local function elegirObservado(g, datos, ahora)
	local candidatos = {}
	for player, d in pairs(datos) do
		local root = raiz(player)
		if d.estado == "Jugando" and root and ahora - (g.vistos[player] or 0) < 0.5
			and (root.Position - g.root.Position).Magnitude < Config.DISTANCIA_OBSERVAR then
			-- Cuanto más raro te ve, más probable que se fije en ti
			local peso = 1 + d.sospecha / 10
			if (d.radioHasta or 0) > ahora then
				peso += 4 -- otro guardia ha avisado por radio de que eres sospechoso
			end
			if Guardias.alerta then
				peso += 2
			end
			for _ = 1, math.floor(peso) do
				table.insert(candidatos, { root = root, player = player })
			end
		end
	end
	for _ = 1, 6 do
		local n = NPCs.lista[rng:NextInteger(1, math.max(1, #NPCs.lista))]
		if n and n.root.Parent and (n.root.Position - g.root.Position).Magnitude < Config.DISTANCIA_OBSERVAR
			and Guardias.ve(g, n.modelo, n.root, Config.DISTANCIA_OBSERVAR) then
			table.insert(candidatos, { root = n.root })
		end
	end
	if #candidatos == 0 then
		return nil
	end
	return candidatos[rng:NextInteger(1, #candidatos)]
end

-- Decisiones de todos los guardias (cada 0,2 s). 'datos' es la tabla de jugadores de Partidas.
function Guardias.actualizar(datos, ahora)
	for _, g in ipairs(Guardias.lista) do
		local d = g.objetivo and datos[g.objetivo]
		local ultimo = d and (g.vistos[g.objetivo] or 0) or 0
		if g.estado == "Persecucion" then
			local proot = raiz(g.objetivo)
			if not d or d.estado ~= "Jugando" or not proot then
				poner(g, "Patrulla")
			elseif ahora - ultimo > Config.TIEMPO_PERDER_RASTRO then
				d.sospecha = math.min(d.sospecha, S.investigar + 10)
				Guardias.alAvisar(g.objetivo, "Has despistado al guardia... vuelve a ser un NPC")
				poner(g, "Patrulla")
			elseif (proot.Position - g.root.Position).Magnitude < Config.DISTANCIA_CAPTURA then
				Guardias.alCapturar(g.objetivo)
			end
		elseif g.estado == "Investigar" then
			if not d or d.estado ~= "Jugando" then
				poner(g, "Patrulla")
			elseif d.sospecha >= S.perseguir then
				poner(g, "Persecucion", g.objetivo)
				Guardias.alAvisar(g.objetivo, "¡Te han descubierto! ¡Corre!")
			elseif d.sospecha < S.calmarse and ahora - g.desde > Config.TIEMPO_MIN_SEGUIR then
				Guardias.alAvisar(g.objetivo, "El guardia ha perdido el interés... por ahora")
				poner(g, "Patrulla")
			elseif ahora - ultimo > 12 then -- te ha perdido de vista mucho rato
				poner(g, "Patrulla")
			end
		else
			-- Patrulla u Observar: ¿hay algún jugador raro a la vista?
			local mejor, maxS = nil, -1
			for player, dj in pairs(datos) do
				if dj.estado == "Jugando" and ahora - (g.vistos[player] or 0) < 0.5 and dj.sospecha > maxS then
					mejor, maxS = player, dj.sospecha
				end
			end
			local ocupado = false
			for _, otro in ipairs(Guardias.lista) do
				if otro ~= g and otro.objetivo == mejor and otro.estado ~= "Patrulla" and otro.estado ~= "Observar" then
					ocupado = true
				end
			end
			if mejor and maxS >= S.perseguir then
				poner(g, "Persecucion", mejor)
				Guardias.alAvisar(mejor, "¡Te han descubierto! ¡Corre!")
			elseif mejor and maxS >= S.investigar and not ocupado then
				poner(g, "Investigar", mejor)
				datos[mejor].radioHasta = ahora + 45 -- avisa por radio a los demás
				Guardias.alAvisar(mejor, "Un guardia sospecha de ti y te sigue: ¡compórtate como un NPC!")
			elseif g.estado == "Observar" then
				local o = g.observado
				if ahora > g.finObservar or not o or not o.root.Parent then
					poner(g, "Patrulla")
				end
			elseif ahora > g.proximaObservacion then
				g.proximaObservacion = ahora + (Guardias.alerta and rng:NextNumber(8, 18) or rng:NextNumber(12, 28))
				local o = elegirObservado(g, datos, ahora)
				if o then
					poner(g, "Observar")
					g.observado = o
					g.finObservar = ahora + rng:NextNumber(4, 7) -- como un vigilante de verdad: le sigue unos segundos
				end
			end
		end
	end
end

function Guardias.soltar(player)
	for _, g in ipairs(Guardias.lista) do
		g.vistos[player] = nil
		if g.objetivo == player or (g.observado and g.observado.player == player) then
			poner(g, "Patrulla")
		end
	end
end

return Guardias
