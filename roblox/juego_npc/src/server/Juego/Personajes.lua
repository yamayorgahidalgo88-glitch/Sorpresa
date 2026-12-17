-- Personajes: aspecto aleatorio (igual para NPCs y jugadores), complementos y animaciones.
local Players = game:GetService("Players")
local Compartido = game:GetService("ReplicatedStorage"):WaitForChild("Compartido")
local Config = require(Compartido:WaitForChild("Config"))

local Personajes = {}
local rng = Random.new()

local function rgb(r, g, b)
	return Color3.fromRGB(r, g, b)
end
local function elegir(t)
	return t[rng:NextInteger(1, #t)]
end

local PIELES = { rgb(255, 224, 189), rgb(241, 194, 125), rgb(224, 172, 105), rgb(198, 134, 66), rgb(141, 85, 36),
	rgb(90, 56, 37) }
local CAMISETAS = { rgb(200, 50, 50), rgb(50, 100, 200), rgb(60, 160, 80), rgb(240, 200, 60), rgb(240, 240, 240),
	rgb(40, 40, 40), rgb(150, 80, 170), rgb(240, 140, 60), rgb(120, 200, 220), rgb(230, 130, 170), rgb(110, 80, 50),
	rgb(130, 130, 130), rgb(25, 60, 50), rgb(160, 30, 60) }
local PANTALONES = { rgb(40, 50, 90), rgb(30, 30, 30), rgb(110, 90, 60), rgb(90, 90, 90), rgb(60, 80, 50),
	rgb(150, 130, 100), rgb(70, 100, 160), rgb(100, 40, 40) }
local PELOS = { rgb(25, 20, 15), rgb(70, 45, 25), rgb(120, 80, 40), rgb(200, 160, 90), rgb(150, 50, 25),
	rgb(200, 200, 200) }
local GORROS = { rgb(30, 30, 30), rgb(180, 40, 40), rgb(40, 70, 140), rgb(220, 200, 150), rgb(60, 110, 60) }

-- Aspecto del cuerpo (colores). Igual para NPCs y jugadores para que no se distingan.
function Personajes.aspectoAleatorio()
	local d = Instance.new("HumanoidDescription")
	local piel, camiseta, pantalon = elegir(PIELES), elegir(CAMISETAS), elegir(PANTALONES)
	local brazos = rng:NextNumber() < 0.55 and camiseta or piel
	d.HeadColor = piel
	d.TorsoColor = camiseta
	d.LeftArmColor, d.RightArmColor = brazos, brazos
	d.LeftLegColor, d.RightLegColor = pantalon, pantalon
	return d
end

local function pieza(modelo, base, nombre, tam, offset, color, material, forma)
	local p = Instance.new("Part")
	p.Name = nombre
	p.Size = tam
	p.Color = color
	p.Material = material or Enum.Material.SmoothPlastic
	if forma then
		p.Shape = forma
	end
	p.CanCollide, p.CanTouch, p.CanQuery, p.Massless = false, false, false, true
	p.TopSurface, p.BottomSurface = Enum.SurfaceType.Smooth, Enum.SurfaceType.Smooth
	p.CFrame = base.CFrame * offset
	local w = Instance.new("WeldConstraint")
	w.Part0, w.Part1 = base, p
	w.Parent = p
	p.Parent = modelo
	return p
end

-- Complementos hechos con piezas: pelo, gorros, gafas, mochilas, cámaras...
function Personajes.complementos(modelo)
	local cabeza = modelo:FindFirstChild("Head")
	local torso = modelo:FindFirstChild("UpperTorso") or modelo:FindFirstChild("Torso")
	if not cabeza or not torso then
		return
	end
	local h = cabeza.Size
	local arriba = h.Y / 2
	local pelo = elegir(PELOS)
	local estilo = rng:NextInteger(1, 5)
	if estilo == 1 then -- corto
		pieza(modelo, cabeza, "Pelo", Vector3.new(h.X + 0.1, 0.35, h.Z + 0.1), CFrame.new(0, arriba, 0.05), pelo)
	elseif estilo == 2 then -- largo
		pieza(modelo, cabeza, "Pelo", Vector3.new(h.X + 0.1, 0.35, h.Z + 0.1), CFrame.new(0, arriba, 0.05), pelo)
		pieza(modelo, cabeza, "Melena", Vector3.new(h.X + 0.1, h.Y + 0.6, 0.35), CFrame.new(0, -0.1, h.Z / 2 + 0.1), pelo)
	elseif estilo == 3 then -- moño
		pieza(modelo, cabeza, "Pelo", Vector3.new(h.X + 0.1, 0.3, h.Z + 0.1), CFrame.new(0, arriba, 0.05), pelo)
		pieza(modelo, cabeza, "Mono", Vector3.new(0.7, 0.7, 0.7), CFrame.new(0, arriba + 0.2, 0.4), pelo,
			Enum.Material.SmoothPlastic, Enum.PartType.Ball)
	elseif estilo == 4 then -- flequillo
		pieza(modelo, cabeza, "Pelo", Vector3.new(h.X + 0.12, 0.45, h.Z + 0.12), CFrame.new(0, arriba, 0), pelo)
		pieza(modelo, cabeza, "Flequillo", Vector3.new(h.X + 0.1, 0.3, 0.2), CFrame.new(0, arriba - 0.3, -h.Z / 2 - 0.02), pelo)
	end -- 5: calvo

	local gorro = rng:NextNumber()
	if gorro < 0.15 then -- gorra
		local c = elegir(GORROS)
		pieza(modelo, cabeza, "Gorra", Vector3.new(h.X + 0.15, 0.4, h.Z + 0.15), CFrame.new(0, arriba + 0.15, 0), c)
		pieza(modelo, cabeza, "Visera", Vector3.new(h.X, 0.1, 0.6), CFrame.new(0, arriba, -h.Z / 2 - 0.25), c)
	elseif gorro < 0.25 then -- sombrero
		local c = elegir(GORROS)
		pieza(modelo, cabeza, "Ala", Vector3.new(0.1, 2, 2), CFrame.new(0, arriba + 0.05, 0) * CFrame.Angles(0, 0, math.pi / 2),
			c, Enum.Material.Fabric, Enum.PartType.Cylinder)
		pieza(modelo, cabeza, "Copa", Vector3.new(0.7, 1.15, 1.15), CFrame.new(0, arriba + 0.4, 0) * CFrame.Angles(0, 0, math.pi / 2),
			c, Enum.Material.Fabric, Enum.PartType.Cylinder)
	elseif gorro < 0.33 then -- gorro de lana
		pieza(modelo, cabeza, "Gorro", Vector3.new(h.X + 0.2, 0.6, h.Z + 0.2), CFrame.new(0, arriba + 0.15, 0), elegir(GORROS),
			Enum.Material.Fabric)
	end

	if rng:NextNumber() < 0.3 then -- gafas
		local z = -h.Z / 2 - 0.03
		pieza(modelo, cabeza, "Gafas", Vector3.new(0.35, 0.25, 0.05), CFrame.new(-0.22, 0.12, z), rgb(20, 20, 20))
		pieza(modelo, cabeza, "Gafas", Vector3.new(0.35, 0.25, 0.05), CFrame.new(0.22, 0.12, z), rgb(20, 20, 20))
		pieza(modelo, cabeza, "Puente", Vector3.new(0.12, 0.05, 0.05), CFrame.new(0, 0.18, z), rgb(20, 20, 20))
	end

	local extra = rng:NextNumber()
	local t = torso.Size
	if extra < 0.2 then -- mochila
		pieza(modelo, torso, "Mochila", Vector3.new(t.X * 0.8, t.Y * 0.9, 0.6), CFrame.new(0, 0, t.Z / 2 + 0.3), elegir(GORROS),
			Enum.Material.Fabric)
	elseif extra < 0.35 then -- cámara de turista
		pieza(modelo, torso, "Camara", Vector3.new(0.6, 0.4, 0.3), CFrame.new(0.2, -0.2, -t.Z / 2 - 0.15), rgb(25, 25, 25))
	elseif extra < 0.45 then -- bolso
		pieza(modelo, torso, "Bolso", Vector3.new(0.3, 0.8, 0.9), CFrame.new(t.X / 2 + 0.2, -0.6, 0), elegir(GORROS),
			Enum.Material.Leather)
	end
end

-- Quita pelo, gorros, mochilas... (las piezas soldadas que pone 'complementos')
function Personajes.quitarComplementos(modelo)
	for _, p in ipairs(modelo:GetChildren()) do
		if p:IsA("BasePart") and p:FindFirstChildOfClass("WeldConstraint") then
			p:Destroy()
		end
	end
end

function Personajes.vestir(modelo)
	Personajes.complementos(modelo)
end

-- Animaciones (los NPCs se animan desde el servidor)
local ANIM = {
	quieto = "rbxassetid://507766666",
	andar = "rbxassetid://507777826",
	correr = "rbxassetid://507767714",
	sentado = "rbxassetid://2506281703",
	senalar = "rbxassetid://507770453",
	saludar = "rbxassetid://507770239",
}
Personajes.ANIM = ANIM

function Personajes.animar(hum)
	local animator = hum:FindFirstChildOfClass("Animator") or Instance.new("Animator", hum)
	local function cargar(id, prioridad, bucle)
		local a = Instance.new("Animation")
		a.AnimationId = id
		local pista = animator:LoadAnimation(a)
		pista.Priority = prioridad
		pista.Looped = bucle
		return pista
	end
	local quieto = cargar(ANIM.quieto, Enum.AnimationPriority.Core, true)
	local andar = cargar(ANIM.andar, Enum.AnimationPriority.Movement, true)
	local correr = cargar(ANIM.correr, Enum.AnimationPriority.Movement, true)
	local sentado = cargar(ANIM.sentado, Enum.AnimationPriority.Action, true)
	local gestos = {
		senalar = cargar(ANIM.senalar, Enum.AnimationPriority.Action, false),
		saludar = cargar(ANIM.saludar, Enum.AnimationPriority.Action, false),
	}
	quieto:Play()
	hum.Running:Connect(function(v)
		if v > Config.UMBRAL_CORRER then
			if not correr.IsPlaying then
				andar:Stop(0.2)
				correr:Play(0.2)
			end
		elseif v > 0.5 then
			if not andar.IsPlaying then
				correr:Stop(0.2)
				andar:Play(0.2)
			end
			-- Pasos al ritmo de la velocidad: a 8 la animación iría demasiado rápida (parecería correr)
			andar:AdjustSpeed(math.clamp(v / 12, 0.45, 1.1))
		else
			andar:Stop(0.2)
			correr:Stop(0.2)
		end
	end)
	hum.Seated:Connect(function(activo)
		if activo then
			sentado:Play(0.2)
		else
			sentado:Stop(0.2)
		end
	end)
	return gestos
end

-- Niños de las familias: más pequeños
function Personajes.encoger(modelo, escala)
	pcall(function()
		modelo:ScaleTo(escala)
	end)
end

function Personajes.crear(desc, nombre, posicion, carpeta)
	local modelo = Players:CreateHumanoidModelFromDescription(desc, Enum.HumanoidRigType.R15)
	modelo.Name = nombre
	local animate = modelo:FindFirstChild("Animate")
	if animate then
		animate:Destroy()
	end
	local hum = modelo:FindFirstChildOfClass("Humanoid")
	hum.DisplayDistanceType = Enum.HumanoidDisplayDistanceType.None
	hum.WalkSpeed = Config.VELOCIDAD_ANDAR
	modelo:PivotTo(CFrame.new(posicion + Vector3.new(0, 3, 0)))
	modelo.Parent = carpeta
	local root = modelo:WaitForChild("HumanoidRootPart")
	root:SetNetworkOwner(nil)
	return modelo, hum, root
end

-- Uniforme de guardia
function Personajes.aspectoGuardia()
	local d = Instance.new("HumanoidDescription")
	local azul = rgb(25, 35, 70)
	d.HeadColor = elegir(PIELES)
	d.TorsoColor, d.LeftArmColor, d.RightArmColor = azul, azul, azul
	d.LeftLegColor, d.RightLegColor = rgb(20, 20, 30), rgb(20, 20, 30)
	return d
end

function Personajes.vestirGuardia(modelo)
	local cabeza = modelo:WaitForChild("Head")
	local torso = modelo:FindFirstChild("UpperTorso")
	local azul = rgb(25, 35, 70)
	local arriba = cabeza.Size.Y / 2
	pieza(modelo, cabeza, "Gorra", Vector3.new(cabeza.Size.X + 0.15, 0.4, cabeza.Size.Z + 0.2), CFrame.new(0, arriba + 0.15, 0), azul)
	pieza(modelo, cabeza, "Visera", Vector3.new(cabeza.Size.X, 0.1, 0.6), CFrame.new(0, arriba, -cabeza.Size.Z / 2 - 0.25),
		rgb(15, 15, 20))
	if torso then
		pieza(modelo, torso, "Placa", Vector3.new(0.35, 0.4, 0.05), CFrame.new(-0.4, 0.3, -torso.Size.Z / 2 - 0.03),
			rgb(220, 180, 60), Enum.Material.Metal)
		pieza(modelo, torso, "Cinturon", Vector3.new(torso.Size.X + 0.05, 0.25, torso.Size.Z + 0.05),
			CFrame.new(0, -torso.Size.Y / 2 + 0.1, 0), rgb(15, 15, 15), Enum.Material.Leather)
		pieza(modelo, torso, "Radio", Vector3.new(0.3, 0.5, 0.2), CFrame.new(0.5, 0.35, -torso.Size.Z / 2 - 0.1), rgb(20, 20, 20))
	end
end

return Personajes
