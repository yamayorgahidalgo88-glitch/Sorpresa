-- Sospecha (solo en el modo de un jugador contra guardias IA):
-- ¿qué haces que un NPC no haría? Si un guardia IA te ve, la barra sube.
local Compartido = game:GetService("ReplicatedStorage"):WaitForChild("Compartido")
local Config = require(Compartido:WaitForChild("Config"))
local Mapa = require(script.Parent.Mapa)
local Guardias = require(script.Parent.Guardias)

local S = Config.SOSPECHA
local Sospecha = {}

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


function Sospecha.evaluar(player, d, char, hum, root, accionActual, dt, ahora, enviar)
	-- Comportamiento: ¿qué haces que un NPC no haría?
	local vel3 = root.AssemblyLinearVelocity
	local vel = Vector3.new(vel3.X, 0, vel3.Z).Magnitude
	if hum.Sit then
		d.ultimoSentado = ahora
	end
	local st = hum:GetState()
	local enAire = st == Enum.HumanoidStateType.Jumping or st == Enum.HumanoidStateType.Freefall
		or math.abs(vel3.Y) > 8
	local saltando = enAire and ahora - d.ultimoSentado > 1
	local corriendo = vel > Config.UMBRAL_CORRER
	local enZona = Mapa.zonaEn(root.Position) ~= nil
	local disimula = disimulando(hum, root, vel)
	if disimula then
		d.ultimoInteres = ahora
	end
	-- Plantado: quieto sin mirar nada (los NPCs siempre están mirando algo o sentados)
	if vel > 1 or disimula or accionActual then
		d.quietoDesde = ahora
	end
	local plantado = ahora - d.quietoDesde > Config.TIEMPO_PLANTADO
	-- Zigzag: giros bruscos seguidos
	if vel > 3 then
		local dir = Vector3.new(vel3.X, 0, vel3.Z).Unit
		if d.dirAnterior and dir:Dot(d.dirAnterior) < 0.3 then
			table.insert(d.giros, ahora)
		end
		d.dirAnterior = dir
	end
	while d.giros[1] and ahora - d.giros[1] > 3 do
		table.remove(d.giros, 1)
	end
	local zigzag = #d.giros >= 3
	local sinInteres = ahora - d.ultimoInteres > Config.TIEMPO_SIN_INTERES

	local vistoG, cerca, mirandoG = false, false, false
	for _, g in ipairs(Guardias.lista) do
		local dist = (g.root.Position - root.Position).Magnitude
		if Guardias.ve(g, char, root) then
			vistoG = true
			g.vistos[player] = ahora
			if dist < 6 and vel < 1 and not hum.Sit then -- quedarse quieto pegado al guardia
				cerca = true
			end
		end
		-- Quedarte quieto mirando fijamente a un guardia
		if dist < 16 and vel < 1 and not hum.Sit then
			local h = Vector3.new(g.root.Position.X - root.Position.X, 0, g.root.Position.Z - root.Position.Z)
			if h.Magnitude > 0 and root.CFrame.LookVector:Dot(h.Unit) > 0.85 then
				mirandoG = true
			end
		end
	end
	d.mirandoGuardia = mirandoG and d.mirandoGuardia + dt or 0
	local miraGuardia = d.mirandoGuardia > Config.TIEMPO_MIRAR_GUARDIA
	local observador = Guardias.observando(player)
	local investigado = false
	for _, g in ipairs(Guardias.lista) do
		if g.objetivo == player and g.estado == "Investigar" then
			investigado = true
		end
	end

	-- Lo que te delata, de más grave a menos (el primero es el que se ve en pantalla)
	local malos = {}
	if accionActual and accionActual ~= "Foto" then table.insert(malos, { "Robando: si te ve un guardia, se acabó", 0 }) end
	if accionActual == "Foto" then table.insert(malos, { "Hacer fotos llama la atención", S.foto }) end
	if saltando then table.insert(malos, { "Los NPCs no saltan", S.saltar }) end
	if enZona then table.insert(malos, { "Estás donde no debe estar nadie", S.zonaProhibida }) end
	if corriendo then table.insert(malos, { "Los NPCs no corren", S.correr }) end
	if zigzag then table.insert(malos, { "Andas haciendo eses", S.zigzag }) end
	if miraGuardia then table.insert(malos, { "Miras fijamente al guardia", S.mirarGuardia }) end
	if plantado then table.insert(malos, { "Estás plantado sin mirar nada", S.plantado }) end
	if cerca then table.insert(malos, { "Te has quedado pegado al guardia", S.cercaGuardia }) end
	if sinInteres then table.insert(malos, { "No te paras en ninguna obra", S.sinInteres }) end

	local delta
	if vistoG and accionActual and accionActual ~= "Foto" then
		-- Robar o hacer el cambiazo delante de un guardia: ningún NPC hace eso. Se acabó el disimulo.
		if d.sospecha < S.perseguir then
			enviar(player, { tipo = "Aviso", texto = "¡Te han visto! Ningún NPC haría eso..." })
		end
		d.sospecha = S.perseguir
		delta = 0
	elseif vistoG and #malos > 0 then
		delta = 0
		for _, m in ipairs(malos) do
			delta += m[2]
		end
		if observador or investigado then
			delta *= S.observado
		end
		if Guardias.alerta then
			delta *= S.alerta
		end
	elseif disimula then
		delta = S.disimulando
	elseif investigado then
		delta = -1.5 -- andar normal no basta: tienes que hacer de NPC (mirar obras, sentarte)
	elseif vistoG then
		delta = S.normalVisto
	else
		delta = S.noVisto
	end
	d.sospecha = math.clamp(d.sospecha + delta * dt, 0, 100)
	d.vistoG, d.observado = vistoG, observador ~= nil
	d.motivo = malos[1] and malos[1][1] or ""
end

-- ¿Algún guardia IA nota que falta una pieza? (o, de cerca, que el cuadro es falso)
function Sospecha.huecos(player, d, huecos, enviar)
	for _, h in ipairs(huecos) do
		if not h.notado then
			local alcance = h.accion == "Cambiar" and Config.DISTANCIA_VER_FALSO or Config.DISTANCIA_VER_HUECO
			for _, g in ipairs(Guardias.lista) do
				if g.modelo.Parent and Guardias.veLugar(g, h.pos, alcance) then
					h.notado = true
					Guardias.alerta = true
					for _, otro in ipairs(Guardias.lista) do
						otro.hum.WalkSpeed += otro.estado ~= "Persecucion" and 1 or 0
					end
					d.sospecha = math.min(100, d.sospecha + 15)
					enviar(player, { tipo = "Aviso", texto = (h.accion == "Cambiar" and "¡Han descubierto el cuadro falso!"
						or "¡Han notado que falta: " .. h.nombre .. "!") .. " Los guardias están en ALERTA" })
					break
				end
			end
		end
	end
end

-- Pasa el estado a la pantalla del jugador
function Sospecha.publicar(player, d)
	local estado = d.observado and "Observado" or (d.vistoG and "Visto" or "Oculto")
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
	player:SetAttribute("Motivo", d.motivo or "")
end

-- Valores iniciales al empezar una partida en solitario
function Sospecha.reiniciar(d)
	local ahora = os.clock()
	d.sospecha, d.sospechaMax = 0, 0
	d.quietoDesde, d.ultimoInteres, d.mirandoGuardia = ahora, ahora, 0
	d.giros, d.dirAnterior, d.radioHasta = {}, nil, 0
	d.ultimoSentado = 0
	Guardias.alerta = false
end

return Sospecha
