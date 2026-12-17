-- Partidas: lobby compartido, reparto de papeles (ladrones / guardias), misión, detenciones, celda y final.
-- Con 2 o más jugadores: ladrones contra guardias, todos personas.
-- Con 1 jugador: modo práctica contra guardias IA (con barra de sospecha).
local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local Teams = game:GetService("Teams")
local Compartido = ReplicatedStorage:WaitForChild("Compartido")
local Config = require(Compartido:WaitForChild("Config"))
local Misiones = require(Compartido:WaitForChild("Misiones"))
local Mapa = require(script.Parent.Mapa)
local Personajes = require(script.Parent.Personajes)
local Guardias = require(script.Parent.Guardias)
local NPCs = require(script.Parent.NPCs)
local Movimiento = require(script.Parent.Movimiento)
local Sospecha = require(script.Parent.Sospecha)

local Partidas = {}
local datos = {} -- [player] = { estado = Lobby|Apuntado|Briefing|Jugando|Atrapado|Fin, rol = Ladron|Guardia, ... }
local rng = Random.new()

local ronda = nil -- la partida en marcha (una por servidor)
local cuentaHasta = nil -- cuenta atrás del lobby

-- Equipos (sirven también para el chat de equipo: la "radio")
local function equipo(nombre, color)
	local t = Teams:FindFirstChild(nombre) or Instance.new("Team")
	t.Name = nombre
	t.TeamColor = BrickColor.new(color)
	t.AutoAssignable = false
	t.Parent = Teams
	return t
end
local EQUIPO = { Ladron = equipo("Ladrones", "Bright red"), Guardia = equipo("Guardias", "Bright blue") }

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
local Levantarse = remoto("Levantarse")
local Detener = remoto("Detener")
remotos.Parent = ReplicatedStorage

local function enviar(player, tabla)
	if player.Parent then
		Evento:FireClient(player, tabla)
	end
end

local function aTodos(tabla, filtro)
	for player, d in pairs(datos) do
		if not filtro or filtro(d) then
			enviar(player, tabla)
		end
	end
end

local function participantes()
	local t = {}
	if ronda then
		for player in pairs(ronda.jugadores) do
			if datos[player] and player.Parent then
				table.insert(t, player)
			end
		end
	end
	return t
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
				guardado[p] = { p.Transparency, p.CanQuery }
				p.Transparency = 1
				p.CanQuery = false -- que no tape la vista al hueco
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
					obj.Transparency, obj.CanQuery = v[1], v[2]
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
	d.estado, d.rol = "Lobby", nil
	d.sospecha, d.objetivos = 0, nil
	Guardias.soltar(player)
	player.Team = nil
	player.Neutral = true
	player:SetAttribute("Rol", "")
	player:SetAttribute("Sospecha", 0)
	player:SetAttribute("Estado", "Oculto")
	player:SetAttribute("Motivo", "")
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

local function todosHechos()
	for _, o in ipairs(ronda.objetivos) do
		if not o.hecho then
			return false
		end
	end
	return true
end

local function contar()
	local ladrones, libres, guardias = 0, 0, 0
	for _, player in ipairs(participantes()) do
		local d = datos[player]
		if d.rol == "Ladron" then
			ladrones += 1
			if d.estado == "Jugando" then
				libres += 1
			end
		elseif d.rol == "Guardia" then
			guardias += 1
		end
	end
	return ladrones, libres, guardias
end

-- Reparto de papeles y briefing -----------------------------------------------
local function empezarRonda()
	cuentaHasta = nil
	local lista = {}
	for player, d in pairs(datos) do
		if d.estado == "Apuntado" and player.Parent then
			table.insert(lista, player)
		end
	end
	if #lista == 0 then
		return
	end
	-- Barajar
	for i = #lista, 2, -1 do
		local j = rng:NextInteger(1, i)
		lista[i], lista[j] = lista[j], lista[i]
	end
	local modo = #lista == 1 and "Solo" or "Equipos"
	local numGuardias = 0
	if modo == "Equipos" then
		numGuardias = #lista <= 3 and 1 or (#lista <= 6 and 2 or 3)
	end
	local mision = Misiones[rng:NextInteger(1, #Misiones)]
	ronda = {
		modo = modo, mision = mision, objetivos = prepararObjetivos(mision), jugadores = {}, huecos = {},
		estado = "Briefing", briefingHasta = os.clock() + (modo == "Solo" and 9999 or Config.TIEMPO_BRIEFING),
	}
	restaurarTodo()
	local numLadrones = #lista - numGuardias
	-- Más gente en el museo cuantos más ladrones haya que esconder (aparecen durante el briefing)
	NPCs.ajustar(modo == "Solo" and Config.NUM_NPCS or Config.NPCS_EQUIPOS + Config.NPCS_POR_LADRON * numLadrones)
	for i, player in ipairs(lista) do
		local d = datos[player]
		ronda.jugadores[player] = true
		d.rol = i <= numGuardias and "Guardia" or "Ladron"
		d.estado = "Briefing"
		d.listo = false
		d.objetivos = ronda.objetivos
		d.cargas = Config.DETENCIONES
		player.Neutral = false
		player.Team = EQUIPO[d.rol]
		player:SetAttribute("Rol", d.rol)
		enviar(player, { tipo = "Mision", rol = d.rol, modo = modo, titulo = mision.titulo, texto = mision.texto,
			objetivos = paraCliente(ronda.objetivos), ladrones = numLadrones, guardias = numGuardias,
			cargas = Config.DETENCIONES, segundos = modo == "Solo" and 0 or Config.TIEMPO_BRIEFING })
	end
end

-- Sitio al azar dentro del museo (cualquier planta), en una sala libre y lejos de los ya elegidos
local function puntoAlAzar(usados)
	usados = usados or {}
	local mejor, mejorDist = nil, -1
	for intento = 1, 60 do
		local p = Mapa.puntos[rng:NextInteger(1, #Mapa.puntos)]
		if not p.asiento and p.sala ~= "Seguridad" and p.sala ~= "Vestibulo" then
			local dist, salaLibre = math.huge, true
			for _, u in ipairs(usados) do
				dist = math.min(dist, (u.pos - p.pos).Magnitude)
				if u.sala == p.sala then
					salaLibre = false
				end
			end
			if salaLibre and dist >= 40 then
				return p
			end
			if dist > mejorDist then
				mejor, mejorDist = p, dist
			end
		end
	end
	return mejor or Mapa.puntos[1]
end

local function comenzar()
	ronda.estado = "Jugando"
	ronda.inicio = os.clock()
	Guardias.activar(ronda.modo == "Solo")
	local entrada = Mapa.marcador("EntradaMuseo").CFrame
	local usados = {} -- cada jugador aparece en una sala distinta, lejos de los demás
	local lista = participantes()
	table.sort(lista, function(a, b) -- primero los ladrones, luego los guardias
		return (datos[a].rol == "Ladron" and 0 or 1) < (datos[b].rol == "Ladron" and 0 or 1)
	end)
	for _, player in ipairs(lista) do
		local d = datos[player]
		local char = player.Character
		local hum = char and char:FindFirstChildOfClass("Humanoid")
		local root = char and char:FindFirstChild("HumanoidRootPart")
		if not hum or not root then
			continue
		end
		d.estado = "Jugando"
		d.accionando, d.accionObjetivo, d.liberando = false, nil, 0
		hum.WalkSpeed = Config.VELOCIDAD_ANDAR
		if d.rol == "Guardia" then
			Personajes.quitarComplementos(char)
			pcall(function()
				hum:ApplyDescription(Personajes.aspectoGuardia())
			end)
			Personajes.vestirGuardia(char)
			if ronda.modo == "Solo" then
				char:PivotTo(Mapa.marcador("SpawnGuardias").CFrame)
			else
				-- El guardia también aparece en un punto al azar del museo
				local p = puntoAlAzar(usados)
				table.insert(usados, p)
				char:PivotTo(CFrame.new(p.pos + Vector3.new(0, 3, 0)) * CFrame.Angles(0, rng:NextNumber(0, math.pi * 2), 0))
			end
		elseif ronda.modo == "Solo" then
			Sospecha.reiniciar(d)
			char:PivotTo(entrada * CFrame.new(rng:NextNumber(-4, 4), 0, 0))
		else
			-- Cada ladrón aparece en un sitio distinto, mirando una obra como un visitante más
			local p = puntoAlAzar(usados)
			table.insert(usados, p)
			char:PivotTo(CFrame.lookAt(p.pos + Vector3.new(0, 3, 0), Vector3.new(p.mirar.X, p.pos.Y + 3, p.mirar.Z)))
		end
		root.Anchored = false
		enviar(player, { tipo = "Inicio", rol = d.rol, modo = ronda.modo, objetivos = paraCliente(ronda.objetivos),
			tiempo = Config.TIEMPO_PARTIDA, salida = Mapa.marcador("Salida").Position,
			celda = Mapa.marcador("SalidaCelda").Position, cargas = d.cargas })
	end
end

-- Final -------------------------------------------------------------------------
local function terminarRonda(ganador, motivo)
	if not ronda or ronda.estado == "Fin" then
		return
	end
	ronda.estado = "Fin"
	local hechos = 0
	for _, o in ipairs(ronda.objetivos) do
		if o.hecho then
			hechos += 1
		end
	end
	for _, player in ipairs(participantes()) do
		local d = datos[player]
		d.estado = "Fin"
		d.accionando = false
		Guardias.soltar(player)
		local char = player.Character
		local root = char and char:FindFirstChild("HumanoidRootPart")
		if root then
			root.Anchored = true
		end
		local gano = (ganador == "Ladrones" and d.rol == "Ladron") or (ganador == "Guardias" and d.rol == "Guardia")
		enviar(player, { tipo = "Fin", modo = ronda.modo, ganador = ganador, gano = gano, motivo = motivo, rol = d.rol,
			tiempo = math.floor(os.clock() - (ronda.inicio or os.clock())), sospechaMax = math.floor(d.sospechaMax or 0),
			hechos = hechos, total = #ronda.objetivos })
	end
	Guardias.activar(false)
	NPCs.panicoHasta = 0
	task.delay(2, function()
		restaurarTodo()
		ronda = nil
	end)
end

Guardias.alCapturar = function(player)
	terminarRonda("Guardias", "¡Te ha pillado un guardia!")
end
Guardias.alAvisar = function(player, texto)
	enviar(player, { tipo = "Aviso", texto = texto })
end

-- Lobby: apuntarse y empezar ------------------------------------------------------
Jugar.OnServerEvent:Connect(function(player)
	local d = datos[player]
	if not d or d.estado ~= "Lobby" then
		return
	end
	if ronda then
		enviar(player, { tipo = "Aviso", texto = "Hay una partida en marcha. Entrarás en la siguiente." })
		return
	end
	d.estado = "Apuntado"
	if #Players:GetPlayers() == 1 then
		empezarRonda() -- solo hay una persona en el servidor: modo práctica sin esperar
	elseif not cuentaHasta then
		cuentaHasta = os.clock() + Config.CUENTA_ATRAS
	end
end)

Empezar.OnServerEvent:Connect(function(player)
	local d = datos[player]
	if not d or d.estado ~= "Briefing" or not ronda then
		return
	end
	d.listo = true
	local todos = true
	for _, p in ipairs(participantes()) do
		if not datos[p].listo then
			todos = false
		end
	end
	if todos then
		ronda.briefingHasta = os.clock()
	end
end)

Volver.OnServerEvent:Connect(function(player)
	local d = datos[player]
	if d and d.estado == "Fin" then
		if ronda then
			ronda.jugadores[player] = nil
		end
		player.Team = nil
		player:LoadCharacter() -- nuevo disfraz y vuelta al lobby
	end
end)

-- Ladrones: E = acción de la misión, abrir la celda, sentarse o levantarse -----------
local function asientoLibreCerca(pos)
	local mejor, dmin = nil, Config.DISTANCIA_ASIENTO
	for _, p in ipairs(Mapa.puntos) do
		if p.asiento and not p.asiento.Occupant then
			local dist = (p.asiento.Position - pos).Magnitude
			if dist < dmin then
				mejor, dmin = p.asiento, dist
			end
		end
	end
	return mejor
end

local function objetivoCercano(pos)
	for _, o in ipairs(ronda.objetivos) do
		if not o.hecho and (o.pos - pos).Magnitude <= Config.DISTANCIA_ACCION then
			return o
		end
	end
	return nil
end

local function hayAtrapados()
	for _, player in ipairs(participantes()) do
		if datos[player].estado == "Atrapado" then
			return true
		end
	end
	return false
end

local function juntoACelda(pos)
	local salida = Mapa.marcador("SalidaCelda").Position
	return (salida - pos).Magnitude <= Config.DISTANCIA_CELDA
end

Accion.OnServerEvent:Connect(function(player, pulsando)
	local d = datos[player]
	if not d or d.estado ~= "Jugando" or not ronda or d.rol ~= "Ladron" then
		return
	end
	if pulsando ~= true then
		d.accionando = false
		return
	end
	local char = player.Character
	local hum = char and char:FindFirstChildOfClass("Humanoid")
	local root = char and char:FindFirstChild("HumanoidRootPart")
	if not hum or not root then
		return
	end
	if hum.Sit then
		Movimiento.levantar(hum, root)
	elseif objetivoCercano(root.Position) or (hayAtrapados() and juntoACelda(root.Position)) then
		d.accionando = true
	else
		local asiento = asientoLibreCerca(root.Position)
		if asiento then
			asiento:Sit(hum)
		end
	end
end)

-- Moverse estando sentado también te levanta (lo pide el cliente)
Levantarse.OnServerEvent:Connect(function(player)
	local char = player.Character
	local hum = char and char:FindFirstChildOfClass("Humanoid")
	local root = char and char:FindFirstChild("HumanoidRootPart")
	if hum and root and hum.Sit then
		Movimiento.levantar(hum, root)
	end
end)

-- Guardias: detener -----------------------------------------------------------------
local function atrapar(ladron, guardia)
	local d = datos[ladron]
	d.estado = "Atrapado"
	d.accionando = false
	local char = ladron.Character
	local hum = char and char:FindFirstChildOfClass("Humanoid")
	local root = char and char:FindFirstChild("HumanoidRootPart")
	if hum and root then
		if hum.Sit then
			Movimiento.levantar(hum, root)
		end
		char:PivotTo(Mapa.marcador("Celda").CFrame * CFrame.new(rng:NextNumber(-5, 5), 0, rng:NextNumber(-2, 2)))
	end
	enviar(ladron, { tipo = "Atrapado" })
	aTodos({ tipo = "Aviso", texto = ("🚨 %s ha detenido a %s"):format(guardia.DisplayName, ladron.DisplayName) }, function(dj)
		return dj.estado == "Jugando" or dj.estado == "Atrapado"
	end)
	local _, libres = contar()
	if libres == 0 then
		terminarRonda("Guardias", "Todos los ladrones están en la celda")
	end
end

Detener.OnServerEvent:Connect(function(player)
	local d = datos[player]
	if not d or d.estado ~= "Jugando" or d.rol ~= "Guardia" or not ronda then
		return
	end
	if os.clock() - (d.ultimaDetencion or 0) < 1.5 then
		return
	end
	if d.cargas <= 0 then
		enviar(player, { tipo = "Aviso", texto = "No te quedan detenciones" })
		return
	end
	local char = player.Character
	local root = char and char:FindFirstChild("HumanoidRootPart")
	if not root then
		return
	end
	-- La persona más cercana que tengas delante
	local mejor, dmin = nil, Config.DISTANCIA_DETENER
	local function probar(otroRoot, cosa)
		local h = otroRoot.Position - root.Position
		local dist = h.Magnitude
		local plano = Vector3.new(h.X, 0, h.Z)
		if dist < dmin and (dist < 2.5 or root.CFrame.LookVector:Dot(plano.Unit) > 0.3) then
			mejor, dmin = cosa, dist
		end
	end
	for _, n in ipairs(NPCs.lista) do
		if n.root.Parent then
			probar(n.root, { npc = n })
		end
	end
	for _, otro in ipairs(participantes()) do
		local dj = datos[otro]
		local r = otro.Character and otro.Character:FindFirstChild("HumanoidRootPart")
		if otro ~= player and dj.rol == "Ladron" and dj.estado == "Jugando" and r then
			probar(r, { ladron = otro })
		end
	end
	if not mejor then
		enviar(player, { tipo = "Aviso", texto = "No hay nadie delante" })
		return
	end
	d.ultimaDetencion = os.clock()
	if mejor.ladron then
		atrapar(mejor.ladron, player)
	else
		d.cargas -= 1
		player:SetAttribute("Cargas", d.cargas)
		NPCs.protestar(mejor.npc)
		NPCs.panico(Config.TIEMPO_PANICO)
		enviar(player, { tipo = "Aviso", texto = ("¡Era un visitante inocente! Te quedan %d detenciones"):format(d.cargas) })
		aTodos({ tipo = "Aviso", texto = "😱 ¡Un guardia ha detenido a un inocente! ¡PÁNICO en el museo!" }, function(dj)
			return (dj.estado == "Jugando" or dj.estado == "Atrapado") and dj ~= d
		end)
	end
end)

-- ¿Ve este guardia (jugador) un sitio? Para descubrir el hueco de lo robado.
local paramsVista = RaycastParams.new()
paramsVista.FilterType = Enum.RaycastFilterType.Exclude
local COS_VISTA = math.cos(math.rad(Config.VISION_ANGULO))

local function guardiaVe(char, pos, alcance)
	local cabeza = char and char:FindFirstChild("Head")
	local root = char and char:FindFirstChild("HumanoidRootPart")
	if not cabeza or not root then
		return false
	end
	local hacia = pos - cabeza.Position
	if hacia.Magnitude > alcance then
		return false
	end
	local plano = Vector3.new(hacia.X, 0, hacia.Z)
	if plano.Magnitude > 3 and root.CFrame.LookVector:Dot(plano.Unit) < COS_VISTA then
		return false
	end
	local excluir = { char }
	for _, x in ipairs(paramsVista.FilterDescendantsInstances) do
		table.insert(excluir, x)
	end
	local p = RaycastParams.new()
	p.FilterType = Enum.RaycastFilterType.Exclude
	p.FilterDescendantsInstances = excluir
	return workspace:Raycast(cabeza.Position, hacia * 0.97, p) == nil
end

-- Bucle principal -----------------------------------------------------------------
local function tickLobby(ahora)
	if not cuentaHasta then
		return
	end
	local apuntados = 0
	for _, d in pairs(datos) do
		if d.estado == "Apuntado" then
			apuntados += 1
		end
	end
	if apuntados == 0 then
		cuentaHasta = nil
		return
	end
	local quedan = math.max(0, math.ceil(cuentaHasta - ahora))
	aTodos({ tipo = "Sala", apuntados = apuntados, quedan = quedan }, function(d)
		return d.estado == "Lobby" or d.estado == "Apuntado"
	end)
	if ahora >= cuentaHasta then
		empezarRonda()
	end
end

local function tickLadron(player, d, char, hum, root, dt, ahora)
	-- Acción (robar / foto / cambiar)
	local accionActual = nil
	local o = d.accionando and objetivoCercano(root.Position) or nil
	if o and hum.MoveDirection.Magnitude < 0.1 then
		accionActual = o.accion
		o.progreso += dt
		enviar(player, { tipo = "Progreso", id = o.id, valor = math.clamp(o.progreso / o.tiempo, 0, 1) })
		if o.progreso >= o.tiempo then
			o.hecho = true
			esconder(o.pieza, o.accion)
			if o.accion ~= "Foto" then -- el hueco (o el cuadro falso) se puede descubrir
				table.insert(ronda.huecos, { pos = o.pos, nombre = o.nombre, accion = o.accion, sala = o.sala })
			end
			local texto = o.accion == "Foto" and "📸 ¡Foto hecha!" or (o.accion == "Cambiar" and "🖼 ¡Cambiazo hecho!"
				or "💎 ¡Lo tienes!")
			local todos = todosHechos()
			aTodos({ tipo = "Objetivo", id = o.id, texto = texto, todos = todos }, function(dj)
				return dj.rol == "Ladron" and (dj.estado == "Jugando" or dj.estado == "Atrapado")
			end)
		end
	elseif d.accionObjetivo and d.accionObjetivo ~= o then
		d.accionObjetivo.progreso = d.accionObjetivo.hecho and d.accionObjetivo.progreso or 0
		enviar(player, { tipo = "Progreso", id = d.accionObjetivo.id, valor = 0 })
	end
	d.accionObjetivo = o

	-- Abrir la celda para liberar a los compañeros
	if d.accionando and not o and hayAtrapados() and juntoACelda(root.Position) and hum.MoveDirection.Magnitude < 0.1 then
		d.liberando += dt
		enviar(player, { tipo = "Progreso", id = "Celda", valor = math.clamp(d.liberando / Config.TIEMPO_LIBERAR, 0, 1) })
		if d.liberando >= Config.TIEMPO_LIBERAR then
			d.liberando = 0
			local salida = Mapa.marcador("SalidaCelda").CFrame
			for _, otro in ipairs(participantes()) do
				local dj = datos[otro]
				if dj.estado == "Atrapado" and otro.Character then
					dj.estado = "Jugando"
					otro.Character:PivotTo(salida * CFrame.new(rng:NextNumber(-3, 3), 0, rng:NextNumber(0, 3)))
					enviar(otro, { tipo = "Liberado" })
				end
			end
			aTodos({ tipo = "Aviso", texto = "🔓 ¡Alguien ha abierto la celda!" }, function(dj)
				return dj.estado == "Jugando"
			end)
		end
	elseif d.liberando > 0 then
		d.liberando = 0
		enviar(player, { tipo = "Progreso", id = "Celda", valor = 0 })
	end

	-- Victoria de los ladrones: todo hecho y uno de ellos sale por la puerta
	if todosHechos() and Mapa.dentro(Mapa.marcador("Salida"), root.Position) then
		terminarRonda("Ladrones", ("%s ha escapado con el botín"):format(player.DisplayName))
		return
	end

	-- Modo práctica: barra de sospecha contra guardias IA
	if ronda.modo == "Solo" then
		Sospecha.evaluar(player, d, char, hum, root, accionActual, dt, ahora, enviar)
		Sospecha.huecos(player, d, ronda.huecos, enviar)
	end
end

-- Los guardias (jugadores) descubren el hueco de lo robado al verlo
local function tickHuecos()
	for _, h in ipairs(ronda.huecos) do
		if not h.notado then
			local alcance = h.accion == "Cambiar" and Config.DISTANCIA_VER_FALSO or Config.DISTANCIA_VER_HUECO
			for _, player in ipairs(participantes()) do
				local d = datos[player]
				if d.rol == "Guardia" and d.estado == "Jugando" and guardiaVe(player.Character, h.pos, alcance) then
					h.notado = true
					local que = h.accion == "Cambiar" and ("¡El cuadro «%s» es FALSO!"):format(h.nombre)
						or ("¡Falta «%s»!"):format(h.nombre)
					aTodos({ tipo = "Hueco", texto = que .. " Los ladrones ya han actuado.", pos = h.pos }, function(dj)
						return dj.rol == "Guardia" and dj.estado == "Jugando"
					end)
					aTodos({ tipo = "Aviso", texto = "⚠ Los guardias han descubierto el robo" }, function(dj)
						return dj.rol == "Ladron" and (dj.estado == "Jugando" or dj.estado == "Atrapado")
					end)
					break
				end
			end
		end
	end
end

local function tick(dt)
	local ahora = os.clock()
	tickLobby(ahora)
	if not ronda then
		return
	end
	if ronda.estado == "Briefing" then
		if ahora >= ronda.briefingHasta then
			comenzar()
		end
		return
	end
	if ronda.estado ~= "Jugando" then
		return
	end

	local restante = Config.TIEMPO_PARTIDA - (ahora - ronda.inicio)
	if restante <= 0 then
		terminarRonda("Guardias", "Se acabó el tiempo")
		return
	end

	for _, player in ipairs(participantes()) do
		local d = datos[player]
		local char = player.Character
		local hum = char and char:FindFirstChildOfClass("Humanoid")
		local root = char and char:FindFirstChild("HumanoidRootPart")
		if hum and root and hum.Health > 0 and d.rol == "Ladron" and d.estado == "Jugando" then
			tickLadron(player, d, char, hum, root, dt, ahora)
			if not ronda or ronda.estado ~= "Jugando" then
				return
			end
		end
	end

	if ronda.modo == "Solo" then
		Guardias.actualizar(datos, ahora)
		for _, player in ipairs(participantes()) do
			local d = datos[player]
			if d.estado == "Jugando" then
				Sospecha.publicar(player, d)
			end
		end
	else
		tickHuecos()
	end

	local ladrones, libres = contar()
	for _, player in ipairs(participantes()) do
		player:SetAttribute("Restante", math.max(0, math.floor(restante)))
		player:SetAttribute("Ladrones", ladrones)
		player:SetAttribute("Libres", libres)
		player:SetAttribute("Cargas", datos[player].cargas or 0)
	end
end

function Partidas.iniciar()
	-- Lo que no tapa la vista: cristales, cordones y barreras invisibles
	local excluir = { NPCs.carpeta, Guardias.carpeta }
	for _, p in ipairs(workspace:WaitForChild("Museo"):GetDescendants()) do
		if p:IsA("BasePart") and (p.Name == "Barrera" or p.Name == "Cristal" or p.Name == "Cordon" or p.Name == "Poste"
			or p.Name == "Claraboya" or p.Name == "Laser" or p.Name == "Reja" or p.Name == "PuertaCelda") then
			table.insert(excluir, p)
		end
	end
	Guardias.excluirDeLaVista(excluir)
	paramsVista.FilterDescendantsInstances = excluir

	Players.PlayerAdded:Connect(alEntrar)
	for _, p in ipairs(Players:GetPlayers()) do
		alEntrar(p)
	end
	Players.PlayerRemoving:Connect(function(player)
		Guardias.soltar(player)
		local estaba = ronda and ronda.jugadores[player]
		datos[player] = nil
		if estaba then
			ronda.jugadores[player] = nil
			if ronda.estado == "Jugando" then
				local ladrones, libres, guardias = contar()
				if ladrones == 0 or libres == 0 then
					terminarRonda("Guardias", "No quedan ladrones")
				elseif ronda.modo == "Equipos" and guardias == 0 then
					terminarRonda("Ladrones", "Los guardias se han ido")
				end
			elseif #participantes() == 0 then
				ronda = nil
			end
		end
	end)
	task.spawn(function()
		while true do
			tick(task.wait(0.2))
		end
	end)
end

return Partidas
