-- Interfaz (LocalScript, en StarterPlayerScripts): lobby, misión, pantalla de juego y final.
local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local TweenService = game:GetService("TweenService")
local ContextActionService = game:GetService("ContextActionService")
local StarterGui = game:GetService("StarterGui")
local RunService = game:GetService("RunService")
local UserInputService = game:GetService("UserInputService")

local Compartido = ReplicatedStorage:WaitForChild("Compartido")
local Config = require(Compartido:WaitForChild("Config"))
local Remotos = ReplicatedStorage:WaitForChild("Remotos")
local jugador = Players.LocalPlayer
local camara = workspace.CurrentCamera
local marcadores = workspace:WaitForChild("Juego"):WaitForChild("Marcadores")

pcall(function()
	StarterGui:SetCoreGuiEnabled(Enum.CoreGuiType.PlayerList, false)
	StarterGui:SetCoreGuiEnabled(Enum.CoreGuiType.Health, false)
end)

---------------------------------------------------------------------------
-- Ayudas de interfaz
---------------------------------------------------------------------------
local ORO = Color3.fromRGB(242, 193, 78)
local OSCURO = Color3.fromRGB(14, 16, 24)
local BLANCO = Color3.new(1, 1, 1)

local function nuevo(clase, props, hijos)
	local o = Instance.new(clase)
	for k, v in pairs(props or {}) do
		if k ~= "Parent" then
			o[k] = v
		end
	end
	for _, h in ipairs(hijos or {}) do
		h.Parent = o
	end
	o.Parent = props and props.Parent
	return o
end
local function esquinas(r)
	return nuevo("UICorner", { CornerRadius = UDim.new(0, r or 12) })
end
local function borde(color, grosor)
	return nuevo("UIStroke", { Color = color or ORO, Thickness = grosor or 2, ApplyStrokeMode = Enum.ApplyStrokeMode.Border })
end
local function texto(props)
	local t = nuevo("TextLabel", {
		BackgroundTransparency = 1, Font = Enum.Font.GothamBold, TextColor3 = BLANCO, TextScaled = false, TextSize = 18,
		TextWrapped = true,
	})
	for k, v in pairs(props) do
		if k ~= "Parent" then
			t[k] = v
		end
	end
	t.Parent = props.Parent
	return t
end
local function boton(props)
	local b = nuevo("TextButton", {
		AutoButtonColor = true, Font = Enum.Font.GothamBlack, TextSize = 28, TextColor3 = OSCURO, BackgroundColor3 = ORO,
	})
	for k, v in pairs(props) do
		if k ~= "Parent" then
			b[k] = v
		end
	end
	esquinas(14).Parent = b
	b.Parent = props.Parent
	return b
end

local gui = nuevo("ScreenGui", { Name = "Juego", ResetOnSpawn = false, IgnoreGuiInset = true,
	ZIndexBehavior = Enum.ZIndexBehavior.Sibling, Parent = jugador:WaitForChild("PlayerGui") })

-- Todo se diseña para una pantalla de 1280x760 y se encoge si la ventana es más pequeña (que nada se pise)
local escalas = {}
local function factorEscala()
	local v = camara.ViewportSize
	return math.clamp(math.min(v.X / 1280, v.Y / 760), 0.5, 1.15)
end
local function escalar(obj)
	local u = nuevo("UIScale", { Scale = factorEscala(), Parent = obj })
	table.insert(escalas, u)
	return obj
end
camara:GetPropertyChangedSignal("ViewportSize"):Connect(function()
	local f = factorEscala()
	for _, u in ipairs(escalas) do
		u.Scale = f
	end
end)

-- El chat solo se ve jugando (en los menús tapaba los textos)
local TextChatService = game:GetService("TextChatService")
local function chatVisible(si)
	pcall(function()
		TextChatService.ChatWindowConfiguration.Enabled = si
		TextChatService.ChatInputBarConfiguration.Enabled = si
	end)
end

---------------------------------------------------------------------------
-- 1. LOBBY
---------------------------------------------------------------------------
local menu = nuevo("Frame", { Name = "Menu", Size = UDim2.fromScale(1, 1), BackgroundTransparency = 1, Parent = gui })
nuevo("Frame", { Size = UDim2.fromScale(0.7, 1), BackgroundColor3 = Color3.new(0, 0, 0), BorderSizePixel = 0,
	Parent = menu }, {
	nuevo("UIGradient", { Transparency = NumberSequence.new({ NumberSequenceKeypoint.new(0, 0.1),
		NumberSequenceKeypoint.new(0.6, 0.45), NumberSequenceKeypoint.new(1, 1) }) }),
})
-- Columna del menú: todo apilado con UIListLayout, así nada se superpone
local columna = escalar(nuevo("Frame", { AnchorPoint = Vector2.new(0, 0.5), Position = UDim2.new(0, 60, 0.5, 0),
	Size = UDim2.fromOffset(560, 600), BackgroundTransparency = 1, Parent = menu }, {
	nuevo("UIListLayout", { Padding = UDim.new(0, 14), SortOrder = Enum.SortOrder.LayoutOrder,
		VerticalAlignment = Enum.VerticalAlignment.Center }),
}))
texto({ Text = Config.NOMBRE_JUEGO, Font = Enum.Font.GothamBlack, TextSize = 72, TextXAlignment = Enum.TextXAlignment.Left,
	TextWrapped = false, Size = UDim2.new(1, 0, 0, 76), LayoutOrder = 1, TextStrokeTransparency = 0.6, Parent = columna })
texto({ Text = "Ladrones disfrazados de visitantes contra guardias. ¿Quién es quién?", TextSize = 20,
	TextXAlignment = Enum.TextXAlignment.Left, Size = UDim2.new(1, 0, 0, 52), LayoutOrder = 2,
	TextColor3 = Color3.fromRGB(225, 225, 235), Font = Enum.Font.Gotham, Parent = columna })
nuevo("Frame", { Size = UDim2.fromOffset(120, 4), BackgroundColor3 = ORO, BorderSizePixel = 0, LayoutOrder = 3, Parent = columna })

local botonJugar = boton({ Text = "▶  JUGAR", Size = UDim2.fromOffset(380, 72), LayoutOrder = 4, Parent = columna })
local estadoSala = texto({ Text = "Pulsa JUGAR. La partida empieza cuando se apunte la gente (2 a 8 jugadores).", TextSize = 16, Font = Enum.Font.GothamMedium, TextColor3 = Color3.fromRGB(230, 230, 240),
	TextXAlignment = Enum.TextXAlignment.Left, Size = UDim2.new(1, 0, 0, 40), LayoutOrder = 5, Parent = columna })
local botonComo = boton({ Text = "CÓMO SE JUEGA", Size = UDim2.fromOffset(380, 50), LayoutOrder = 6,
	TextSize = 20, BackgroundColor3 = Color3.fromRGB(40, 44, 60), TextColor3 = BLANCO, Parent = columna })

texto({ Text = "ESCENARIO", TextSize = 16, Font = Enum.Font.GothamBlack, TextColor3 = ORO,
	TextXAlignment = Enum.TextXAlignment.Left, Size = UDim2.new(1, 0, 0, 22), LayoutOrder = 7, Parent = columna })
local filaEscenarios = nuevo("Frame", { Size = UDim2.new(1, 0, 0, 116), BackgroundTransparency = 1, LayoutOrder = 8,
	Parent = columna }, {
	nuevo("UIListLayout", { Padding = UDim.new(0, 12), FillDirection = Enum.FillDirection.Horizontal,
		SortOrder = Enum.SortOrder.LayoutOrder }),
})
local ESCENARIOS = {
	{ "🏛", "MUSEO", "Disponible", true },
	{ "🌳", "PARQUE", "Próximamente", false },
	{ "🛍", "CENTRO COMERCIAL", "Próximamente", false },
}
for i, e in ipairs(ESCENARIOS) do
	local tarjeta = nuevo("Frame", { Size = UDim2.fromOffset(170, 116), LayoutOrder = i,
		BackgroundColor3 = e[4] and Color3.fromRGB(30, 34, 50) or Color3.fromRGB(25, 25, 30),
		BackgroundTransparency = e[4] and 0.05 or 0.3, Parent = filaEscenarios }, { esquinas(14) })
	if e[4] then
		borde(ORO, 3).Parent = tarjeta
	end
	texto({ Text = e[1], TextSize = 38, Position = UDim2.fromOffset(0, 8), Size = UDim2.new(1, 0, 0, 46),
		TextTransparency = e[4] and 0 or 0.5, Parent = tarjeta })
	texto({ Text = e[2], TextSize = 15, Font = Enum.Font.GothamBlack, Position = UDim2.fromOffset(6, 58),
		Size = UDim2.new(1, -12, 0, 22), TextTransparency = e[4] and 0 or 0.45, Parent = tarjeta })
	texto({ Text = e[3], TextSize = 13, Font = Enum.Font.Gotham, Position = UDim2.fromOffset(0, 84), Size = UDim2.new(1, 0, 0, 20),
		TextColor3 = e[4] and ORO or Color3.fromRGB(170, 170, 180), Parent = tarjeta })
end

local panelComo = escalar(nuevo("Frame", { Visible = false, AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, 0.5),
	Size = UDim2.fromOffset(760, 600), BackgroundColor3 = OSCURO, BackgroundTransparency = 0.05, ZIndex = 5, Parent = gui },
	{ esquinas(18), borde(ORO, 2) }))
texto({ Text = "CÓMO SE JUEGA", Font = Enum.Font.GothamBlack, TextSize = 30, TextColor3 = ORO, Position = UDim2.fromOffset(0, 18),
	Size = UDim2.new(1, 0, 0, 36), Parent = panelComo })
texto({ Text = "Dos equipos. Al empezar te toca un papel al azar.\n\n"
	.. "🕵 LADRONES: pareces un visitante más entre decenas de NPCs. Cumplid la misión (robar, fotos, cambiazo) y que uno escape "
	.. "por la entrada. Los NPCs andan tranquilos, miran obras, leen placas y se sientan: si corres, saltas o haces cosas raras, "
	.. "los guardias te descubrirán. Si detienen a un compañero, abrid la celda de Seguridad (mantener E en la reja).\n\n"
	.. "👮 GUARDIAS: descubrid a los ladrones entre los visitantes y detenedlos (E o clic). Solo tenéis "
	.. Config.DETENCIONES .. " detenciones cada uno: si detenéis a un inocente, cunde el PÁNICO y todos corren. "
	.. "Ganáis si todos los ladrones acaban en la celda o se acaba el tiempo. Usad el chat de equipo como radio.\n\n"
	.. "Solo en el servidor = modo práctica contra guardias IA.\n\n"
	.. "Ratón o flechas ←→: cámara  ·  E: acción / sentarte / detener  ·  Shift: correr  ·  1-2 gestos",
	TextSize = 16, Font = Enum.Font.Gotham, TextXAlignment = Enum.TextXAlignment.Left, TextYAlignment = Enum.TextYAlignment.Top,
	Position = UDim2.fromOffset(30, 70), Size = UDim2.new(1, -60, 1, -150), Parent = panelComo })
local cerrarComo = boton({ Text = "ENTENDIDO", AnchorPoint = Vector2.new(0.5, 1), Position = UDim2.new(0.5, 0, 1, -18),
	Size = UDim2.fromOffset(220, 50), TextSize = 20, Parent = panelComo })

---------------------------------------------------------------------------
-- 2. MISIÓN (briefing)
---------------------------------------------------------------------------
local briefing = escalar(nuevo("Frame", { Visible = false, AnchorPoint = Vector2.new(0.5, 0.5),
	Position = UDim2.fromScale(0.5, 0.5), Size = UDim2.fromOffset(640, 540), BackgroundColor3 = OSCURO,
	BackgroundTransparency = 0.04, Parent = gui }, { esquinas(18), borde(ORO, 2) }))
local bRol = texto({ Text = "TU MISIÓN", Font = Enum.Font.GothamBlack, TextSize = 18, TextColor3 = ORO,
	Position = UDim2.fromOffset(0, 20), Size = UDim2.new(1, 0, 0, 22), Parent = briefing })
local bTitulo = texto({ Text = "", Font = Enum.Font.GothamBlack, TextSize = 32, Position = UDim2.fromOffset(24, 48),
	Size = UDim2.new(1, -48, 0, 76), Parent = briefing })
local bTexto = texto({ Text = "", Font = Enum.Font.Gotham, TextSize = 18, TextColor3 = Color3.fromRGB(215, 215, 225),
	Position = UDim2.fromOffset(40, 130), Size = UDim2.new(1, -80, 0, 100), Parent = briefing })
local bObjetivos = texto({ Text = "", Font = Enum.Font.GothamBold, TextSize = 18, TextXAlignment = Enum.TextXAlignment.Left,
	TextYAlignment = Enum.TextYAlignment.Top, Position = UDim2.fromOffset(60, 240), Size = UDim2.new(1, -120, 0, 130),
	Parent = briefing })
local bPie = texto({ Text = "", Font = Enum.Font.Gotham, TextSize = 14,
	TextColor3 = Color3.fromRGB(170, 170, 185), Position = UDim2.new(0, 30, 1, -140), Size = UDim2.new(1, -60, 0, 40),
	Parent = briefing })
local botonEmpezar = boton({ Text = "¡ADELANTE!", AnchorPoint = Vector2.new(0.5, 1), Position = UDim2.new(0.5, 0, 1, -24),
	Size = UDim2.fromOffset(280, 64), Parent = briefing })

---------------------------------------------------------------------------
-- 3. PANTALLA DE JUEGO
---------------------------------------------------------------------------
local hud = nuevo("Frame", { Visible = false, Size = UDim2.fromScale(1, 1), BackgroundTransparency = 1, Parent = gui })
local barra = escalar(nuevo("Frame", { AnchorPoint = Vector2.new(0.5, 0), Position = UDim2.new(0.5, 0, 0, 14),
	Size = UDim2.fromOffset(360, 28), BackgroundColor3 = OSCURO, BackgroundTransparency = 0.2, Parent = hud },
	{ esquinas(10), borde(Color3.fromRGB(60, 60, 70), 2) }))
local relleno = nuevo("Frame", { Size = UDim2.fromScale(0, 1), BackgroundColor3 = Color3.fromRGB(80, 200, 90),
	BorderSizePixel = 0, Parent = barra }, { esquinas(10) })
local textoBarra = texto({ Text = "SOSPECHA 0%", TextSize = 16, Font = Enum.Font.GothamBlack, Size = UDim2.fromScale(1, 1),
	ZIndex = 2, Parent = barra })
local textoEstado = escalar(texto({ Text = "", TextSize = 18, AnchorPoint = Vector2.new(0.5, 0),
	Position = UDim2.new(0.5, 0, 0, 48), Size = UDim2.fromOffset(560, 24), TextStrokeTransparency = 0.4, Parent = hud }))
local textoEquipo = escalar(texto({ Text = "", TextSize = 18, Font = Enum.Font.GothamBlack, AnchorPoint = Vector2.new(0.5, 0),
	Position = UDim2.new(0.5, 0, 0, 14), Size = UDim2.fromOffset(600, 28), TextStrokeTransparency = 0.4,
	BackgroundColor3 = OSCURO, BackgroundTransparency = 0.35, Parent = hud }, nil))
esquinas(10).Parent = textoEquipo
local textoMotivo = escalar(texto({ Text = "", TextSize = 16, Font = Enum.Font.GothamBold, AnchorPoint = Vector2.new(0.5, 0),
	Position = UDim2.new(0.5, 0, 0, 74), Size = UDim2.fromOffset(560, 22), TextStrokeTransparency = 0.5, Parent = hud }))
local reloj = texto({ Text = "8:00", TextSize = 26, Font = Enum.Font.GothamBlack, AnchorPoint = Vector2.new(1, 0),
	Position = UDim2.new(1, -20, 0, 12), Size = UDim2.fromOffset(140, 36), TextXAlignment = Enum.TextXAlignment.Right,
	TextStrokeTransparency = 0.4, Parent = hud })

-- Objetivos a la derecha (a la izquierda arriba está el chat de Roblox)
local panelObj = escalar(nuevo("Frame", { AnchorPoint = Vector2.new(1, 0), Position = UDim2.new(1, -20, 0, 56),
	Size = UDim2.fromOffset(320, 60), AutomaticSize = Enum.AutomaticSize.Y, BackgroundColor3 = OSCURO,
	BackgroundTransparency = 0.25, Parent = hud },
	{ esquinas(12), nuevo("UIPadding", { PaddingTop = UDim.new(0, 12), PaddingBottom = UDim.new(0, 12),
		PaddingLeft = UDim.new(0, 14), PaddingRight = UDim.new(0, 14) }),
		nuevo("UIListLayout", { Padding = UDim.new(0, 6), SortOrder = Enum.SortOrder.LayoutOrder }) }))

local aviso = escalar(texto({ Text = "", TextSize = 28, Font = Enum.Font.GothamBlack, AnchorPoint = Vector2.new(0.5, 0.5),
	Position = UDim2.fromScale(0.5, 0.3), Size = UDim2.fromOffset(820, 80), TextStrokeTransparency = 0.3, Parent = gui }))

local accion = escalar(nuevo("Frame", { Visible = false, AnchorPoint = Vector2.new(0.5, 1),
	Position = UDim2.new(0.5, 0, 1, -110), Size = UDim2.fromOffset(380, 70), BackgroundColor3 = OSCURO,
	BackgroundTransparency = 0.2, Parent = hud }, { esquinas(12) }))
local accionTexto = texto({ Text = "", TextSize = 20, Font = Enum.Font.GothamBlack, Position = UDim2.fromOffset(0, 8),
	Size = UDim2.new(1, 0, 0, 26), Parent = accion })
local accionFondo = nuevo("Frame", { AnchorPoint = Vector2.new(0.5, 1), Position = UDim2.new(0.5, 0, 1, -12),
	Size = UDim2.new(1, -40, 0, 12), BackgroundColor3 = Color3.fromRGB(50, 50, 60), BorderSizePixel = 0, Parent = accion },
	{ esquinas(6) })
local accionRelleno = nuevo("Frame", { Size = UDim2.fromScale(0, 1), BackgroundColor3 = ORO, BorderSizePixel = 0,
	Parent = accionFondo }, { esquinas(6) })

---------------------------------------------------------------------------
-- 4. FINAL
---------------------------------------------------------------------------
local fin = nuevo("Frame", { Visible = false, Size = UDim2.fromScale(1, 1), BackgroundColor3 = Color3.new(0, 0, 0),
	BackgroundTransparency = 0.35, Parent = gui })
local finCaja = escalar(nuevo("Frame", { AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, 0.5),
	Size = UDim2.fromOffset(900, 420), BackgroundTransparency = 1, Parent = fin }))
local finTitulo = texto({ Text = "", Font = Enum.Font.GothamBlack, TextSize = 60, Position = UDim2.fromOffset(0, 20),
	Size = UDim2.new(1, 0, 0, 80), Parent = finCaja })
local finSub = texto({ Text = "", Font = Enum.Font.GothamBold, TextSize = 22, Position = UDim2.fromOffset(40, 112),
	Size = UDim2.new(1, -80, 0, 60), Parent = finCaja })
local finDatos = texto({ Text = "", Font = Enum.Font.Gotham, TextSize = 19, Position = UDim2.fromOffset(60, 184),
	Size = UDim2.new(1, -120, 0, 60), TextColor3 = Color3.fromRGB(210, 210, 220), Parent = finCaja })
local botonVolver = boton({ Text = "VOLVER AL LOBBY", AnchorPoint = Vector2.new(0.5, 1), Position = UDim2.new(0.5, 0, 1, -20),
	Size = UDim2.fromOffset(320, 64), TextSize = 24, Parent = finCaja })

---------------------------------------------------------------------------
-- Cámara de cine del lobby
---------------------------------------------------------------------------
local cine = 0
local function camaraCine()
	cine += 1
	local mio = cine
	camara.CameraType = Enum.CameraType.Scriptable
	task.spawn(function()
		local i = 0
		while cine == mio do
			i = i % 3 + 1
			local m = marcadores:FindFirstChild("CamLobby" .. i)
			if m then
				camara.CFrame = m.CFrame * CFrame.new(-6, 0, 0)
				local tw = TweenService:Create(camara, TweenInfo.new(10, Enum.EasingStyle.Linear),
					{ CFrame = m.CFrame * CFrame.new(6, 1, -4) })
				tw:Play()
				local t0 = os.clock()
				while cine == mio and os.clock() - t0 < 10 do
					task.wait(0.1)
				end
				tw:Cancel()
			else
				task.wait(1)
			end
		end
	end)
end
-- Cámara de juego: con ratón gira 360° solo con moverlo (sin pulsar nada). En móvil, la de siempre.
local camLibre = false
local yaw, pitch, zoom = 0, -0.3, 14
local paramsCam = RaycastParams.new()
paramsCam.FilterType = Enum.RaycastFilterType.Exclude

local function conRaton()
	return UserInputService.MouseEnabled and not UserInputService.TouchEnabled
end

local function soltarRaton()
	camLibre = false
	UserInputService.MouseBehavior = Enum.MouseBehavior.Default
	UserInputService.MouseIconEnabled = true
end

local function camaraJuego()
	cine += 1
	local char = jugador.Character
	local hum = char and char:FindFirstChildOfClass("Humanoid")
	local root = char and char:FindFirstChild("HumanoidRootPart")
	if hum then
		camara.CameraSubject = hum
	end
	if conRaton() and root then
		local _, ry = root.CFrame:ToEulerAnglesYXZ()
		yaw, pitch = ry, -0.3
		camLibre = true
		camara.CameraType = Enum.CameraType.Scriptable
	else
		soltarRaton()
		camara.CameraType = Enum.CameraType.Custom
	end
end

UserInputService.InputChanged:Connect(function(input)
	if camLibre and input.UserInputType == Enum.UserInputType.MouseWheel then
		zoom = math.clamp(zoom - input.Position.Z * 2, 6, 30)
	end
end)

-- Flechas izquierda/derecha: giran la cámara (y con ella hacia dónde andas). Arriba/abajo: andar recto / atrás.
local girar = { izq = false, der = false }
ContextActionService:BindActionAtPriority("GirarCamara", function(_, st, input)
	if not camLibre then
		return Enum.ContextActionResult.Pass
	end
	local activo = st == Enum.UserInputState.Begin or st == Enum.UserInputState.Change
	if input.KeyCode == Enum.KeyCode.Left then
		girar.izq = activo
	else
		girar.der = activo
	end
	return Enum.ContextActionResult.Sink
end, false, Enum.ContextActionPriority.High.Value, Enum.KeyCode.Left, Enum.KeyCode.Right)

RunService:BindToRenderStep("CamaraNPC", Enum.RenderPriority.Camera.Value + 1, function(dt)
	if not camLibre then
		girar.izq, girar.der = false, false
		return
	end
	yaw += ((girar.izq and 1 or 0) - (girar.der and 1 or 0)) * 2.2 * dt
	local char = jugador.Character
	local root = char and char:FindFirstChild("HumanoidRootPart")
	if not root then
		return
	end
	UserInputService.MouseBehavior = Enum.MouseBehavior.LockCenter
	UserInputService.MouseIconEnabled = false
	local delta = UserInputService:GetMouseDelta()
	yaw -= delta.X * 0.0045
	pitch = math.clamp(pitch - delta.Y * 0.0045, -1.3, 0.7)
	local foco = root.Position + Vector3.new(0, 2, 0)
	local giro = CFrame.Angles(0, yaw, 0) * CFrame.Angles(pitch, 0, 0)
	local atras = giro:VectorToWorldSpace(Vector3.new(0, 0, 1))
	local dist = zoom
	paramsCam.FilterDescendantsInstances = { char }
	local res = workspace:Raycast(foco, atras * zoom, paramsCam)
	if res and res.Instance.Transparency < 0.9 then
		dist = math.max(1, (res.Position - foco).Magnitude - 0.6)
	end
	camara.CFrame = CFrame.lookAt(foco + atras * dist, foco)
end)

---------------------------------------------------------------------------
-- Estado de la partida en el cliente
---------------------------------------------------------------------------
local estado = "Lobby"
local miRol, miModo = nil, "Solo"
local enCelda = false
local celdaPos = nil
local marcasHueco = {}
local objetivos = {} -- { id, nombre, accion, pos, hecho, fila, marca }
local salidaPos = nil
local marcaSalida = nil

local function mostrar(cual)
	if cual ~= "Jugando" then
		soltarRaton()
	end
	chatVisible(cual == "Jugando")
	menu.Visible = cual == "Lobby"
	briefing.Visible = cual == "Briefing"
	hud.Visible = cual == "Jugando"
	fin.Visible = cual == "Fin"
	panelComo.Visible = false
end

local VERBO = { Robar = "ROBAR", Foto = "HACER FOTO", Cambiar = "CAMBIAR EL CUADRO" }
local ICONO = { Robar = "💎", Foto = "📸", Cambiar = "🖼" }

-- Marca sobre un sitio del museo: rombo + nombre + distancia, sobre fondo oscuro para que se lea
local marcasVivas = {}
local function marca(pos, color, etiqueta)
	local ancla = nuevo("Part", { Anchored = true, CanCollide = false, CanQuery = false, CanTouch = false, Transparency = 1,
		Size = Vector3.new(0.2, 0.2, 0.2), CFrame = CFrame.new(pos + Vector3.new(0, 4, 0)), Parent = workspace })
	local bb = nuevo("BillboardGui", { Size = UDim2.fromOffset(200, 64), AlwaysOnTop = true, LightInfluence = 0,
		MaxDistance = 400, Adornee = ancla, Parent = ancla })
	texto({ Text = "◆", TextSize = 24, TextColor3 = color, Size = UDim2.new(1, 0, 0, 24), TextStrokeTransparency = 0.2, Parent = bb })
	local caja = nuevo("Frame", { AnchorPoint = Vector2.new(0.5, 0), Position = UDim2.new(0.5, 0, 0, 26),
		Size = UDim2.fromOffset(60, 32), AutomaticSize = Enum.AutomaticSize.X, BackgroundColor3 = OSCURO,
		BackgroundTransparency = 0.2, Parent = bb }, { esquinas(8), borde(color, 1.5),
		nuevo("UIPadding", { PaddingLeft = UDim.new(0, 8), PaddingRight = UDim.new(0, 8) }) })
	local etiq = texto({ Text = etiqueta, TextSize = 14, Font = Enum.Font.GothamBold, TextWrapped = false,
		AutomaticSize = Enum.AutomaticSize.X, Size = UDim2.fromOffset(0, 32), TextColor3 = BLANCO, Parent = caja })
	marcasVivas[ancla] = { etiq, etiqueta }
	ancla.Destroying:Connect(function()
		marcasVivas[ancla] = nil
	end)
	return ancla, etiq
end

-- La distancia de cada marca se actualiza sola
task.spawn(function()
	while true do
		task.wait(0.25)
		local root = jugador.Character and jugador.Character:FindFirstChild("HumanoidRootPart")
		if root then
			for ancla, m in pairs(marcasVivas) do
				m[1].Text = ("%s  ·  %d m"):format(m[2], math.floor((ancla.Position - root.Position).Magnitude / 3.5))
			end
		end
	end
end)

local function limpiarObjetivos()
	for _, c in ipairs(panelObj:GetChildren()) do
		if c:IsA("TextLabel") then
			c:Destroy()
		end
	end
	for _, o in ipairs(objetivos) do
		if o.marca then
			o.marca:Destroy()
		end
	end
	if marcaSalida then
		marcaSalida:Destroy()
		marcaSalida = nil
	end
	objetivos = {}
end

local filaSalida
local function pintarObjetivos()
	local todos = true
	for _, o in ipairs(objetivos) do
		o.fila.Text = (o.hecho and "✅  " or "⬜  ") .. ICONO[o.accion] .. " " .. o.nombre
		o.fila.TextColor3 = o.hecho and Color3.fromRGB(140, 220, 140) or BLANCO
		if o.marca then
			o.marca.Parent = (not o.hecho) and workspace or nil
		end
		todos = todos and o.hecho
	end
	filaSalida.Text = (todos and "➡  " or "🔒  ") .. "Escapa por la puerta principal"
	filaSalida.TextColor3 = todos and ORO or Color3.fromRGB(150, 150, 160)
	if todos and salidaPos and not marcaSalida then
		marcaSalida = marca(salidaPos, Color3.fromRGB(120, 255, 140), "SALIDA")
	end
end

local function prepararObjetivos(lista)
	limpiarObjetivos()
	texto({ Text = "OBJETIVOS", TextSize = 15, Font = Enum.Font.GothamBlack, TextColor3 = ORO, LayoutOrder = 0,
		Size = UDim2.new(1, 0, 0, 20), TextXAlignment = Enum.TextXAlignment.Left, Parent = panelObj })
	for i, o in ipairs(lista) do
		o.fila = texto({ Text = "", TextSize = 16, LayoutOrder = i, Size = UDim2.new(1, 0, 0, 0),
			AutomaticSize = Enum.AutomaticSize.Y,
			TextXAlignment = Enum.TextXAlignment.Left, Parent = panelObj })
		o.marca = marca(o.pos, ORO, o.nombre)
		table.insert(objetivos, o)
	end
	filaSalida = texto({ Text = "", TextSize = 16, LayoutOrder = 99, Size = UDim2.new(1, 0, 0, 22),
		TextXAlignment = Enum.TextXAlignment.Left, Parent = panelObj })
	pintarObjetivos()
end

local idAviso = 0
local function avisar(t, color)
	idAviso += 1
	local mio = idAviso
	aviso.Text = t
	aviso.TextColor3 = color or BLANCO
	task.delay(3, function()
		if idAviso == mio then
			aviso.Text = ""
		end
	end)
end

---------------------------------------------------------------------------
-- Eventos del servidor
---------------------------------------------------------------------------
Remotos.Evento.OnClientEvent:Connect(function(e)
	if e.tipo == "Lobby" then
		estado = "Lobby"
		miRol, enCelda = nil, false
		limpiarObjetivos()
		for _, m in ipairs(marcasHueco) do
			m:Destroy()
		end
		marcasHueco = {}
		botonJugar.Text = "▶  JUGAR"
		estadoSala.Text = "Pulsa JUGAR. La partida empieza cuando se apunte la gente (2 a 8 jugadores)."
		mostrar("Lobby")
		camaraCine()
	elseif e.tipo == "Sala" then
		estadoSala.Text = ("⏳ La partida empieza en %d s  ·  %d apuntado%s"):format(e.quedan, e.apuntados,
			e.apuntados == 1 and "" or "s")
	elseif e.tipo == "Mision" then
		estado = "Briefing"
		miRol, miModo = e.rol, e.modo
		local lineas = {}
		for _, o in ipairs(e.objetivos) do
			table.insert(lineas, ICONO[o.accion] .. "  " .. VERBO[o.accion]:lower():gsub("^%l", string.upper) .. ": " .. o.nombre)
		end
		if e.rol == "Guardia" then
			bRol.Text, bRol.TextColor3 = "👮  ERES GUARDIA", Color3.fromRGB(120, 170, 255)
			bTitulo.Text = ("Hay %d ladrón%s entre los visitantes"):format(e.ladrones, e.ladrones == 1 and "" or "es")
			bTexto.Text = "Vigila, sigue a quien te parezca raro y detenlo con E o clic. Tienes " .. e.cargas
				.. " detenciones: si detienes a un inocente, perderás una y cundirá el pánico. Esto es lo que vienen a por:"
			bPie.Text = "Ganas si todos los ladrones acaban en la celda o se acaba el tiempo. Chat de equipo = radio."
		else
			bRol.Text, bRol.TextColor3 = "🕵  ERES LADRÓN", ORO
			bTitulo.Text = e.titulo
			bTexto.Text = e.texto .. (e.modo == "Equipos" and ("\n%d guardia%s (jugadores) te buscan."):format(e.guardias,
				e.guardias == 1 and "" or "s") or "")
			table.insert(lineas, "🚪  Escapar por la puerta principal")
			bPie.Text = "Pórtate como un NPC: anda tranquilo, mira obras, lee placas, siéntate (E). Que no te vean robar."
		end
		bObjetivos.Text = table.concat(lineas, "\n")
		botonEmpezar.Text = e.modo == "Solo" and "¡ADELANTE!" or "¡LISTO!"
		mostrar("Briefing")
		if e.segundos and e.segundos > 0 then
			task.spawn(function()
				for t = e.segundos, 1, -1 do
					if estado ~= "Briefing" then
						break
					end
					botonEmpezar.Text = ("¡LISTO!  (%d)"):format(t)
					task.wait(1)
				end
			end)
		end
	elseif e.tipo == "Inicio" then
		estado = "Jugando"
		miRol, miModo = e.rol, e.modo
		enCelda = false
		salidaPos = e.rol == "Ladron" and e.salida or nil
		celdaPos = e.celda
		prepararObjetivos(e.objetivos)
		barra.Visible = e.modo == "Solo"
		textoEstado.Visible = e.modo == "Solo"
		textoMotivo.Visible = e.modo == "Solo"
		textoEquipo.Visible = e.modo == "Equipos"
		mostrar("Jugando")
		camaraJuego()
		if e.rol == "Guardia" then
			avisar("Encuentra a los ladrones... sin detener inocentes", Color3.fromRGB(120, 170, 255))
		else
			avisar("Eres un visitante más... que no se note", ORO)
		end
	elseif e.tipo == "Atrapado" then
		enCelda = true
		avisar("🚨 ¡Te han detenido! Espera a que un compañero abra la celda", Color3.fromRGB(255, 90, 80))
	elseif e.tipo == "Liberado" then
		enCelda = false
		avisar("🔓 ¡Libre! Vuelve a mezclarte con la gente", ORO)
	elseif e.tipo == "Hueco" then
		avisar(e.texto, Color3.fromRGB(255, 120, 100))
		local m = marca(e.pos, Color3.fromRGB(255, 70, 60), "ROBO")
		table.insert(marcasHueco, m)
	elseif e.tipo == "Progreso" then
		accionRelleno.Size = UDim2.fromScale(e.valor, 1)
	elseif e.tipo == "Objetivo" then
		for _, o in ipairs(objetivos) do
			if o.id == e.id then
				o.hecho = true
			end
		end
		pintarObjetivos()
		accionRelleno.Size = UDim2.fromScale(0, 1)
		avisar(e.texto .. (e.todos and "  ¡Ahora escapa!" or ""), ORO)
	elseif e.tipo == "Aviso" then
		avisar(e.texto, Color3.fromRGB(255, 120, 100))
	elseif e.tipo == "Fin" then
		estado = "Fin"
		limpiarObjetivos()
		finTitulo.TextColor3 = e.gano and Color3.fromRGB(120, 230, 140) or Color3.fromRGB(255, 90, 80)
		if e.modo == "Solo" then
			finTitulo.Text = e.gano and "¡MISIÓN CUMPLIDA!" or (e.motivo == "Se acabó el tiempo" and "¡SE ACABÓ EL TIEMPO!"
				or "¡TE HAN PILLADO!")
			finSub.Text = e.gano and "Nadie sospechó nada... o casi." or (e.motivo or "")
			finDatos.Text = ("Tiempo: %d:%02d   ·   Sospecha máxima: %d%%   ·   Objetivos: %d/%d"):format(
				e.tiempo // 60, e.tiempo % 60, e.sospechaMax, e.hechos, e.total)
		else
			finTitulo.Text = e.ganador == "Ladrones" and "¡GANAN LOS LADRONES!" or "¡GANAN LOS GUARDIAS!"
			finSub.Text = (e.gano and "Tu equipo gana · " or "Tu equipo pierde · ") .. (e.motivo or "")
			finDatos.Text = ("Tiempo: %d:%02d   ·   Objetivos: %d/%d"):format(e.tiempo // 60, e.tiempo % 60, e.hechos, e.total)
		end
		mostrar("Fin")
	end
end)

botonJugar.MouseButton1Click:Connect(function()
	if estado == "Lobby" then
		Remotos.Jugar:FireServer("Museo")
		botonJugar.Text = "✓  APUNTADO"
	end
end)
botonComo.MouseButton1Click:Connect(function()
	panelComo.Visible = true
end)
cerrarComo.MouseButton1Click:Connect(function()
	panelComo.Visible = false
end)
botonEmpezar.MouseButton1Click:Connect(function()
	if estado == "Briefing" then
		Remotos.Empezar:FireServer()
		if miModo ~= "Solo" then
			bPie.Text = "Esperando al resto..."
		end
	end
end)
botonVolver.MouseButton1Click:Connect(function()
	if estado == "Fin" then
		Remotos.Volver:FireServer()
	end
end)

---------------------------------------------------------------------------
-- Barra de sospecha, estado y reloj
---------------------------------------------------------------------------
local ESTADOS = {
	Oculto = { "Nadie te está mirando", Color3.fromRGB(200, 200, 200) },
	Visto = { "👁  Un guardia te está mirando", Color3.fromRGB(255, 230, 120) },
	Observado = { "👁  Un guardia te está OBSERVANDO: actúa como un NPC", Color3.fromRGB(255, 200, 90) },
	Investigando = { "❓  Un guardia sospecha y te sigue con la mirada: actúa como un NPC", Color3.fromRGB(255, 190, 60) },
	Persecucion = { "❗  ¡Te persiguen! ¡Escóndete!", Color3.fromRGB(255, 80, 70) },
}
local VERDE, ROJO = Color3.fromRGB(80, 200, 90), Color3.fromRGB(230, 60, 50)
jugador:GetAttributeChangedSignal("Sospecha"):Connect(function()
	local s = jugador:GetAttribute("Sospecha") or 0
	TweenService:Create(relleno, TweenInfo.new(0.2), { Size = UDim2.fromScale(s / 100, 1),
		BackgroundColor3 = VERDE:Lerp(ROJO, s / 100) }):Play()
	textoBarra.Text = "SOSPECHA " .. s .. "%"
end)
jugador:GetAttributeChangedSignal("Estado"):Connect(function()
	local e = ESTADOS[jugador:GetAttribute("Estado") or "Oculto"] or ESTADOS.Oculto
	textoEstado.Text, textoEstado.TextColor3 = e[1], e[2]
end)
local function pintarMotivo()
	local m = jugador:GetAttribute("Motivo") or ""
	local visto = (jugador:GetAttribute("Estado") or "Oculto") ~= "Oculto"
	if m == "" then
		textoMotivo.Text = ""
	elseif visto then
		textoMotivo.Text, textoMotivo.TextColor3 = "⚠  " .. m, Color3.fromRGB(255, 110, 100)
	else
		textoMotivo.Text, textoMotivo.TextColor3 = "(nadie te ve)  " .. m, Color3.fromRGB(170, 170, 180)
	end
end
jugador:GetAttributeChangedSignal("Motivo"):Connect(pintarMotivo)
jugador:GetAttributeChangedSignal("Estado"):Connect(pintarMotivo)
local function pintarEquipo()
	local libres, total = jugador:GetAttribute("Libres") or 0, jugador:GetAttribute("Ladrones") or 0
	if miRol == "Guardia" then
		textoEquipo.Text = ("👮 Detenciones: %d   ·   Ladrones sueltos: %d/%d"):format(jugador:GetAttribute("Cargas") or 0,
			libres, total)
		textoEquipo.TextColor3 = Color3.fromRGB(150, 190, 255)
	elseif enCelda then
		textoEquipo.Text = "🚨 EN LA CELDA · un compañero puede abrirla desde fuera (E)"
		textoEquipo.TextColor3 = Color3.fromRGB(255, 110, 100)
	else
		textoEquipo.Text = ("🕵 Ladrones libres: %d/%d"):format(libres, total)
		textoEquipo.TextColor3 = ORO
	end
end
jugador:GetAttributeChangedSignal("Libres"):Connect(pintarEquipo)
jugador:GetAttributeChangedSignal("Cargas"):Connect(pintarEquipo)
jugador:GetAttributeChangedSignal("Restante"):Connect(function()
	pintarEquipo()
	local r = jugador:GetAttribute("Restante") or 0
	reloj.Text = ("⏱ %d:%02d"):format(r // 60, r % 60)
	reloj.TextColor3 = r <= 60 and Color3.fromRGB(255, 100, 90) or BLANCO
end)

-- Asientos del museo (para el aviso de "Sentarte")
local asientos = {}
task.spawn(function()
	for _, d in ipairs(workspace:WaitForChild("Museo"):GetDescendants()) do
		if d:IsA("Seat") then
			table.insert(asientos, d)
		end
	end
end)
local function asientoCerca(pos)
	for _, a in ipairs(asientos) do
		if not a.Occupant and (a.Position - pos).Magnitude < Config.DISTANCIA_ASIENTO then
			return a
		end
	end
	return nil
end
local sentadoDesde, ultimoLevantar = 0, 0
local function vigilarSentado(char)
	local hum = char:WaitForChild("Humanoid")
	hum.Seated:Connect(function(activo)
		if activo then
			sentadoDesde = os.clock()
		end
	end)
end
jugador.CharacterAdded:Connect(vigilarSentado)
if jugador.Character then
	task.spawn(vigilarSentado, jugador.Character)
end

-- Guardias: ¿hay alguien delante a quien detener?
local function alguienDelante(root)
	local function cerca(otro)
		local h = otro.Position - root.Position
		local plano = Vector3.new(h.X, 0, h.Z)
		return h.Magnitude < Config.DISTANCIA_DETENER and (h.Magnitude < 2.5 or root.CFrame.LookVector:Dot(plano.Unit) > 0.3)
	end
	local npcs = workspace:FindFirstChild("NPCs")
	if npcs then
		for _, m in ipairs(npcs:GetChildren()) do
			local r = m:FindFirstChild("HumanoidRootPart")
			if r and cerca(r) then
				return true
			end
		end
	end
	for _, p in ipairs(Players:GetPlayers()) do
		local r = p ~= jugador and p.Character and p.Character:FindFirstChild("HumanoidRootPart")
		if r and p:GetAttribute("Rol") == "Ladron" and cerca(r) then
			return true
		end
	end
	return false
end

-- Aviso de acción y distancia a las marcas
RunService.RenderStepped:Connect(function()
	if estado ~= "Jugando" then
		accion.Visible = false
		return
	end
	local char = jugador.Character
	local root = char and char:FindFirstChild("HumanoidRootPart")
	if not root then
		return
	end
	local hum = char:FindFirstChildOfClass("Humanoid")
	if enCelda then
		accion.Visible = false
		return
	end
	if miRol == "Guardia" then
		local alguien = alguienDelante(root)
		accion.Visible = alguien
		accionFondo.Visible = false
		accionTexto.Text = "[E] o clic: DETENER"
		return
	end
	-- Sentado: moverte te levanta
	if hum and hum.Sit then
		if hum.MoveDirection.Magnitude > 0.5 and os.clock() - sentadoDesde > 0.6 and os.clock() - ultimoLevantar > 0.5 then
			ultimoLevantar = os.clock()
			Remotos.Levantarse:FireServer()
		end
		accion.Visible = true
		accionFondo.Visible = false
		accionTexto.Text = "[E] o muévete para LEVANTARTE"
		return
	end
	local cerca = nil
	for _, o in ipairs(objetivos) do
		if not o.hecho and (o.pos - root.Position).Magnitude <= Config.DISTANCIA_ACCION then
			cerca = o
		end
	end
	if cerca then
		accion.Visible = true
		accionFondo.Visible = true
		accionTexto.Text = "Mantén  [E]  para " .. VERBO[cerca.accion]
		return
	end
	local libres, total = jugador:GetAttribute("Libres") or 0, jugador:GetAttribute("Ladrones") or 0
	if miModo == "Equipos" and celdaPos and libres < total and (celdaPos - root.Position).Magnitude <= Config.DISTANCIA_CELDA then
		accion.Visible = true
		accionFondo.Visible = true
		accionTexto.Text = "Mantén  [E]  para ABRIR LA CELDA"
		return
	end
	local asiento = asientoCerca(root.Position)
	accion.Visible = asiento ~= nil
	accionFondo.Visible = false
	if asiento then
		accionTexto.Text = "[E]  SENTARTE"
	end
end)

---------------------------------------------------------------------------
-- Controles (teclado y botones en móvil)
---------------------------------------------------------------------------
local function humanoide()
	local char = jugador.Character
	return char and char:FindFirstChildOfClass("Humanoid")
end

ContextActionService:BindAction("Correr", function(_, st)
	local hum = humanoide()
	if hum and estado == "Jugando" then
		hum.WalkSpeed = st == Enum.UserInputState.Begin and Config.VELOCIDAD_CORRER or Config.VELOCIDAD_ANDAR
	end
	return Enum.ContextActionResult.Sink
end, true, Enum.KeyCode.LeftShift, Enum.KeyCode.ButtonL3)
ContextActionService:SetTitle("Correr", "Correr")

ContextActionService:BindAction("Accion", function(_, st)
	if estado == "Jugando" and miRol == "Guardia" then
		if st == Enum.UserInputState.Begin then
			Remotos.Detener:FireServer()
		end
	elseif estado == "Jugando" then
		Remotos.Accion:FireServer(st == Enum.UserInputState.Begin)
	end
	return Enum.ContextActionResult.Sink
end, true, Enum.KeyCode.E, Enum.KeyCode.ButtonX)
ContextActionService:SetTitle("Accion", "E")

UserInputService.InputBegan:Connect(function(input, procesado)
	if not procesado and input.UserInputType == Enum.UserInputType.MouseButton1 and estado == "Jugando" and miRol == "Guardia" then
		Remotos.Detener:FireServer()
	end
end)

local pistas = {}
jugador.CharacterAdded:Connect(function()
	pistas = {}
end)
local GESTOS = { [Enum.KeyCode.One] = "rbxassetid://507770453", [Enum.KeyCode.Two] = "rbxassetid://507770239" }
ContextActionService:BindAction("Gesto", function(_, st, input)
	if st ~= Enum.UserInputState.Begin then
		return Enum.ContextActionResult.Pass
	end
	local hum = humanoide()
	local animator = hum and hum:FindFirstChildOfClass("Animator")
	if not animator then
		return Enum.ContextActionResult.Pass
	end
	local pista = pistas[input.KeyCode]
	if not pista then
		pista = animator:LoadAnimation(nuevo("Animation", { AnimationId = GESTOS[input.KeyCode] }))
		pista.Priority = Enum.AnimationPriority.Action
		pistas[input.KeyCode] = pista
	end
	pista:Play()
	return Enum.ContextActionResult.Sink
end, false, Enum.KeyCode.One, Enum.KeyCode.Two)

mostrar("Lobby")
camaraCine()
