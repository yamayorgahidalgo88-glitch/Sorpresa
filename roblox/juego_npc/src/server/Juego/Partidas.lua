-- Partidas: lobby, misión, medidor de sospecha, acciones (robar/foto/cambiar), victoria y derrota.
local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local Compartido = ReplicatedStorage:WaitForChild("Compartido")
local Config = require(Compartido:WaitForChild("Config"))
local Misiones = require(Compartido:WaitForChild("Misiones"))
local Mapa = require(script.Parent.Mapa)
local Personajes = require(script.Parent.Personajes)
local Guardias = require(script.Parent.Guardias)
local Camaras = require(script.Parent.Camaras)
local NPCs = require(script.Parent.NPCs)

local S = Config.SOSPECHA
local Partidas = {}
local datos = {} -- [player] = { estado, sospecha, ... }
local rng = Random.new()

-- Remotos ------------------------------------------------------------------
local remotos = Instance.new("Folder")
remotos.Name = "Remotos"
local function remoto(nombre)
	local r = Instance.new("RemoteEvent")
	r.Name = nombre
	r.Parent = remotos
	return r
end
local Evento = remoto("Evento") -- servidor -> cliente
local Jugar = remoto("Jugar") -- cliente -> servidor
local Empezar = remoto("Empezar")
local Accion = remoto("Accion")
local Volver = remoto("Volver")
remotos.Parent = ReplicatedStorage

local function enviar(player, tabla)
	if player.Parent then
		Evento:FireClient(player, tabla)
	end
end

-- Piezas robadas: se esconden durante la partida y vuelven al terminar ------
local escondidas = {}
local function esconder(pieza, accion)
	if not pieza or escondidas[pieza] then
		return
	end
	local guardado = {}
	if accion == "Cambiar" then -- el cuadro se vuelve una copia sin gracia
		local gui = pieza:FindFirstChildOfClass("SurfaceGui")
		guardado = { color = pieza.Color, gui = gui }
		if gui then
			gui.Enabled = false
		end
		pieza.Color = Color3.fromRGB(150, 120, 100)
	else
		local partes = pieza:IsA("BasePart") and { pieza } or pieza:GetDescendants()
		for _, p in ipairs(partes) do
			if p:IsA("BasePart") then
				guardado[p] = p.Transparency
				p.Transparency = 1
			elseif p:IsA("Light") then
				guardado[p] = p.Enabled
				p.Enabled = false
			end
		end
	end
	escondidas[pieza] = { accion = accion, guardado = guardado }
end

local function restaurarTodo()
	for pieza, info in pairs(escondidas) do
		if info.accion == "Cambiar" then
			pieza.Color = info.guardado.color
			if info.guardado.gui then
				info.guardado.gui.Enabled = true
			end
		else
			for obj, v in pairs(info.guardado) do
				if obj:IsA("BasePart") then
					obj.Transparency = v
				elseif obj:IsA("Light") then
					obj.Enabled = v
				end
			end
		end
	end
	escondidas = {}
end

-- Lobby ----------------------------------------------------------------------
local function aLobby(player)
	local d = datos[player]
	if not d then
		return
	end
	d.estado = "Lobby"
	d.sospecha, d.mision, d.objetivos = 0, nil, nil
	Guardias.soltar(player)
	player:SetAttribute("Sospecha", 0)
	player:SetAttribute("Estado", "Oculto")
	local char = player.Character
	local root = char and char:FindFirstChild("HumanoidRootPart")
	if root then
		char:PivotTo(Mapa.marcador("LobbySpawn").CFrame)
		root.Anchored = true
	end
	enviar(player, { tipo = "Lobby" })
end

local function alAparecer(player, char)
	local hum = char:WaitForChild("Humanoid")
	hum.DisplayDistanceType = Enum.HumanoidDisplayDistanceType.None
	hum.WalkSpeed = Config.VELOCIDAD_ANDAR
	local t0 = os.clock()
	while not player:HasAppearanceLoaded() and os.clock() - t0 < 5 do
		task.wait(0.1)
	end
	if not char.Parent then
		return
	end
	pcall(function()
		hum:ApplyDescription(Personajes.aspectoAleatorio())
	end)
	Personajes.vestir(char)
	aLobby(player)
end

local function alEntrar(player)
	if datos[player] then
		return
	end
	datos[player] = { estado = "Lobby", sospecha = 0, ultimoSentado = 0 }
	player:SetAttribute("Sospecha", 0)
	player:SetAttribute("Estado", "Oculto")
	player.CharacterAdded:Connect(function(char)
		alAparecer(player, char)
	end)
	if player.Character then
		task.spawn(alAparecer, player, player.Character)
	end
end

-- Misión ----------------------------------------------------------------------
local function prepararObjetivos(mision)
	local lista = {}
	for _, nombre in ipairs(mision.objetivos) do
		local prefijo, cantidad = string.match(nombre, "^(%w+)%*(%d+)$")
		if prefijo then
			local candidatos = {}
			for id, o in pairs(Mapa.objetivos) do
				if string.sub(id, 1, #prefijo) == prefijo then
					table.insert(candidatos, o)
				end
			end
			for _ = 1, math.min(tonumber(cantidad), #candidatos) do
				table.insert(lista, table.remove(candidatos, rng:NextInteger(1, #candidatos)))
			end
		elseif Mapa.objetivos[nombre] then
			table.insert(lista, Mapa.objetivos[nombre])
		end
	end
	local res = {}
	for _, o in ipairs(lista) do
		table.insert(res, { id = o.id, nombre = o.nombre, accion = o.accion, tiempo = o.tiempo, pos = o.pos, sala = o.sala,
			pieza = o.pieza, hecho = false, progreso = 0 })
	end
	return res
end

local function paraCliente(objetivos)
	local t = {}
	for _, o in ipairs(objetivos) do
		table.insert(t, { id = o.id, nombre = o.nombre, accion = o.accion, pos = o.pos, sala = o.sala, hecho = o.hecho })
	end
	return t
end

Jugar.OnServerEvent:Connect(function(player, _mapa)
	local d = datos[player]
	if not d or d.estado ~= "Lobby" then
		return
	end
	local mision = Misiones[rng:NextInteger(1, #Misiones)]
	d.estado = "Briefing"
	d.mision = mision
	d.objetivos = prepararObjetivos(mision)
	enviar(player, { tipo = "Mision", titulo = mision.titulo, texto = mision.texto, objetivos = paraCliente(d.objetivos) })
end)

Empezar.OnServerEvent:Connect(function(player)
	local d = datos[player]
	local char = player.Character
	local root = char and char:FindFirstChild("HumanoidRootPart")
	if not d or d.estado ~= "Briefing" or not root then
		return
	end
	restaurarTodo()
	d.estado = "Jugando"
	d.sospecha, d.sospechaMax = 0, 0
	d.inicio = os.clock()
	d.accionando, d.accionObjetivo = false, nil
	d.ultimaCamara = 0
	local entrada = Mapa.marcador("EntradaMuseo").CFrame
	char:PivotTo(entrada * CFrame.new(rng:NextNumber(-4, 4), 0, 0))
	root.Anchored = false
	enviar(player, { tipo = "Inicio", objetivos = paraCliente(d.objetivos), tiempo = Config.TIEMPO_PARTIDA,
		salida = Mapa.marcador("Salida").Position })
end)

Volver.OnServerEvent:Connect(function(player)
	local d = datos[player]
	if d and (d.estado == "Fin" or d.estado == "Briefing") then
		if d.estado == "Fin" then
			player:LoadCharacter() -- nuevo disfraz y vuelta al lobby
		else
			aLobby(player)
		end
	end
end)

Accion.OnServerEvent:Connect(function(player, pulsando)
	local d = datos[player]
	if d and d.estado == "Jugando" then
		d.accionando = pulsando == true
	end
end)

local function terminar(player, gano, motivo)
	local d = datos[player]
	if not d or d.estado ~= "Jugando" then
		return
	end
	d.estado = "Fin"
	Guardias.soltar(player)
	local char = player.Character
	local root = char and char:FindFirstChild("HumanoidRootPart")
	if root then
		root.Anchored = true
	end
	local hechos = 0
	for _, o in ipairs(d.objetivos) do
		if o.hecho then
			hechos += 1
		end
	end
	enviar(player, { tipo = "Fin", gano = gano, motivo = motivo, tiempo = math.floor(os.clock() - d.inicio),
		sospechaMax = math.floor(d.sospechaMax), hechos = hechos, total = #d.objetivos })
	task.delay(1, function()
		local alguien = false
		for _, dj in pairs(datos) do
			if dj.estado == "Jugando" then
				alguien = true
			end
		end
		if not alguien then
			restaurarTodo()
		end
	end)
end

Guardias.alCapturar = function(player)
	terminar(player, false, "¡Te ha pillado un guardia!")
end
Guardias.alAvisar = function(player, texto)
	enviar(player, { tipo = "Aviso", texto = texto })
end

-- Comprobaciones de comportamiento ------------------------------------------------
local function disimulando(hum, root, velocidad)
	if hum.Sit then
		return true
	end
	if velocidad > 1 then
		return false
	end
	for _, p in ipairs(Mapa.puntos) do
		if not p.asiento then
			local plano = Vector3.new(p.pos.X - root.Position.X, 0, p.pos.Z - root.Position.Z)
			if plano.Magnitude < 4.5 then
				local dir = Vector3.new(p.mirar.X - root.Position.X, 0, p.mirar.Z - root.Position.Z)
				if dir.Magnitude > 0 and root.CFrame.LookVector:Dot(dir.Unit) > 0.5 then
					return true
				end
			end
		end
	end
	return false
end

local function objetivoCercano(d, pos)
	for _, o in ipairs(d.objetivos) do
		if not o.hecho and (o.pos - pos).Magnitude <= Config.DISTANCIA_ACCION then
			return o
		end
	end
	return nil
end

local function todosHechos(d)
	for _, o in ipairs(d.objetivos) do
		if not o.hecho then
			return false
		end
	end
	return true
end

-- Bucle principal -----------------------------------------------------------------
local function tick(dt)
	local ahora = os.clock()
	for player, d in pairs(datos) do
		if d.estado ~= "Jugando" then
			continue
		end
		local char = player.Character
		local hum = char and char:FindFirstChildOfClass("Humanoid")
		local root = char and char:FindFirstChild("HumanoidRootPart")
		if not hum or not root or hum.Health <= 0 then
			continue
		end

		-- Tiempo
		local restante = Config.TIEMPO_PARTIDA - (ahora - d.inicio)
		if restante <= 0 then
			terminar(player, false, "Se acabó el tiempo")
			continue
		end

		-- Acción (robar / foto / cambiar)
		local accionActual = nil
		local o = d.accionando and objetivoCercano(d, root.Position) or nil
		if o and hum.MoveDirection.Magnitude < 0.1 then
			accionActual = o.accion
			o.progreso += dt
			enviar(player, { tipo = "Progreso", id = o.id, valor = math.clamp(o.progreso / o.tiempo, 0, 1) })
			if o.progreso >= o.tiempo then
				o.hecho = true
				esconder(o.pieza, o.accion)
				local texto = o.accion == "Foto" and "📸 ¡Foto hecha!" or (o.accion == "Cambiar" and "🖼 ¡Cambiazo hecho!"
					or "💎 ¡Lo tienes!")
				enviar(player, { tipo = "Objetivo", id = o.id, texto = texto, todos = todosHechos(d) })
			end
		elseif d.accionObjetivo and d.accionObjetivo ~= o then
			d.accionObjetivo.progreso = d.accionObjetivo.hecho and d.accionObjetivo.progreso or 0
			enviar(player, { tipo = "Progreso", id = d.accionObjetivo.id, valor = 0 })
		end
		d.accionObjetivo = o

		-- Victoria
		if todosHechos(d) and Mapa.dentro(Mapa.marcador("Salida"), root.Position) then
			terminar(player, true)
			continue
		end

		-- Comportamiento
		local vel = Vector3.new(root.AssemblyLinearVelocity.X, 0, root.AssemblyLinearVelocity.Z).Magnitude
		if hum.Sit then
			d.ultimoSentado = ahora
		end
		local st = hum:GetState()
		local enAire = st == Enum.HumanoidStateType.Jumping or st == Enum.HumanoidStateType.Freefall
			or math.abs(root.AssemblyLinearVelocity.Y) > 8
		local saltando = enAire and ahora - d.ultimoSentado > 1
		local corriendo = vel > Config.UMBRAL_CORRER
		local enZona = Mapa.zonaEn(root.Position) ~= nil
		local disimula = disimulando(hum, root, vel)

		local vistoG, vistoC, cerca = false, false, false
		for _, g in ipairs(Guardias.lista) do
			if Guardias.ve(g, char, root) then
				vistoG = true
				g.vistos[player] = ahora
				if (g.root.Position - root.Position).Magnitude < 6 then
					cerca = true
				end
			end
		end
		for _, c in ipairs(Camaras.lista) do
			if Camaras.ve(c, char, root) then
				vistoC = true
				d.ultimaCamara = ahora
				break
			end
		end

		local delta
		if vistoG or vistoC then
			delta = 0
			if corriendo then delta += S.correr end
			if saltando then delta += S.saltar end
			if enZona then delta += S.zonaProhibida end
			if cerca then delta += S.cercaGuardia end
			if accionActual == "Foto" then
				delta += S.foto
			elseif accionActual then
				delta += S.robar
			end
			if delta == 0 then
				delta = disimula and S.disimulando or S.vistoNormal
			end
		else
			delta = disimula and S.disimulando or S.noVisto
		end
		d.sospecha = math.clamp(d.sospecha + delta * dt, 0, 100)
		d.vistoG, d.vistoC = vistoG, vistoC
	end

	Guardias.actualizar(datos, ahora)

	-- Estado para la pantalla del jugador
	for player, d in pairs(datos) do
		if d.estado == "Jugando" then
			local estado = d.vistoG and "Visto" or (d.vistoC and "Camara" or "Oculto")
			for _, g in ipairs(Guardias.lista) do
				if g.objetivo == player then
					if g.estado == "Persecucion" then
						estado = "Persecucion"
						d.sospecha = 100
					elseif estado ~= "Persecucion" and g.estado == "Investigar" then
						estado = "Investigando"
					end
				end
			end
			d.sospechaMax = math.max(d.sospechaMax or 0, d.sospecha)
			player:SetAttribute("Sospecha", math.floor(d.sospecha + 0.5))
			player:SetAttribute("Estado", estado)
			player:SetAttribute("Restante", math.max(0, math.floor(Config.TIEMPO_PARTIDA - (os.clock() - d.inicio))))
		end
	end
end

function Partidas.iniciar()
	-- Lo que no tapa la vista: cristales, cordones y barreras invisibles
	local excluir = { NPCs.carpeta, Guardias.carpeta, workspace.Juego.Camaras }
	for _, p in ipairs(workspace:WaitForChild("Museo"):GetDescendants()) do
		if p:IsA("BasePart") and (p.Name == "Barrera" or p.Name == "Cristal" or p.Name == "Cordon" or p.Name == "Poste"
			or p.Name == "Claraboya" or p.Name == "Laser") then
			table.insert(excluir, p)
		end
	end
	Guardias.excluirDeLaVista(excluir)
	Camaras.excluirDeLaVista(excluir)

	Players.PlayerAdded:Connect(alEntrar)
	for _, p in ipairs(Players:GetPlayers()) do
		alEntrar(p)
	end
	Players.PlayerRemoving:Connect(function(player)
		Guardias.soltar(player)
		datos[player] = nil
	end)
	task.spawn(function()
		while true do
			tick(task.wait(0.2))
		end
	end)
end

return Partidas
