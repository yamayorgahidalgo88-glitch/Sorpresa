-- Museo (Script) -> va en ServerScriptService
-- Prototipo fase 1: construye el museo, crea NPCs y guardias, y lleva el medidor de sospecha.

local Players = game:GetService("Players")
local PathfindingService = game:GetService("PathfindingService")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local Lighting = game:GetService("Lighting")

local Config = require(ReplicatedStorage:WaitForChild("Config"))
local S = Config.SOSPECHA
local rng = Random.new()

local aviso = Instance.new("RemoteEvent")
aviso.Name = "Aviso"
aviso.Parent = ReplicatedStorage

-- Animaciones R15 por defecto de Roblox (para NPCs y guardias)
local ANIM = {
	quieto = "rbxassetid://507766666",
	andar = "rbxassetid://507777826",
	correr = "rbxassetid://507767714",
	sentado = "rbxassetid://2506281703",
	senalar = "rbxassetid://507770453",
}

Lighting.ClockTime = 14

---------------------------------------------------------------------------
-- 1. CONSTRUCCIÓN DEL MUSEO
---------------------------------------------------------------------------
local ORIGEN = Vector3.new(0, 0, -200) -- lejos del SpawnLocation por defecto
local SUELO = ORIGEN.Y + 1 -- altura del suelo del museo

local function P(x, y, z)
	return ORIGEN + Vector3.new(x, y, z)
end

local museo = Instance.new("Model")
museo.Name = "Museo"
museo.Parent = workspace

local function crear(clase, props)
	local p = Instance.new(clase)
	p.Anchored = true
	p.TopSurface = Enum.SurfaceType.Smooth
	p.BottomSurface = Enum.SurfaceType.Smooth
	for k, v in pairs(props) do
		if k ~= "Parent" then
			p[k] = v
		end
	end
	p.Parent = props.Parent or museo
	return p
end

local function cartel(texto, posicion, mirarHacia, tamano, color)
	local p = crear("Part", {
		Name = "Cartel",
		Size = tamano,
		CFrame = CFrame.lookAt(posicion, posicion + mirarHacia),
		Color = color or Color3.fromRGB(30, 30, 30),
		Material = Enum.Material.SmoothPlastic,
	})
	local gui = Instance.new("SurfaceGui")
	gui.Face = Enum.NormalId.Front
	gui.SizingMode = Enum.SurfaceGuiSizingMode.PixelsPerStud
	gui.PixelsPerStud = 50
	gui.Parent = p
	local t = Instance.new("TextLabel")
	t.Size = UDim2.fromScale(1, 1)
	t.BackgroundTransparency = 1
	t.TextScaled = true
	t.Font = Enum.Font.GothamBold
	t.TextColor3 = Color3.new(1, 1, 1)
	t.Text = texto
	t.Parent = gui
	return p
end

-- Suelo y paredes ---------------------------------------------------------
crear("Part", {
	Name = "Suelo",
	Size = Vector3.new(124, 1, 84),
	Position = P(0, 0.5, 0),
	Color = Color3.fromRGB(150, 110, 75),
	Material = Enum.Material.WoodPlanks,
})

local ALTO = 18
local function pared(cx, cz, sx, sz, alto, y0)
	alto = alto or ALTO
	y0 = y0 or 0
	crear("Part", {
		Name = "Pared",
		Size = Vector3.new(sx, alto, sz),
		Position = P(cx, 1 + y0 + alto / 2, cz),
		Color = Color3.fromRGB(235, 230, 220),
		Material = Enum.Material.SmoothPlastic,
	})
end

pared(0, -41, 124, 2) -- norte
pared(-61, 0, 2, 84) -- oeste
pared(61, 0, 2, 84) -- este
pared(-34, 41, 56, 2) -- sur (izquierda de la entrada)
pared(34, 41, 56, 2) -- sur (derecha)
pared(0, 41, 12, 2, 8, 10) -- encima de la entrada
for _, x in ipairs({ -20, 20 }) do -- paredes interiores con puerta (z 10..20)
	pared(x, -15, 2, 50)
	pared(x, 30, 2, 20)
	pared(x, 15, 2, 10, 8, 10)
end
cartel("MUSEO", P(0, 15, 42.3), Vector3.new(0, 0, 1), Vector3.new(12, 3, 0.3), Color3.fromRGB(120, 20, 30))

-- Puntos de interés: sitios donde un NPC "normal" se para a hacer algo ---
local puntos = {}
local function nuevoPunto(tipo, pos, mirar, extra)
	local poi = { tipo = tipo, pos = Vector3.new(pos.X, SUELO, pos.Z), mirar = mirar, ocupado = nil }
	if extra then
		for k, v in pairs(extra) do
			poi[k] = v
		end
	end
	table.insert(puntos, poi)
	return poi
end

-- Cuadros ------------------------------------------------------------------
local COLORES_ARTE = {
	Color3.fromRGB(200, 60, 50), Color3.fromRGB(240, 190, 60), Color3.fromRGB(50, 90, 170),
	Color3.fromRGB(60, 150, 90), Color3.fromRGB(130, 70, 160), Color3.fromRGB(30, 30, 40),
	Color3.fromRGB(240, 240, 230), Color3.fromRGB(230, 120, 40),
}
local function colorArte()
	return COLORES_ARTE[rng:NextInteger(1, #COLORES_ARTE)]
end

local function cuadro(x, z, normal)
	local centro = P(x, 7, z) + normal * 0.3
	local cf = CFrame.lookAt(centro, centro + normal)
	crear("Part", { Name = "Marco", Size = Vector3.new(9, 7, 0.3), CFrame = cf,
		Color = Color3.fromRGB(180, 140, 60), Material = Enum.Material.Wood })
	crear("Part", { Name = "Lienzo", Size = Vector3.new(8, 6, 0.3), CFrame = cf * CFrame.new(0, 0, -0.1),
		Color = colorArte() })
	crear("Part", { Name = "Figura", Size = Vector3.new(rng:NextInteger(2, 5), rng:NextInteger(2, 4), 0.3),
		CFrame = cf * CFrame.new(rng:NextNumber(-1.5, 1.5), rng:NextNumber(-1, 1), -0.2), Color = colorArte() })
	nuevoPunto("Cuadro", centro + normal * 6, centro)
end

local N, S_, E, O = Vector3.new(0, 0, 1), Vector3.new(0, 0, -1), Vector3.new(1, 0, 0), Vector3.new(-1, 0, 0)
for _, x in ipairs({ -48, -32, -10, 10, 32, 48 }) do
	cuadro(x, -40, N) -- pared norte
end
cuadro(-60, -18, E); cuadro(-60, 2, E) -- pared oeste
cuadro(60, -18, O); cuadro(60, 2, O) -- pared este
cuadro(-21, -25, O); cuadro(-19, -28, E) -- pared interior oeste (las dos caras)
cuadro(19, -28, O); cuadro(21, -25, E) -- pared interior este (las dos caras)

-- Bancos (miran al norte) ------------------------------------------------------
local function banco(x, z)
	for _, dx in ipairs({ -1.6, 1.6 }) do
		local pos = P(x + dx, 1, z)
		local asiento = crear("Seat", { Name = "Banco", Size = Vector3.new(3, 1, 2),
			CFrame = CFrame.lookAt(pos, pos + S_), Color = Color3.fromRGB(90, 60, 40), Material = Enum.Material.Wood })
		nuevoPunto("Banco", pos + S_ * 2.5, pos + S_ * 10, { asiento = asiento })
	end
	crear("Part", { Name = "Respaldo", Size = Vector3.new(6.4, 2, 0.4), Position = P(x, 2.5, z + 1.1),
		Color = Color3.fromRGB(90, 60, 40), Material = Enum.Material.Wood })
end
banco(-40, 0)
banco(40, 0)
banco(-8, 30)
banco(8, 30)

-- Vallas y zonas prohibidas ----------------------------------------------------
local zonas = {}
local function valla(x1, z1, x2, z2)
	local a, b = P(x1, 2.5, z1), P(x2, 2.5, z2)
	crear("Part", { Name = "Valla", Size = Vector3.new(0.4, 3, (b - a).Magnitude),
		CFrame = CFrame.lookAt((a + b) / 2, b), Color = Color3.fromRGB(140, 20, 30), Material = Enum.Material.Fabric })
	for _, q in ipairs({ a, b }) do
		crear("Part", { Name = "Poste", Size = Vector3.new(0.8, 3.6, 0.8), Position = q + Vector3.new(0, 0.3, 0),
			Color = Color3.fromRGB(212, 175, 55), Material = Enum.Material.Metal })
	end
end
local function zona(cx, cz, sx, sz)
	local z = crear("Part", { Name = "ZonaProhibida", Size = Vector3.new(sx, 8, sz), Position = P(cx, 5, cz),
		Color = Color3.fromRGB(255, 0, 0), Transparency = 0.9, CanCollide = false, CanQuery = false, CanTouch = false })
	table.insert(zonas, z)
end

-- Estatua central con valla
crear("Part", { Name = "Pedestal", Size = Vector3.new(4, 4, 4), Position = P(0, 3, -15),
	Color = Color3.fromRGB(240, 240, 240), Material = Enum.Material.Marble })
crear("Part", { Name = "Estatua", Size = Vector3.new(2, 3.5, 1.5), Position = P(0, 6.75, -15),
	Color = Color3.fromRGB(212, 175, 55), Material = Enum.Material.Metal })
crear("Part", { Name = "Estatua", Shape = Enum.PartType.Ball, Size = Vector3.new(2, 2, 2), Position = P(0, 9.5, -15),
	Color = Color3.fromRGB(212, 175, 55), Material = Enum.Material.Metal })
valla(-7, -22, 7, -22); valla(7, -22, 7, -8); valla(7, -8, -7, -8); valla(-7, -8, -7, -22)
zona(0, -15, 14, 14)
cartel("NO PASAR", P(0, 4.6, -7.6), N, Vector3.new(5, 1.2, 0.2), Color3.fromRGB(160, 20, 20))
for _, d in ipairs({ N, S_, E, O }) do
	nuevoPunto("Estatua", P(0, 0, -15) + d * 11, P(0, 6, -15))
end

-- Zona "Solo personal" en la esquina sureste
valla(46, 26, 60, 26); valla(46, 26, 46, 40)
zona(53, 33, 14, 14)
cartel("SOLO PERSONAL", P(53, 4.6, 25.6), S_, Vector3.new(6, 1.2, 0.2), Color3.fromRGB(160, 20, 20))
crear("Part", { Name = "PuertaPersonal", Size = Vector3.new(5, 9, 0.3), Position = P(53, 5.5, 39.8),
	Color = Color3.fromRGB(70, 50, 35), Material = Enum.Material.Wood })

-- Mapa del museo en la entrada
cartel("MAPA\nOeste · Central · Este", P(10, 4, 32), N, Vector3.new(4, 3, 0.3), Color3.fromRGB(30, 60, 120))
nuevoPunto("Mapa", P(10, 0, 35), P(10, 4, 32))

-- Calle de expulsión (cerrada para que no puedas volver a entrar andando) -
crear("Part", { Name = "Calle", Size = Vector3.new(30, 1, 20), Position = P(0, 0.5, 95),
	Color = Color3.fromRGB(90, 90, 95), Material = Enum.Material.Concrete })
for _, m in ipairs({ { 0, 85, 30, 1 }, { 0, 105, 30, 1 }, { -15, 95, 1, 20 }, { 15, 95, 1, 20 } }) do
	crear("Part", { Name = "MuroInvisible", Size = Vector3.new(m[3], 14, m[4]), Position = P(m[1], 8, m[2]), Transparency = 1 })
end
cartel("TE HAN ECHADO DEL MUSEO\nVuelves en unos segundos...", P(0, 5, 86), N, Vector3.new(12, 4, 0.3))

local SALIDA = CFrame.new(P(0, 4, 97))
local function puntoEntrada()
	return CFrame.lookAt(P(rng:NextNumber(-5, 5), 4, 34), P(0, 4, 0))
end

-- Ruta de patrulla de los guardias
local RUTA = {
	P(0, 1, 32), P(-40, 1, 25), P(-45, 1, -30), P(-5, 1, -32),
	P(40, 1, -30), P(40, 1, 15), P(30, 1, 30),
}

local function dentroDeZona(pos)
	for _, z in ipairs(zonas) do
		local p = z.CFrame:PointToObjectSpace(pos)
		if math.abs(p.X) <= z.Size.X / 2 and math.abs(p.Y) <= z.Size.Y / 2 and math.abs(p.Z) <= z.Size.Z / 2 then
			return true
		end
	end
	return false
end

local SALAS = { { -55, -25 }, { -15, 15 }, { 25, 55 } }
local function puntoAleatorio()
	for _ = 1, 20 do
		local sala = SALAS[rng:NextInteger(1, #SALAS)]
		local pos = P(rng:NextNumber(sala[1], sala[2]), 1, rng:NextNumber(-34, 34))
		if not dentroDeZona(pos + Vector3.new(0, 2, 0)) then
			return pos
		end
	end
	return P(0, 1, 30)
end

---------------------------------------------------------------------------
-- 2. AYUDAS: apariencia, animaciones y movimiento
---------------------------------------------------------------------------
local PIELES = {
	Color3.fromRGB(255, 224, 189), Color3.fromRGB(241, 194, 125), Color3.fromRGB(224, 172, 105),
	Color3.fromRGB(198, 134, 66), Color3.fromRGB(141, 85, 36), Color3.fromRGB(90, 56, 37),
}
local CAMISETAS = {
	Color3.fromRGB(200, 50, 50), Color3.fromRGB(50, 100, 200), Color3.fromRGB(60, 160, 80),
	Color3.fromRGB(240, 200, 60), Color3.fromRGB(240, 240, 240), Color3.fromRGB(40, 40, 40),
	Color3.fromRGB(150, 80, 170), Color3.fromRGB(240, 140, 60), Color3.fromRGB(120, 200, 220),
	Color3.fromRGB(230, 130, 170), Color3.fromRGB(110, 80, 50), Color3.fromRGB(130, 130, 130),
}
local PANTALONES = {
	Color3.fromRGB(40, 50, 90), Color3.fromRGB(30, 30, 30), Color3.fromRGB(110, 90, 60),
	Color3.fromRGB(90, 90, 90), Color3.fromRGB(60, 80, 50), Color3.fromRGB(150, 130, 100),
	Color3.fromRGB(70, 100, 160), Color3.fromRGB(100, 40, 40),
}
local function elegir(lista)
	return lista[rng:NextInteger(1, #lista)]
end

-- Misma "ropa" aleatoria para NPCs y jugadores: así no se distinguen.
local function aparienciaAleatoria()
	local d = Instance.new("HumanoidDescription")
	local piel, camiseta, pantalon = elegir(PIELES), elegir(CAMISETAS), elegir(PANTALONES)
	local brazos = rng:NextNumber() < 0.5 and camiseta or piel
	d.HeadColor = piel
	d.TorsoColor = camiseta
	d.LeftArmColor, d.RightArmColor = brazos, brazos
	d.LeftLegColor, d.RightLegColor = pantalon, pantalon
	return d
end

local function animar(hum)
	local animator = hum:FindFirstChildOfClass("Animator") or Instance.new("Animator", hum)
	local function cargar(id, prioridad)
		local a = Instance.new("Animation")
		a.AnimationId = id
		local pista = animator:LoadAnimation(a)
		pista.Priority = prioridad
		return pista
	end
	local quieto = cargar(ANIM.quieto, Enum.AnimationPriority.Core)
	local andar = cargar(ANIM.andar, Enum.AnimationPriority.Movement)
	local correr = cargar(ANIM.correr, Enum.AnimationPriority.Movement)
	local sentado = cargar(ANIM.sentado, Enum.AnimationPriority.Action)
	local senalar = cargar(ANIM.senalar, Enum.AnimationPriority.Action)
	quieto.Looped, andar.Looped, correr.Looped, sentado.Looped = true, true, true, true
	senalar.Looped = false
	quieto:Play()
	hum.Running:Connect(function(v)
		if v > Config.UMBRAL_CORRER then
			if not correr.IsPlaying then andar:Stop(0.2); correr:Play(0.2) end
		elseif v > 0.5 then
			if not andar.IsPlaying then correr:Stop(0.2); andar:Play(0.2) end
		else
			andar:Stop(0.2); correr:Stop(0.2)
		end
	end)
	hum.Seated:Connect(function(activo)
		if activo then sentado:Play(0.2) else sentado:Stop(0.2) end
	end)
	return { senalar = senalar }
end

local function crearPersonaje(desc, nombre, posicion, carpeta)
	local modelo = Players:CreateHumanoidModelFromDescription(desc, Enum.HumanoidRigType.R15)
	modelo.Name = nombre
	local animate = modelo:FindFirstChild("Animate")
	if animate then animate:Destroy() end -- animamos nosotros desde el servidor
	local hum = modelo:FindFirstChildOfClass("Humanoid")
	hum.DisplayDistanceType = Enum.HumanoidDisplayDistanceType.None
	hum.WalkSpeed = Config.VELOCIDAD_ANDAR
	modelo:PivotTo(CFrame.new(posicion + Vector3.new(0, 3, 0)))
	modelo.Parent = carpeta
	local root = modelo:WaitForChild("HumanoidRootPart")
	root:SetNetworkOwner(nil)
	return modelo, hum, root
end

local function mirarHacia(root, punto)
	root.CFrame = CFrame.lookAt(root.Position, Vector3.new(punto.X, root.Position.Y, punto.Z))
end

-- Espera a que el humanoide llegue (o se corte). Devuelve true si llegó.
local function esperarMoveTo(hum, limite, debeParar)
	local terminado, llegado = false, false
	local con = hum.MoveToFinished:Connect(function(ok)
		terminado, llegado = true, ok
	end)
	local t0 = os.clock()
	while not terminado and os.clock() - t0 < limite do
		if debeParar and debeParar() then break end
		task.wait(0.1)
	end
	con:Disconnect()
	return llegado
end

-- Camina hasta 'destino' esquivando paredes y vallas.
local function caminarA(hum, root, camino, destino, debeParar)
	local ok = pcall(function()
		camino:ComputeAsync(root.Position, destino)
	end)
	if not ok or camino.Status ~= Enum.PathStatus.Success then
		hum:MoveTo(destino)
		return esperarMoveTo(hum, 4, debeParar)
	end
	for i, wp in ipairs(camino:GetWaypoints()) do
		if i > 1 then
			if debeParar and debeParar() then return false end
			if wp.Action == Enum.PathWaypointAction.Jump then hum.Jump = true end
			hum:MoveTo(wp.Position)
			if not esperarMoveTo(hum, 3, debeParar) then return false end
		end
	end
	return true
end

local carpetaNPCs = Instance.new("Folder")
carpetaNPCs.Name = "NPCs"
carpetaNPCs.Parent = workspace
local carpetaGuardias = Instance.new("Folder")
carpetaGuardias.Name = "Guardias"
carpetaGuardias.Parent = workspace

---------------------------------------------------------------------------
-- 3. NPCs: van de un punto de interés a otro
---------------------------------------------------------------------------
local function puntoLibre()
	local libres = {}
	for _, poi in ipairs(puntos) do
		if not poi.ocupado then table.insert(libres, poi) end
	end
	if #libres == 0 then return nil end
	return libres[rng:NextInteger(1, #libres)]
end

local function vidaNPC(modelo, hum, root, gestos)
	local camino = PathfindingService:CreatePath({ AgentRadius = 2, AgentHeight = 5, AgentCanJump = false })
	while modelo.Parent do
		if hum.Sit then hum.Sit = false; task.wait(0.3) end
		local poi = rng:NextNumber() < 0.85 and puntoLibre() or nil
		if poi then
			poi.ocupado = modelo
			if caminarA(hum, root, camino, poi.pos) then
				mirarHacia(root, poi.mirar)
				if poi.tipo == "Banco" then
					poi.asiento:Sit(hum)
				elseif rng:NextNumber() < 0.35 then
					gestos.senalar:Play()
				end
				task.wait(poi.tipo == "Banco" and rng:NextNumber(8, 20) or rng:NextNumber(4, 10))
			end
			if hum.Sit then hum.Sit = false; task.wait(0.3) end
			poi.ocupado = nil
		else
			caminarA(hum, root, camino, puntoAleatorio()) -- pasear
			task.wait(rng:NextNumber(1, 4))
		end
		task.wait(rng:NextNumber(0.2, 1.5))
	end
end

for i = 1, Config.NUM_NPCS do
	task.spawn(function()
		local modelo, hum, root = crearPersonaje(aparienciaAleatoria(), "NPC" .. i, puntoAleatorio(), carpetaNPCs)
		local gestos = animar(hum)
		task.wait(rng:NextNumber(0, 3))
		vidaNPC(modelo, hum, root, gestos)
	end)
end

---------------------------------------------------------------------------
-- 4. GUARDIAS: Patrulla -> Investigar (?) -> Persecución (!) -> Captura
---------------------------------------------------------------------------
local guardias = {}

local function ponerEstado(g, estado, objetivo)
	g.estado, g.objetivo = estado, objetivo
	g.hum.WalkSpeed = estado == "Persecucion" and Config.VELOCIDAD_GUARDIA_PERSECUCION
		or Config.VELOCIDAD_GUARDIA_PATRULLA
	if estado == "Persecucion" then
		g.icono.Text, g.icono.TextColor3 = "!", Color3.fromRGB(255, 60, 50)
	elseif estado == "Investigar" then
		g.icono.Text, g.icono.TextColor3 = "?", Color3.fromRGB(255, 210, 60)
	else
		g.icono.Text = ""
	end
end

local function raiz(player)
	local char = player and player.Character
	local root = char and char:FindFirstChild("HumanoidRootPart")
	if root and root.Parent then return root end
	return nil
end

local function crearGuardia(i)
	local d = Instance.new("HumanoidDescription")
	local piel = elegir(PIELES)
	local azul = Color3.fromRGB(25, 35, 70)
	d.HeadColor = piel
	d.TorsoColor, d.LeftArmColor, d.RightArmColor = azul, azul, azul
	d.LeftLegColor, d.RightLegColor = Color3.fromRGB(20, 20, 30), Color3.fromRGB(20, 20, 30)
	local inicio = RUTA[(i - 1) * 3 % #RUTA + 1]
	local modelo, hum, root = crearPersonaje(d, "Guardia" .. i, inicio, carpetaGuardias)
	hum.WalkSpeed = Config.VELOCIDAD_GUARDIA_PATRULLA
	animar(hum)

	local cabeza = modelo:WaitForChild("Head")
	local function pieza(tamano, offset)
		local p = Instance.new("Part")
		p.Size, p.Color = tamano, azul
		p.CanCollide, p.CanTouch, p.CanQuery, p.Massless = false, false, false, true
		p.CFrame = cabeza.CFrame * offset
		local w = Instance.new("WeldConstraint")
		w.Part0, w.Part1, w.Parent = cabeza, p, p
		p.Parent = modelo
	end
	pieza(Vector3.new(1.3, 0.35, 1.4), CFrame.new(0, cabeza.Size.Y / 2 + 0.1, 0)) -- gorra
	pieza(Vector3.new(1.3, 0.1, 0.6), CFrame.new(0, cabeza.Size.Y / 2 - 0.05, -0.85)) -- visera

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
		estado = "Patrulla", objetivo = nil, vistos = {},
		indice = (i - 1) * 3 % #RUTA + 1,
		camino = PathfindingService:CreatePath({ AgentRadius = 2, AgentHeight = 5, AgentCanJump = true }),
	}
	table.insert(guardias, g)
	return g
end

local function vidaGuardia(g)
	while g.modelo.Parent do
		if g.estado == "Patrulla" then
			local destino = RUTA[g.indice]
			g.indice = g.indice % #RUTA + 1
			caminarA(g.hum, g.root, g.camino, destino, function()
				return g.estado ~= "Patrulla"
			end)
			if g.estado == "Patrulla" then -- se para a echar un vistazo
				local angulo = rng:NextNumber(0, math.pi * 2)
				mirarHacia(g.root, g.root.Position + Vector3.new(math.cos(angulo), 0, math.sin(angulo)))
				local t0 = os.clock()
				local pausa = rng:NextNumber(1, 3)
				while g.estado == "Patrulla" and os.clock() - t0 < pausa do task.wait(0.1) end
			end
		elseif g.estado == "Investigar" then
			local proot = raiz(g.objetivo)
			if not proot then
				ponerEstado(g, "Patrulla")
			elseif (proot.Position - g.root.Position).Magnitude > 9 then
				caminarA(g.hum, g.root, g.camino, proot.Position, function()
					return g.estado ~= "Investigar" or (proot.Position - g.root.Position).Magnitude < 8
				end)
			else -- se queda mirándote
				g.hum:MoveTo(g.root.Position)
				mirarHacia(g.root, proot.Position)
				task.wait(0.3)
			end
		elseif g.estado == "Persecucion" then
			local proot = raiz(g.objetivo)
			if not proot then
				ponerEstado(g, "Patrulla")
			else
				local t0 = os.clock()
				caminarA(g.hum, g.root, g.camino, proot.Position, function()
					return g.estado ~= "Persecucion" or os.clock() - t0 > 0.5 -- recalcula a menudo
				end)
			end
		end
		task.wait()
	end
end

for i = 1, Config.NUM_GUARDIAS do
	task.spawn(function()
		vidaGuardia(crearGuardia(i))
	end)
end

---------------------------------------------------------------------------
-- 5. JUGADORES: disfraz, entrada al museo y expulsión
---------------------------------------------------------------------------
local datos = {} -- [player] = { sospecha, expulsado, ultimoSentado }

local function alAparecer(player, char)
	local hum = char:WaitForChild("Humanoid")
	hum.DisplayDistanceType = Enum.HumanoidDisplayDistanceType.None
	hum.WalkSpeed = Config.VELOCIDAD_ANDAR
	-- Espera a su avatar y lo sustituye por un disfraz de NPC
	local t0 = os.clock()
	while not player:HasAppearanceLoaded() and os.clock() - t0 < 5 do task.wait(0.1) end
	if not char.Parent then return end
	pcall(function()
		hum:ApplyDescription(aparienciaAleatoria())
	end)
	char:PivotTo(puntoEntrada())
	local d = datos[player]
	if d then d.sospecha, d.expulsado = 0, false end
end

local function alEntrar(player)
	if datos[player] then return end
	datos[player] = { sospecha = 0, expulsado = false, ultimoSentado = 0 }
	player:SetAttribute("Sospecha", 0)
	player:SetAttribute("Estado", "Oculto")
	player.CharacterAdded:Connect(function(char)
		alAparecer(player, char)
	end)
	if player.Character then task.spawn(alAparecer, player, player.Character) end
end
Players.PlayerAdded:Connect(alEntrar)
for _, player in ipairs(Players:GetPlayers()) do
	alEntrar(player)
end

Players.PlayerRemoving:Connect(function(player)
	datos[player] = nil
	for _, g in ipairs(guardias) do
		g.vistos[player] = nil
		if g.objetivo == player then ponerEstado(g, "Patrulla") end
	end
end)

local function expulsar(player)
	local d = datos[player]
	if not d or d.expulsado then return end
	d.expulsado, d.sospecha = true, 0
	for _, g in ipairs(guardias) do
		if g.objetivo == player then ponerEstado(g, "Patrulla") end
	end
	player:SetAttribute("Sospecha", 0)
	player:SetAttribute("Estado", "Expulsado")
	aviso:FireClient(player, "¡Te han pillado! Fuera del museo.")
	local char = player.Character
	if char then
		local hum = char:FindFirstChildOfClass("Humanoid")
		if hum then hum.Sit = false end
		char:PivotTo(SALIDA)
	end
	task.delay(Config.TIEMPO_REAPARECER, function()
		if player.Parent then player:LoadCharacter() end
	end)
end

---------------------------------------------------------------------------
-- 6. MEDIDOR DE SOSPECHA (cada 0,2 s)
---------------------------------------------------------------------------
local paramsVista = RaycastParams.new()
paramsVista.FilterType = Enum.RaycastFilterType.Exclude
paramsVista.FilterDescendantsInstances = { carpetaNPCs, carpetaGuardias }
local COS_VISION = math.cos(math.rad(Config.VISION_ANGULO))

local function plano(v)
	return Vector3.new(v.X, 0, v.Z)
end

local function guardiaVe(g, char, root)
	local ojos = g.cabeza.Position
	local hacia = (root.Position + Vector3.new(0, 1.5, 0)) - ojos
	local dist = hacia.Magnitude
	if dist > Config.VISION_DISTANCIA then return false end
	if dist > 6 then -- muy cerca te nota aunque no te mire
		local h = plano(hacia)
		if h.Magnitude > 0 and g.root.CFrame.LookVector:Dot(h.Unit) < COS_VISION then return false end
	end
	local res = workspace:Raycast(ojos, hacia, paramsVista)
	return res == nil or res.Instance:IsDescendantOf(char)
end

local function estaDisimulando(hum, root, velocidad)
	if hum.Sit then return true end
	if velocidad > 1 then return false end
	for _, poi in ipairs(puntos) do
		if poi.tipo ~= "Banco" and plano(poi.pos - root.Position).Magnitude < 4.5 then
			local dir = plano(poi.mirar - root.Position)
			if dir.Magnitude > 0 and root.CFrame.LookVector:Dot(dir.Unit) > 0.5 then return true end
		end
	end
	return false
end

task.spawn(function()
	while true do
		local dt = task.wait(0.2)
		local ahora = os.clock()

		-- a) Sospecha de cada jugador
		for player, d in pairs(datos) do
			local char = player.Character
			local hum = char and char:FindFirstChildOfClass("Humanoid")
			local root = char and char:FindFirstChild("HumanoidRootPart")
			if d.expulsado or not hum or not root or hum.Health <= 0 then continue end

			local velocidad = plano(root.AssemblyLinearVelocity).Magnitude
			if hum.Sit then d.ultimoSentado = ahora end
			local estadoHum = hum:GetState()
			local enElAire = estadoHum == Enum.HumanoidStateType.Jumping
				or estadoHum == Enum.HumanoidStateType.Freefall
				or math.abs(root.AssemblyLinearVelocity.Y) > 8
			local saltando = enElAire and ahora - d.ultimoSentado > 1 -- levantarse de un banco no cuenta
			local corriendo = velocidad > Config.UMBRAL_CORRER
			local enZona = dentroDeZona(root.Position)
			local disimula = estaDisimulando(hum, root, velocidad)

			local visto, cerca = false, false
			for _, g in ipairs(guardias) do
				if guardiaVe(g, char, root) then
					visto = true
					g.vistos[player] = ahora
					if (g.root.Position - root.Position).Magnitude < 6 then cerca = true end
				end
			end

			local delta = 0
			if visto then
				if corriendo then delta += S.correr end
				if saltando then delta += S.saltar end
				if enZona then delta += S.zonaProhibida end
				if cerca then delta += S.cercaGuardia end
				if delta == 0 then delta = disimula and S.disimulando or S.vistoNormal end
			else
				delta = disimula and S.disimulando or S.noVisto
			end
			d.sospecha = math.clamp(d.sospecha + delta * dt, 0, 100)
			d.visto = visto
		end

		-- b) Decisiones de los guardias
		for _, g in ipairs(guardias) do
			if g.estado == "Persecucion" then
				local d = g.objetivo and datos[g.objetivo]
				local proot = raiz(g.objetivo)
				if not d or d.expulsado or not proot then
					ponerEstado(g, "Patrulla")
				elseif ahora - (g.vistos[g.objetivo] or 0) > Config.TIEMPO_PERDER_RASTRO then
					d.sospecha = math.min(d.sospecha, S.investigar + 10)
					aviso:FireClient(g.objetivo, "Has despistado al guardia...")
					ponerEstado(g, "Patrulla")
				elseif (proot.Position - g.root.Position).Magnitude < Config.DISTANCIA_CAPTURA then
					expulsar(g.objetivo)
				end
			else
				local mejor, maxS = nil, -1
				for player, d in pairs(datos) do
					if not d.expulsado and ahora - (g.vistos[player] or 0) < 0.5 and d.sospecha > maxS then
						mejor, maxS = player, d.sospecha
					end
				end
				if mejor and maxS >= S.perseguir then
					ponerEstado(g, "Persecucion", mejor)
					aviso:FireClient(mejor, "¡Te han descubierto! ¡Corre!")
				elseif mejor and maxS >= S.investigar and g.estado == "Patrulla" then
					ponerEstado(g, "Investigar", mejor)
				elseif g.estado == "Investigar" then
					local d = g.objetivo and datos[g.objetivo]
					if not d or d.expulsado or d.sospecha < S.calmarse or ahora - (g.vistos[g.objetivo] or 0) > 5 then
						ponerEstado(g, "Patrulla")
					end
				end
			end
		end

		-- c) Enviar el estado a cada jugador (lo lee su pantalla)
		for player, d in pairs(datos) do
			if d.expulsado then continue end
			local estado = d.visto and "Visto" or "Oculto"
			for _, g in ipairs(guardias) do
				if g.objetivo == player then
					if g.estado == "Persecucion" then
						estado = "Persecucion"
						d.sospecha = 100
					elseif estado ~= "Persecucion" then
						estado = "Investigando"
					end
				end
			end
			player:SetAttribute("Sospecha", math.floor(d.sospecha + 0.5))
			player:SetAttribute("Estado", estado)
		end
	end
end)
