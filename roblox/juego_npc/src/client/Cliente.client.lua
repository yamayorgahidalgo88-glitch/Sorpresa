-- Cliente (LocalScript) -> va en StarterPlayer > StarterPlayerScripts
-- Correr con Shift, gestos con 1 y 2, y la barra de sospecha en pantalla.

local Players = game:GetService("Players")
local UserInputService = game:GetService("UserInputService")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local TweenService = game:GetService("TweenService")

local Config = require(ReplicatedStorage:WaitForChild("Config"))
local jugador = Players.LocalPlayer

---------------------------------------------------------------------------
-- Pantalla
---------------------------------------------------------------------------
local gui = Instance.new("ScreenGui")
gui.Name = "HUDSospecha"
gui.ResetOnSpawn = false
gui.Parent = jugador:WaitForChild("PlayerGui")

local function etiqueta(props)
	local t = Instance.new("TextLabel")
	t.BackgroundTransparency = 1
	t.Font = Enum.Font.GothamBold
	t.TextColor3 = Color3.new(1, 1, 1)
	t.TextStrokeTransparency = 0.5
	for k, v in pairs(props) do
		t[k] = v
	end
	return t
end

local barra = Instance.new("Frame")
barra.AnchorPoint = Vector2.new(0.5, 0)
barra.Position = UDim2.new(0.5, 0, 0, 20)
barra.Size = UDim2.fromOffset(320, 26)
barra.BackgroundColor3 = Color3.fromRGB(25, 25, 30)
barra.BackgroundTransparency = 0.2
barra.Parent = gui
Instance.new("UICorner", barra).CornerRadius = UDim.new(0, 8)

local relleno = Instance.new("Frame")
relleno.Size = UDim2.fromScale(0, 1)
relleno.BackgroundColor3 = Color3.fromRGB(80, 200, 90)
relleno.Parent = barra
Instance.new("UICorner", relleno).CornerRadius = UDim.new(0, 8)

local textoBarra = etiqueta({ Size = UDim2.fromScale(1, 1), Text = "SOSPECHA 0%", TextSize = 16, ZIndex = 2, Parent = barra })

local textoEstado = etiqueta({
	AnchorPoint = Vector2.new(0.5, 0), Position = UDim2.new(0.5, 0, 0, 50),
	Size = UDim2.fromOffset(420, 24), TextSize = 18, Text = "", Parent = gui,
})

local textoAviso = etiqueta({
	AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, 0.35),
	Size = UDim2.fromOffset(600, 60), TextSize = 36, Text = "", Parent = gui,
})

etiqueta({
	AnchorPoint = Vector2.new(0, 1), Position = UDim2.new(0, 12, 1, -12),
	Size = UDim2.fromOffset(460, 70), TextSize = 14, TextWrapped = true,
	TextXAlignment = Enum.TextXAlignment.Left, TextYAlignment = Enum.TextYAlignment.Bottom,
	Font = Enum.Font.Gotham, Parent = gui,
	Text = "Pórtate como un NPC: anda, mira cuadros y la estatua, siéntate en los bancos.\n"
		.. "Shift: correr (sospechoso) · 1: señalar · 2: saludar\n"
		.. "No saltes ni pases a las zonas con valla.",
})

local ESTADOS = {
	Oculto = { "Nadie te está mirando", Color3.fromRGB(200, 200, 200) },
	Visto = { "👁 Un guardia te está mirando", Color3.fromRGB(255, 230, 120) },
	Investigando = { "❓ Un guardia sospecha de ti", Color3.fromRGB(255, 190, 60) },
	Persecucion = { "❗ ¡Te persiguen! ¡Escóndete!", Color3.fromRGB(255, 80, 70) },
	Expulsado = { "Te han echado. Vuelves enseguida...", Color3.fromRGB(200, 200, 200) },
}

local VERDE, ROJO = Color3.fromRGB(80, 200, 90), Color3.fromRGB(230, 60, 50)
local function actualizarBarra()
	local s = jugador:GetAttribute("Sospecha") or 0
	TweenService:Create(relleno, TweenInfo.new(0.2), {
		Size = UDim2.fromScale(s / 100, 1),
		BackgroundColor3 = VERDE:Lerp(ROJO, s / 100),
	}):Play()
	textoBarra.Text = "SOSPECHA " .. s .. "%"
end

local function actualizarEstado()
	local e = ESTADOS[jugador:GetAttribute("Estado") or "Oculto"] or ESTADOS.Oculto
	textoEstado.Text, textoEstado.TextColor3 = e[1], e[2]
end

jugador:GetAttributeChangedSignal("Sospecha"):Connect(actualizarBarra)
jugador:GetAttributeChangedSignal("Estado"):Connect(actualizarEstado)
actualizarBarra()
actualizarEstado()

local idAviso = 0
ReplicatedStorage:WaitForChild("Aviso").OnClientEvent:Connect(function(texto)
	idAviso += 1
	local mio = idAviso
	textoAviso.Text = texto
	task.delay(3, function()
		if idAviso == mio then textoAviso.Text = "" end
	end)
end)

---------------------------------------------------------------------------
-- Controles: correr y gestos
---------------------------------------------------------------------------
local GESTOS = {
	[Enum.KeyCode.One] = "rbxassetid://507770453", -- señalar
	[Enum.KeyCode.Two] = "rbxassetid://507770239", -- saludar
}
local pistas = {}

local function humanoide()
	local char = jugador.Character
	return char and char:FindFirstChildOfClass("Humanoid")
end

jugador.CharacterAdded:Connect(function()
	pistas = {} -- las animaciones se cargan de nuevo con cada personaje
end)

UserInputService.InputBegan:Connect(function(input, procesado)
	if procesado then return end
	local hum = humanoide()
	if not hum then return end
	if input.KeyCode == Enum.KeyCode.LeftShift then
		hum.WalkSpeed = Config.VELOCIDAD_CORRER
	elseif GESTOS[input.KeyCode] then
		local animator = hum:FindFirstChildOfClass("Animator")
		if not animator then return end
		local pista = pistas[input.KeyCode]
		if not pista then
			local a = Instance.new("Animation")
			a.AnimationId = GESTOS[input.KeyCode]
			pista = animator:LoadAnimation(a)
			pista.Priority = Enum.AnimationPriority.Action
			pistas[input.KeyCode] = pista
		end
		pista:Play()
	end
end)

UserInputService.InputEnded:Connect(function(input)
	if input.KeyCode == Enum.KeyCode.LeftShift then
		local hum = humanoide()
		if hum then hum.WalkSpeed = Config.VELOCIDAD_ANDAR end
	end
end)
