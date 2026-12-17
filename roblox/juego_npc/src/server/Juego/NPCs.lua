-- NPCs: visitantes tranquilos. Van solos, en pareja o en familia; miran cuadros, leen placas y se sientan.
-- Nunca corren ni saltan: eso es justo lo que delata al jugador.
local Compartido = game:GetService("ReplicatedStorage"):WaitForChild("Compartido")
local Config = require(Compartido:WaitForChild("Config"))
local Mapa = require(script.Parent.Mapa)
local Personajes = require(script.Parent.Personajes)
local Movimiento = require(script.Parent.Movimiento)

local NPCs = {}
NPCs.lista = {} -- { modelo, hum, root } (los guardias también los observan)
local rng = Random.new()

NPCs.carpeta = Instance.new("Folder")
NPCs.carpeta.Name = "NPCs"
NPCs.carpeta.Parent = workspace

-- Pánico: cuando un guardia detiene a un visitante inocente, todos corren un rato
NPCs.panicoHasta = 0
local function enPanico()
	return os.clock() < NPCs.panicoHasta
end
NPCs.enPanico = enPanico

-- Espera 'segundos' salvo que empiece el pánico
local function esperar(segundos)
	local t0 = os.clock()
	while os.clock() - t0 < segundos and not enPanico() do
		task.wait(0.2)
	end
end

-- Cuánto se quedan en cada tipo de sitio (segundos)
local DURACION = {
	Asiento = { 12, 30 },
	Cuadro = { 5, 12 },
	Placa = { 3, 6 },
	Barra = { 6, 12 },
	Mapa = { 4, 8 },
	Dinosaurio = { 6, 14 },
	Vitrina = { 5, 10 },
}

local function puntoLibre(soloSentarse)
	for _ = 1, 15 do
		local p = Mapa.puntos[rng:NextInteger(1, #Mapa.puntos)]
		if not p.ocupado and (not soloSentarse or p.asiento) then
			return p
		end
	end
	return nil
end

-- Un asiento libre cerca de 'pos' (para que la familia se siente junta)
local function asientoCerca(pos, radio)
	local mejor, dmin = nil, radio
	for _, p in ipairs(Mapa.puntos) do
		if p.asiento and not p.ocupado and not p.asiento.Occupant then
			local d = (p.pos - pos).Magnitude
			if d < dmin then
				mejor, dmin = p, d
			end
		end
	end
	return mejor
end

local function crearVisitante(nombre, pos, esNino)
	local modelo, hum, root = Personajes.crear(Personajes.aspectoAleatorio(), nombre, pos, NPCs.carpeta)
	Personajes.vestir(modelo)
	if esNino then
		Personajes.encoger(modelo, 0.72)
	end
	Movimiento.sinSalto(hum, true)
	local n = { modelo = modelo, hum = hum, root = root, gestos = Personajes.animar(hum) }
	table.insert(NPCs.lista, n)
	return n
end

local function sentarse(n, p)
	if p.asiento and not p.asiento.Occupant then
		p.asiento:Sit(n.hum)
		return true
	end
	return false
end

local function levantarse(n)
	if n.hum.Sit then
		Movimiento.levantar(n.hum, n.root)
		task.wait(0.4)
	end
end

-- Hueco al lado del punto para cada acompañante (uno a cada lado, luego un paso atrás)
local function hueco(p, i)
	local frente = Vector3.new(p.mirar.X - p.pos.X, 0, p.mirar.Z - p.pos.Z)
	frente = frente.Magnitude > 0.1 and frente.Unit or Vector3.new(0, 0, -1)
	local lado = Vector3.new(-frente.Z, 0, frente.X)
	local signo = (i % 2 == 0) and 1 or -1
	local fila = math.floor((i - 1) / 2)
	return p.pos + lado * signo * (2.6 + fila * 0.8) - frente * fila * 2
end

-- El que guía al grupo decide adónde ir
local function vidaGuia(grupo)
	local n = grupo.miembros[1]
	local camino = Movimiento.camino(false)
	while n.modelo.Parent do
		while enPanico() do
			task.wait(0.5)
		end
		levantarse(n)
		grupo.parado = false
		grupo.punto = nil
		-- Elige un sitio: casi siempre una obra, a veces un asiento, a veces pasear sin más
		local r = rng:NextNumber()
		local p = (r < 0.2 and puntoLibre(true)) or (r < 0.9 and puntoLibre(false)) or nil
		if p then
			p.ocupado = n.modelo
			if Movimiento.caminarA(n.hum, n.root, camino, p.pos, enPanico) then
				Movimiento.mirarHacia(n.root, p.mirar)
				grupo.punto = p
				grupo.parado = true
				if p.asiento then
					sentarse(n, p)
				elseif rng:NextNumber() < 0.15 then
					n.gestos.senalar:Play()
				end
				local d = DURACION[p.tipo] or { 4, 9 }
				local espera = rng:NextNumber(d[1], d[2])
				if #grupo.miembros > 1 then
					espera += 2 -- da tiempo a que lleguen los demás
				end
				esperar(espera)
			end
			levantarse(n)
			p.ocupado = nil
		else
			Movimiento.caminarA(n.hum, n.root, camino, Mapa.puntoAleatorio(), enPanico)
			grupo.parado = true
			esperar(rng:NextNumber(1, 3))
		end
		grupo.parado = false
		task.wait(rng:NextNumber(0.5, 2))
	end
end

-- Los acompañantes siguen al guía y se paran a su lado
local function vidaAcompanante(grupo, i)
	local n = grupo.miembros[i]
	local guia = grupo.miembros[1]
	local camino = Movimiento.camino(false)
	local base = n.hum.WalkSpeed
	local miAsiento = nil
	while n.modelo.Parent and guia.modelo.Parent do
		while enPanico() do
			n.enSitio = false
			if miAsiento then
				miAsiento.ocupado = nil
				miAsiento = nil
			end
			task.wait(0.5)
		end
		local p = grupo.punto
		if grupo.parado and p then
			if not n.enSitio then
				n.enSitio = true
				local sitio = nil
				if p.asiento then
					miAsiento = asientoCerca(p.pos, 9)
					if miAsiento then
						miAsiento.ocupado = n.modelo
						sitio = miAsiento.pos
					end
				end
				sitio = sitio or hueco(p, i - 1)
				n.hum.WalkSpeed = base
				Movimiento.caminarA(n.hum, n.root, camino, sitio, function()
					return not grupo.parado
				end)
				if grupo.parado then
					if miAsiento then
						Movimiento.mirarHacia(n.root, miAsiento.mirar)
						sentarse(n, miAsiento)
					else
						Movimiento.mirarHacia(n.root, p.mirar)
					end
				end
			end
			task.wait(0.3)
		else
			if n.enSitio then
				n.enSitio = false
				levantarse(n)
				if miAsiento then
					miAsiento.ocupado = nil
					miAsiento = nil
				end
			end
			-- Ir junto al guía (al lado o justo detrás)
			local destino = (guia.root.CFrame * CFrame.new((i % 2 == 0) and 2.5 or -2.5, 0, 1.5 * math.floor(i / 2))).Position
			local dist = (destino - n.root.Position).Magnitude
			if dist > 16 then
				n.hum.WalkSpeed = base + 1
				Movimiento.caminarA(n.hum, n.root, camino, destino, function()
					return grupo.parado or (destino - n.root.Position).Magnitude < 6
				end)
			elseif dist > 1.5 then
				n.hum.WalkSpeed = dist > 5 and base + 0.7 or base
				n.hum:MoveTo(destino)
				task.wait(0.25)
			else
				n.hum:MoveTo(n.root.Position)
				task.wait(0.25)
			end
		end
	end
end

local grupos = {}

local function crearGrupo(numero, tamano, conNinos)
	local inicio = Mapa.puntos[rng:NextInteger(1, #Mapa.puntos)].pos
	-- Cada grupo a su ritmo: hay quien pasea despacio y quien va algo más ligero
	local velocidad = rng:NextNumber(4.5, 7)
	local grupo = { miembros = {}, parado = false, punto = nil }
	for i = 1, tamano do
		local nino = conNinos and i > 2
		local pos = inicio + Vector3.new(rng:NextNumber(-3, 3), 0, rng:NextNumber(-3, 3))
		local n = crearVisitante(("Visitante%d_%d"):format(numero, i), pos, nino)
		n.hum.WalkSpeed = velocidad
		table.insert(grupo.miembros, n)
	end
	table.insert(grupos, grupo)
	task.spawn(vidaGuia, grupo)
	for i = 2, tamano do
		task.spawn(vidaAcompanante, grupo, i)
	end
end

-- Todos los visitantes se levantan y corren de un lado a otro durante 'segundos'
function NPCs.panico(segundos)
	local ya = enPanico()
	NPCs.panicoHasta = os.clock() + segundos
	if ya then
		return
	end
	for _, n in ipairs(NPCs.lista) do
		task.spawn(function()
			local base = n.hum.WalkSpeed
			if n.hum.Sit then
				Movimiento.levantar(n.hum, n.root)
			end
			n.hum.WalkSpeed = rng:NextNumber(13, 16)
			while enPanico() and n.modelo.Parent do
				local destino = n.root.Position + Vector3.new(rng:NextNumber(-25, 25), 0, rng:NextNumber(-25, 25))
				n.hum:MoveTo(destino)
				task.wait(rng:NextNumber(1.5, 3))
			end
			n.hum.WalkSpeed = base
			n.hum:MoveTo(n.root.Position)
		end)
	end
end

-- Un visitante detenido por error protesta
function NPCs.protestar(n)
	local cabeza = n.modelo:FindFirstChild("Head")
	if not cabeza then
		return
	end
	local bb = Instance.new("BillboardGui")
	bb.Size = UDim2.fromOffset(220, 50)
	bb.StudsOffset = Vector3.new(0, 3, 0)
	bb.AlwaysOnTop = true
	bb.Parent = cabeza
	local t = Instance.new("TextLabel")
	t.Size = UDim2.fromScale(1, 1)
	t.BackgroundColor3 = Color3.new(1, 1, 1)
	t.TextColor3 = Color3.new(0, 0, 0)
	t.Font = Enum.Font.GothamBold
	t.TextScaled = true
	t.Text = ({ "¡Yo no he hecho nada!", "¡Suélteme! ¡Soy inocente!", "¿Pero qué hace?", "¡Socorro!" })[rng:NextInteger(1, 4)]
	t.Parent = bb
	local c = Instance.new("UICorner")
	c.Parent = t
	task.delay(3, function()
		bb:Destroy()
	end)
end

local function contarVisitantes()
	local n = 0
	for _, g in ipairs(grupos) do
		n += #g.miembros
	end
	return n
end
NPCs.contar = contarVisitantes

-- Deja el museo con 'objetivo' visitantes: crea grupos nuevos o retira los que sobran
local ajustando, objetivoActual, numeroGrupo = false, 0, 0
function NPCs.ajustar(objetivo)
	objetivoActual = objetivo
	if ajustando then
		return
	end
	ajustando = true
	task.spawn(function()
		while contarVisitantes() < objetivoActual do
			numeroGrupo += 1
			local r = rng:NextNumber()
			local tamano, ninos = 1, false
			if r < 0.35 then
				tamano = 2 -- pareja / amigos
			elseif r < 0.55 then
				tamano, ninos = rng:NextInteger(3, 4), true -- familia
			end
			tamano = math.min(tamano, objetivoActual - contarVisitantes())
			crearGrupo(numeroGrupo, tamano, ninos)
			task.wait(0.25) -- que no aparezcan todos a la vez
		end
		while #grupos > 0 and contarVisitantes() - #grupos[#grupos].miembros >= objetivoActual do
			local g = table.remove(grupos)
			for _, n in ipairs(g.miembros) do
				local idx = table.find(NPCs.lista, n)
				if idx then
					table.remove(NPCs.lista, idx)
				end
				n.modelo:Destroy()
			end
			if g.punto then
				g.punto.ocupado = nil
			end
		end
		ajustando = false
	end)
end

function NPCs.iniciar()
	NPCs.ajustar(Config.NUM_NPCS)
end

return NPCs
