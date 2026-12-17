-- kit.luau: piezas para construir los escenarios.
-- Se ejecuta con Lune al generar el .rbxl (no va dentro del juego).
-- OJO: en Lune hay que colocar las piezas con CFrame (Position no funciona).

local K = {}

---------------------------------------------------------------------------
-- Azar con semilla (para que el museo salga siempre igual)
---------------------------------------------------------------------------
local semilla = 20261217
function K.semilla(n)
	semilla = n
end
local function siguiente()
	semilla = (semilla * 1103515245 + 12345) % 2147483648
	return semilla / 2147483648
end
function K.real(a, b)
	return a + siguiente() * (b - a)
end
function K.entero(a, b)
	return a + math.floor(siguiente() * (b - a + 1))
end
function K.elegir(t)
	return t[K.entero(1, #t)]
end
function K.rgb(r, g, b)
	return Color3.fromRGB(r, g, b)
end

local M = Enum.Material
K.M = M

---------------------------------------------------------------------------
-- Piezas básicas
---------------------------------------------------------------------------
function K.modelo(padre, nombre)
	local m = Instance.new("Model")
	m.Name = nombre
	m.Parent = padre
	return m
end

function K.carpeta(padre, nombre)
	local f = Instance.new("Folder")
	f.Name = nombre
	f.Parent = padre
	return f
end

function K.parte(padre, nombre, cf, tam, color, material, props)
	local clase = (props and props.Clase) or "Part"
	local p = Instance.new(clase)
	p.Name = nombre
	p.Anchored = true
	p.Size = tam
	p.CFrame = cf
	p.Color = color
	p.Material = material or M.SmoothPlastic
	p.TopSurface = Enum.SurfaceType.Smooth
	p.BottomSurface = Enum.SurfaceType.Smooth
	if props then
		for k, v in pairs(props) do
			if k ~= "Clase" then
				p[k] = v
			end
		end
	end
	p.Parent = padre
	return p
end

-- Caja alineada con los ejes, dada por sus esquinas
function K.caja(padre, nombre, x1, y1, z1, x2, y2, z2, color, material, props)
	local a = Vector3.new(math.min(x1, x2), math.min(y1, y2), math.min(z1, z2))
	local b = Vector3.new(math.max(x1, x2), math.max(y1, y2), math.max(z1, z2))
	return K.parte(padre, nombre, CFrame.new((a + b) / 2), b - a, color, material, props)
end

-- Cilindro vertical (en Roblox el eje del cilindro es X: lo giramos)
function K.cilindro(padre, nombre, centro, alto, diametro, color, material, props)
	props = props or {}
	props.Shape = Enum.PartType.Cylinder
	return K.parte(padre, nombre, CFrame.new(centro) * CFrame.Angles(0, 0, math.pi / 2),
		Vector3.new(alto, diametro, diametro), color, material, props)
end

function K.bola(padre, nombre, centro, diametro, color, material, props)
	props = props or {}
	props.Shape = Enum.PartType.Ball
	return K.parte(padre, nombre, CFrame.new(centro), Vector3.new(diametro, diametro, diametro), color, material, props)
end

-- Barra entre dos puntos
function K.barra(padre, nombre, a, b, grosor, color, material, props)
	local largo = (b - a).Magnitude
	return K.parte(padre, nombre, CFrame.lookAt((a + b) / 2, b), Vector3.new(grosor, grosor, largo), color, material, props)
end

function K.invisible(padre, nombre, cf, tam)
	return K.parte(padre, nombre, cf, tam, K.rgb(255, 255, 255), M.SmoothPlastic, {
		Transparency = 1, CanCollide = false, CanQuery = false, CanTouch = false,
	})
end

---------------------------------------------------------------------------
-- Luces
---------------------------------------------------------------------------
function K.luz(parte, brillo, rango, color, sombras)
	local l = Instance.new("PointLight")
	l.Brightness = brillo
	l.Range = rango
	l.Color = color or K.rgb(255, 240, 220)
	l.Shadows = sombras or false
	l.Parent = parte
	return l
end

function K.foco(parte, cara, angulo, brillo, rango, color, sombras)
	local l = Instance.new("SpotLight")
	l.Face = cara
	l.Angle = angulo
	l.Brightness = brillo
	l.Range = rango
	l.Color = color or K.rgb(255, 240, 220)
	l.Shadows = sombras or false
	l.Parent = parte
	return l
end

---------------------------------------------------------------------------
-- Textos sobre superficies
---------------------------------------------------------------------------
local function superficie(parte, ppu, influencia)
	local gui = Instance.new("SurfaceGui")
	gui.Face = Enum.NormalId.Front
	gui.SizingMode = Enum.SurfaceGuiSizingMode.PixelsPerStud
	gui.PixelsPerStud = ppu or 40
	gui.LightInfluence = influencia or 1
	gui.Parent = parte
	return gui
end
K.superficie = superficie

function K.texto(gui, texto, props)
	local t = Instance.new("TextLabel")
	t.Size = UDim2.fromScale(1, 1)
	t.BackgroundTransparency = 1
	t.TextScaled = true
	t.FontFace = Font.fromEnum(Enum.Font.GothamBold)
	t.TextColor3 = K.rgb(255, 255, 255)
	t.Text = texto
	if props then
		for k, v in pairs(props) do
			t[k] = v
		end
	end
	t.Parent = gui
	return t
end

-- Cartel: la cara visible mira hacia 'haciaDonde'
function K.cartel(padre, texto, centro, haciaDonde, tam, fondo, colorTexto, fuente, props)
	local p = K.parte(padre, "Cartel", CFrame.lookAt(centro, centro + haciaDonde), tam, fondo or K.rgb(30, 30, 30),
		M.SmoothPlastic, props)
	local gui = superficie(p, 50, 0.4)
	local t = K.texto(gui, texto, {
		TextColor3 = colorTexto or K.rgb(255, 255, 255),
		FontFace = Font.fromEnum(fuente or Enum.Font.GothamBold),
	})
	local pad = Instance.new("UIPadding")
	pad.PaddingLeft, pad.PaddingRight = UDim.new(0.06, 0), UDim.new(0.06, 0)
	pad.PaddingTop, pad.PaddingBottom = UDim.new(0.1, 0), UDim.new(0.1, 0)
	pad.Parent = gui
	return p, t
end

---------------------------------------------------------------------------
-- Arte generado (cuadros hechos con marcos de interfaz)
---------------------------------------------------------------------------
local function rect(gui, x, y, w, h, color, props)
	local f = Instance.new("Frame")
	f.BorderSizePixel = 0
	f.AnchorPoint = Vector2.new(0.5, 0.5)
	f.Position = UDim2.fromScale(x, y)
	f.Size = UDim2.fromScale(w, h)
	f.BackgroundColor3 = color
	if props then
		for k, v in pairs(props) do
			if k ~= "Redondo" and k ~= "Degradado" then
				f[k] = v
			end
		end
		if props.Redondo then
			local c = Instance.new("UICorner")
			c.CornerRadius = UDim.new(props.Redondo, 0)
			c.Parent = f
		end
		if props.Degradado then
			local g = Instance.new("UIGradient")
			g.Color = ColorSequence.new(props.Degradado[1], props.Degradado[2])
			g.Rotation = props.Degradado[3] or 90
			g.Parent = f
		end
	end
	f.Parent = gui
	return f
end

local PALETA_VIVA = {
	K.rgb(214, 48, 49), K.rgb(253, 203, 110), K.rgb(9, 132, 227), K.rgb(0, 184, 148),
	K.rgb(108, 92, 231), K.rgb(225, 112, 85), K.rgb(45, 52, 54), K.rgb(250, 177, 160),
}
local PIELES_ARTE = { K.rgb(240, 200, 165), K.rgb(210, 160, 120), K.rgb(160, 110, 75), K.rgb(110, 70, 45) }

local ESTILOS = {}

function ESTILOS.paisaje(g)
	local cielo1 = K.elegir({ K.rgb(120, 180, 230), K.rgb(250, 170, 110), K.rgb(170, 140, 200) })
	rect(g, 0.5, 0.5, 1, 1, K.rgb(255, 255, 255), { Degradado = { cielo1, K.rgb(250, 235, 200) } })
	rect(g, K.real(0.2, 0.8), K.real(0.15, 0.35), 0.16, 0.16 * 1.3, K.rgb(255, 230, 150), { Redondo = 0.5 })
	for i = 1, 3 do
		local tono = 90 - i * 20
		rect(g, K.real(0.1, 0.9), 0.75, 0.7, 0.7, K.rgb(tono, tono + 30, tono + 50), { Rotation = 45, ZIndex = i + 1 })
	end
	rect(g, 0.5, 0.92, 1, 0.3, K.rgb(70, 120, 60), { ZIndex = 6, Degradado = { K.rgb(90, 140, 70), K.rgb(50, 90, 45) } })
	rect(g, K.real(0.3, 0.7), 0.88, 0.4, 0.08, K.rgb(100, 160, 210), { ZIndex = 7, Redondo = 0.5 })
end

function ESTILOS.noche(g)
	rect(g, 0.5, 0.5, 1, 1, K.rgb(255, 255, 255), { Degradado = { K.rgb(15, 20, 60), K.rgb(60, 70, 130) } })
	rect(g, K.real(0.6, 0.85), 0.22, 0.15, 0.2, K.rgb(250, 245, 210), { Redondo = 0.5 })
	for _ = 1, 14 do
		rect(g, K.real(0.02, 0.98), K.real(0.02, 0.55), 0.012, 0.016, K.rgb(255, 255, 230), { Redondo = 0.5 })
	end
	rect(g, 0.25, 1.05, 0.9, 0.6, K.rgb(20, 30, 40), { Redondo = 0.5, ZIndex = 3 })
	rect(g, 0.8, 1.1, 0.9, 0.6, K.rgb(30, 40, 55), { Redondo = 0.5, ZIndex = 2 })
	rect(g, K.real(0.2, 0.4), 0.78, 0.04, 0.06, K.rgb(255, 210, 120), { ZIndex = 4 })
end

function ESTILOS.abstracto(g)
	rect(g, 0.5, 0.5, 1, 1, K.elegir({ K.rgb(240, 235, 220), K.rgb(30, 30, 35), K.rgb(230, 210, 170) }))
	for i = 1, K.entero(5, 9) do
		local c = K.elegir(PALETA_VIVA)
		local tipo = K.entero(1, 3)
		if tipo == 1 then
			local d = K.real(0.15, 0.4)
			rect(g, K.real(0.1, 0.9), K.real(0.1, 0.9), d, d * 1.3, c, { Redondo = 0.5, ZIndex = i })
		elseif tipo == 2 then
			rect(g, K.real(0.1, 0.9), K.real(0.1, 0.9), K.real(0.1, 0.5), K.real(0.1, 0.5), c,
				{ Rotation = K.real(-30, 30), ZIndex = i })
		else
			rect(g, K.real(0.2, 0.8), K.real(0.1, 0.9), K.real(0.5, 1), 0.025, c, { Rotation = K.real(-60, 60), ZIndex = i })
		end
	end
end

function ESTILOS.geometrico(g)
	rect(g, 0.5, 0.5, 1, 1, K.rgb(245, 242, 235))
	local xs = { 0, K.real(0.2, 0.4), K.real(0.55, 0.75), 1 }
	local ys = { 0, K.real(0.25, 0.45), K.real(0.6, 0.8), 1 }
	local colores = { K.rgb(200, 30, 35), K.rgb(25, 60, 160), K.rgb(245, 200, 40) }
	for i = 1, 3 do
		for j = 1, 3 do
			if K.real(0, 1) < 0.35 then
				rect(g, (xs[i] + xs[i + 1]) / 2, (ys[j] + ys[j + 1]) / 2, xs[i + 1] - xs[i], ys[j + 1] - ys[j],
					K.elegir(colores))
			end
		end
	end
	for i = 2, 3 do
		rect(g, xs[i], 0.5, 0.025, 1, K.rgb(20, 20, 20), { ZIndex = 3 })
		rect(g, 0.5, ys[i], 1, 0.025, K.rgb(20, 20, 20), { ZIndex = 3 })
	end
end

function ESTILOS.marina(g)
	rect(g, 0.5, 0.25, 1, 0.5, K.rgb(255, 255, 255), { Degradado = { K.rgb(255, 180, 120), K.rgb(255, 230, 190) } })
	rect(g, 0.5, 0.75, 1, 0.5, K.rgb(255, 255, 255), { Degradado = { K.rgb(60, 120, 170), K.rgb(20, 50, 90) } })
	rect(g, K.real(0.3, 0.7), 0.5, 0.2, 0.25, K.rgb(255, 150, 70), { Redondo = 0.5 })
	rect(g, 0.5, 0.505, 1, 0.012, K.rgb(255, 200, 150), { ZIndex = 3 })
	local bx = K.real(0.2, 0.8)
	rect(g, bx, 0.66, 0.18, 0.05, K.rgb(70, 40, 25), { ZIndex = 4 })
	rect(g, bx, 0.52, 0.13, 0.13 * 1.3, K.rgb(245, 240, 225), { Rotation = 45, ZIndex = 3 })
	rect(g, bx, 0.6, 0.008, 0.2, K.rgb(50, 30, 20), { ZIndex = 5 })
end

function ESTILOS.retrato(g)
	local fondo = K.elegir({ K.rgb(40, 50, 45), K.rgb(60, 40, 35), K.rgb(30, 35, 55) })
	rect(g, 0.5, 0.5, 1, 1, K.rgb(255, 255, 255), { Degradado = { fondo:Lerp(K.rgb(255, 255, 255), 0.15), fondo } })
	local piel = K.elegir(PIELES_ARTE)
	local pelo = K.elegir({ K.rgb(30, 20, 15), K.rgb(90, 60, 30), K.rgb(200, 170, 110), K.rgb(120, 40, 20) })
	local ropa = K.elegir({ K.rgb(20, 20, 25), K.rgb(110, 20, 30), K.rgb(30, 60, 90), K.rgb(60, 80, 50) })
	rect(g, 0.5, 1.0, 0.85, 0.55, ropa, { Redondo = 0.3, ZIndex = 2 })
	rect(g, 0.5, 0.68, 0.13, 0.15, piel:Lerp(K.rgb(0, 0, 0), 0.15), { ZIndex = 3 })
	rect(g, 0.5, 0.36, 0.42, 0.42, pelo, { Redondo = 0.5, ZIndex = 3 })
	rect(g, 0.5, 0.45, 0.32, 0.42, piel, { Redondo = 0.5, ZIndex = 4 })
	rect(g, 0.44, 0.43, 0.035, 0.025, K.rgb(30, 25, 20), { Redondo = 0.5, ZIndex = 5 })
	rect(g, 0.56, 0.43, 0.035, 0.025, K.rgb(30, 25, 20), { Redondo = 0.5, ZIndex = 5 })
	rect(g, 0.5, 0.56, 0.08, 0.015, K.rgb(150, 70, 70), { Redondo = 0.5, ZIndex = 5 })
end

function ESTILOS.bodegon(g)
	rect(g, 0.5, 0.5, 1, 1, K.rgb(255, 255, 255), { Degradado = { K.rgb(90, 60, 40), K.rgb(40, 25, 18) } })
	rect(g, 0.5, 0.85, 1, 0.3, K.rgb(120, 80, 50), { ZIndex = 2 })
	rect(g, 0.3, 0.55, 0.14, 0.4, K.elegir({ K.rgb(60, 90, 120), K.rgb(150, 60, 40) }), { Redondo = 0.3, ZIndex = 3 })
	rect(g, 0.62, 0.72, 0.4, 0.12, K.rgb(200, 190, 170), { Redondo = 0.5, ZIndex = 3 })
	local frutas = { K.rgb(200, 40, 40), K.rgb(240, 150, 30), K.rgb(120, 170, 50), K.rgb(110, 40, 90) }
	for i = 1, 4 do
		rect(g, 0.48 + i * 0.06, 0.64 + (i % 2) * 0.03, 0.1, 0.13, frutas[i], { Redondo = 0.5, ZIndex = 4 + (i % 2) })
	end
end

K.ESTILOS = { "paisaje", "noche", "abstracto", "geometrico", "marina", "retrato", "bodegon" }

function K.arte(lienzo, estilo)
	local gui = superficie(lienzo, 30, 0.6)
	gui.ClipsDescendants = true
	local marco = Instance.new("Frame")
	marco.Size = UDim2.fromScale(1, 1)
	marco.BackgroundTransparency = 1
	marco.ClipsDescendants = true
	marco.Parent = gui
	ESTILOS[estilo](marco)
	return gui
end

---------------------------------------------------------------------------
-- Puntos para el juego (los lee el servidor)
---------------------------------------------------------------------------
K.juego = nil -- carpetas de juego; se asignan desde construir.luau

function K.punto(tipo, pos, mirar, sala, asiento)
	local p = K.invisible(K.juego.Puntos, tipo, CFrame.new(pos + Vector3.new(0, 0.5, 0)), Vector3.new(1, 1, 1))
	p:SetAttribute("Tipo", tipo)
	p:SetAttribute("Mirar", mirar)
	p:SetAttribute("Sala", sala)
	if asiento then
		local o = Instance.new("ObjectValue")
		o.Name = "Asiento"
		o.Value = asiento
		o.Parent = p
	end
	return p
end

function K.zona(nombre, cf, tam)
	local z = K.parte(K.juego.Zonas, nombre, cf, tam, K.rgb(255, 40, 40), M.SmoothPlastic, {
		Transparency = 1, CanCollide = false, CanQuery = false, CanTouch = false,
	})
	return z
end

function K.objetivo(id, nombre, accion, tiempo, pos, sala, pieza)
	local p = K.invisible(K.juego.Objetivos, id, CFrame.new(pos), Vector3.new(1, 1, 1))
	p:SetAttribute("Nombre", nombre)
	p:SetAttribute("Accion", accion)
	p:SetAttribute("Tiempo", tiempo)
	p:SetAttribute("Sala", sala)
	if pieza then
		local o = Instance.new("ObjectValue")
		o.Name = "Pieza"
		o.Value = pieza
		o.Parent = p
	end
	return p
end

function K.ruta(nombre, puntos)
	local m = K.carpeta(K.juego.Rutas, nombre)
	for i, pos in ipairs(puntos) do
		K.invisible(m, tostring(i), CFrame.new(pos + Vector3.new(0, 0.5, 0)), Vector3.new(1, 1, 1))
	end
	return m
end

function K.marcador(nombre, cf)
	return K.invisible(K.juego.Marcadores, nombre, cf, Vector3.new(1, 1, 1))
end

---------------------------------------------------------------------------
-- Mobiliario y piezas de museo
---------------------------------------------------------------------------
local ORO = K.rgb(196, 160, 82)
local MADERA_OSCURA = K.rgb(70, 45, 30)
K.ORO, K.MADERA_OSCURA = ORO, MADERA_OSCURA

-- Cuadro colgado: 'centro' está en la superficie de la pared y 'normal' sale de ella.
function K.cuadro(padre, centro, normal, ancho, alto, estilo, titulo, autor, colorMarco)
	local m = K.modelo(padre, "Cuadro")
	local cf = CFrame.lookAt(centro + normal * 0.15, centro + normal * 2)
	local grueso = math.clamp(math.min(ancho, alto) * 0.08, 0.35, 0.8)
	colorMarco = colorMarco or ORO
	K.parte(m, "Fondo", cf, Vector3.new(ancho, alto, 0.3), K.rgb(20, 20, 20))
	local lienzo = K.parte(m, "Lienzo", cf * CFrame.new(0, 0, -0.1), Vector3.new(ancho - 0.05, alto - 0.05, 0.2),
		K.rgb(240, 240, 240))
	K.arte(lienzo, estilo or K.elegir(K.ESTILOS))
	for _, b in ipairs({
		{ 0, alto / 2 + grueso / 2, ancho + grueso * 2, grueso },
		{ 0, -alto / 2 - grueso / 2, ancho + grueso * 2, grueso },
		{ ancho / 2 + grueso / 2, 0, grueso, alto },
		{ -ancho / 2 - grueso / 2, 0, grueso, alto },
	}) do
		K.parte(m, "Marco", cf * CFrame.new(b[1], b[2], -0.2), Vector3.new(b[3], b[4], 0.7), colorMarco, M.Wood)
	end
	-- Lámpara de cuadro
	local lampara = K.parte(m, "LamparaCuadro", cf * CFrame.new(0, alto / 2 + grueso + 0.4, -0.9),
		Vector3.new(math.min(ancho * 0.6, 5), 0.25, 0.35), K.rgb(60, 55, 45), M.Metal)
	K.foco(lampara, Enum.NormalId.Bottom, 80, 1.3, 10, K.rgb(255, 235, 200))
	-- Placa con el título
	if titulo then
		local placa = K.parte(m, "Placa", cf * CFrame.new(ancho / 2 + grueso + 1.4, -alto / 2 + 0.4, -0.05),
			Vector3.new(1.8, 0.9, 0.1), K.rgb(240, 235, 225))
		local gui = superficie(placa, 80, 0.5)
		K.texto(gui, titulo .. "\n" .. (autor or ""), {
			TextColor3 = K.rgb(30, 30, 30), FontFace = Font.fromEnum(Enum.Font.Garamond),
		})
	end
	return m, lienzo
end

-- Sofá o banco: 'cf' en el suelo, mirando hacia donde mira quien se sienta.
function K.sofa(padre, cf, plazas, color, conRespaldo)
	local m = K.modelo(padre, conRespaldo and "Sofa" or "Banco")
	local w = plazas * 3
	local asientos = {}
	K.parte(m, "Base", cf * CFrame.new(0, 0.9, 0), Vector3.new(w, 1, 3), color:Lerp(K.rgb(0, 0, 0), 0.3), M.Fabric)
	for i = 1, plazas do
		local x = -w / 2 + 1.5 + (i - 1) * 3
		local s = K.parte(m, "Asiento", cf * CFrame.new(x, 1.75, 0), Vector3.new(2.9, 0.7, 2.8), color,
			conRespaldo and M.Fabric or M.Leather, { Clase = "Seat" })
		table.insert(asientos, s)
	end
	if conRespaldo then
		K.parte(m, "Respaldo", cf * CFrame.new(0, 3, 1.3), Vector3.new(w, 2.6, 0.7), color, M.Fabric)
		for _, sx in ipairs({ -1, 1 }) do
			K.parte(m, "Brazo", cf * CFrame.new(sx * (w / 2 + 0.4), 2.2, 0.1), Vector3.new(0.8, 1.8, 3.1), color, M.Fabric)
		end
	end
	for _, sx in ipairs({ -1, 1 }) do
		for _, sz in ipairs({ -1, 1 }) do
			K.parte(m, "Pata", cf * CFrame.new(sx * (w / 2 - 0.3), 0.2, sz * 1.2), Vector3.new(0.4, 0.4, 0.4),
				K.rgb(40, 30, 25), M.Wood)
		end
	end
	return m, asientos
end

function K.planta(padre, base, alto, tipoMaceta)
	local m = K.modelo(padre, "Planta")
	alto = alto or 5
	local maceta = tipoMaceta == "blanca" and K.rgb(235, 235, 230) or K.rgb(170, 90, 60)
	K.cilindro(m, "Maceta", base + Vector3.new(0, 1, 0), 2, 2.2, maceta, M.SmoothPlastic)
	K.cilindro(m, "Tierra", base + Vector3.new(0, 2.02, 0), 0.05, 2, K.rgb(60, 40, 25), M.Ground)
	K.barra(m, "Tallo", base + Vector3.new(0, 2, 0), base + Vector3.new(0, alto, 0), 0.25, K.rgb(80, 60, 35), M.Wood)
	local verdes = { K.rgb(60, 120, 55), K.rgb(45, 100, 45), K.rgb(80, 140, 60) }
	for i = 1, 5 do
		local a = i * 1.26
		local r = i == 5 and 0 or 0.8
		K.bola(m, "Hojas", base + Vector3.new(math.cos(a) * r, alto - 0.5 + (i == 5 and 0.8 or K.real(-0.5, 0.3)),
			math.sin(a) * r), K.real(1.8, 2.6), K.elegir(verdes), M.Grass, { CanCollide = false })
	end
	return m
end

function K.columna(padre, base, alto, diametro, color, material)
	local m = K.modelo(padre, "Columna")
	color = color or K.rgb(235, 230, 220)
	material = material or M.Marble
	K.parte(m, "Basa", CFrame.new(base + Vector3.new(0, 0.5, 0)), Vector3.new(diametro + 1, 1, diametro + 1), color, material)
	K.cilindro(m, "Fuste", base + Vector3.new(0, alto / 2, 0), alto - 2, diametro, color, material)
	K.parte(m, "Capitel", CFrame.new(base + Vector3.new(0, alto - 0.5, 0)), Vector3.new(diametro + 1.2, 1, diametro + 1.2),
		color, material)
	return m
end

-- Postes con cordón. La barrera invisible impide pasar sin saltar.
function K.valla(padre, a, b)
	local m = K.modelo(padre, "Valla")
	local suelo = a.Y
	local pa, pb = a + Vector3.new(0, 2.6, 0), b + Vector3.new(0, 2.6, 0)
	K.barra(m, "Cordon", pa, pb, 0.25, K.rgb(150, 20, 35), M.Fabric, { CanCollide = false })
	local largo = (b - a).Magnitude
	local n = math.max(1, math.floor(largo / 5))
	for i = 0, n do
		local q = a:Lerp(b, i / n)
		K.cilindro(m, "Poste", q + Vector3.new(0, 1.5, 0), 3, 0.35, ORO, M.Metal, { CanCollide = false })
		K.cilindro(m, "Pie", q + Vector3.new(0, 0.1, 0), 0.2, 1, ORO, M.Metal, { CanCollide = false })
	end
	K.parte(m, "Barrera", CFrame.lookAt((a + b) / 2 + Vector3.new(0, 1.6, 0), (b + Vector3.new(0, 1.6, 0))),
		Vector3.new(0.4, 3.2, largo), K.rgb(255, 255, 255), M.SmoothPlastic, { Transparency = 1 })
	return m
end

-- Vitrina: devuelve el CFrame de la superficie donde va la pieza expuesta
function K.vitrina(padre, cfSuelo, w, d, alto)
	local m = K.modelo(padre, "Vitrina")
	K.parte(m, "Peana", cfSuelo * CFrame.new(0, 1.6, 0), Vector3.new(w, 3.2, d), K.rgb(30, 30, 35), M.SmoothPlastic)
	K.parte(m, "Remate", cfSuelo * CFrame.new(0, 3.25, 0), Vector3.new(w + 0.2, 0.1, d + 0.2), ORO, M.Metal)
	K.parte(m, "Cristal", cfSuelo * CFrame.new(0, 3.3 + alto / 2, 0), Vector3.new(w - 0.1, alto, d - 0.1),
		K.rgb(200, 230, 240), M.Glass, { Transparency = 0.75 })
	local techo = K.parte(m, "TapaLuz", cfSuelo * CFrame.new(0, 3.3 + alto + 0.1, 0), Vector3.new(w, 0.2, d),
		K.rgb(30, 30, 35), M.SmoothPlastic)
	K.foco(techo, Enum.NormalId.Bottom, 70, 2, alto + 2, K.rgb(255, 245, 230))
	return m, cfSuelo * CFrame.new(0, 3.3, 0)
end

function K.peana(padre, cfSuelo, w, alto, color)
	return K.parte(padre, "Peana", cfSuelo * CFrame.new(0, alto / 2, 0), Vector3.new(w, alto, w),
		color or K.rgb(245, 245, 245), M.SmoothPlastic)
end

function K.busto(padre, cfSuelo, color)
	local m = K.modelo(padre, "Busto")
	color = color or K.rgb(235, 232, 225)
	K.peana(m, cfSuelo, 2.6, 4, K.rgb(60, 60, 65))
	K.parte(m, "Hombros", cfSuelo * CFrame.new(0, 4.7, 0), Vector3.new(2.6, 1.4, 1.3), color, M.Marble)
	K.cilindro(m, "Cuello", (cfSuelo * CFrame.new(0, 5.6, 0)).Position, 0.8, 0.8, color, M.Marble)
	K.bola(m, "Cabeza", (cfSuelo * CFrame.new(0, 6.6, 0)).Position, 1.6, color, M.Marble)
	K.parte(m, "Nariz", cfSuelo * CFrame.new(0, 6.6, -0.8), Vector3.new(0.25, 0.45, 0.3), color, M.Marble)
	return m
end

function K.esculturaAbstracta(padre, cfSuelo, color, material)
	local m = K.modelo(padre, "Escultura")
	K.peana(m, cfSuelo, 3.2, 3)
	local y = 3
	for i = 1, K.entero(3, 5) do
		local t = K.real(1, 2.2)
		if K.real(0, 1) < 0.5 then
			K.bola(m, "Pieza", (cfSuelo * CFrame.new(0, y + t / 2, 0)).Position, t, color, material)
		else
			K.parte(m, "Pieza", cfSuelo * CFrame.new(0, y + t / 2, 0) * CFrame.Angles(K.real(0, 1), K.real(0, 3), K.real(0, 1)),
				Vector3.new(t, t, t), color, material)
		end
		y += t * 0.85
	end
	return m
end

function K.aro(padre, centro, radio, grosor, color, material, rotacion)
	local m = K.modelo(padre, "Aro")
	local n = 16
	for i = 1, n do
		local a1, a2 = (i - 1) / n * math.pi * 2, i / n * math.pi * 2
		local p1 = Vector3.new(math.cos(a1) * radio, math.sin(a1) * radio, 0)
		local p2 = Vector3.new(math.cos(a2) * radio, math.sin(a2) * radio, 0)
		local base = CFrame.new(centro) * (rotacion or CFrame.new())
		K.barra(m, "Tramo", (base * CFrame.new(p1)).Position, (base * CFrame.new(p2)).Position, grosor, color, material)
	end
	return m
end

function K.alfombra(padre, x1, z1, x2, z2, suelo, color, borde)
	K.caja(padre, "Alfombra", x1, suelo, z1, x2, suelo + 0.08, z2, borde or color, M.Fabric, { CanCollide = false })
	K.caja(padre, "Alfombra", x1 + 1, suelo, z1 + 1, x2 - 1, suelo + 0.1, z2 - 1, color, M.Fabric, { CanCollide = false })
end

function K.mesaCafe(padre, base, sillas, colorSilla)
	local m = K.modelo(padre, "Mesa")
	K.cilindro(m, "Tablero", base + Vector3.new(0, 3, 0), 0.2, 3.6, K.rgb(240, 240, 235), M.Marble)
	K.cilindro(m, "Pie", base + Vector3.new(0, 1.5, 0), 3, 0.3, K.rgb(40, 40, 40), M.Metal)
	K.cilindro(m, "PieBase", base + Vector3.new(0, 0.1, 0), 0.2, 1.6, K.rgb(40, 40, 40), M.Metal)
	local asientos = {}
	for i = 1, sillas do
		local a = (i - 1) / sillas * math.pi * 2 + 0.4
		local pos = base + Vector3.new(math.cos(a) * 3, 0, math.sin(a) * 3)
		local cf = CFrame.lookAt(pos, Vector3.new(base.X, pos.Y, base.Z))
		local s = K.parte(m, "Silla", cf * CFrame.new(0, 1.8, 0), Vector3.new(2, 0.4, 2), colorSilla, M.Wood, { Clase = "Seat" })
		K.parte(m, "Respaldo", cf * CFrame.new(0, 3.1, 0.9), Vector3.new(2, 2.2, 0.25), colorSilla, M.Wood)
		K.parte(m, "Patas", cf * CFrame.new(0, 0.8, 0), Vector3.new(1.6, 1.6, 1.6), K.rgb(40, 40, 40), M.Metal,
			{ Transparency = 0 })
		table.insert(asientos, s)
	end
	return m, asientos
end

function K.lamparaTecho(padre, pos, brillo, rango)
	local p = K.parte(padre, "LuzTecho", CFrame.new(pos), Vector3.new(4, 0.3, 4), K.rgb(255, 250, 240), M.Neon)
	K.luz(p, brillo or 0.9, rango or 32, K.rgb(255, 240, 215), false)
	return p
end

function K.arana(padre, pos)
	local m = K.modelo(padre, "Lampara")
	K.barra(m, "Cadena", pos, pos + Vector3.new(0, 4, 0), 0.2, ORO, M.Metal)
	K.cilindro(m, "Cuerpo", pos, 0.6, 3, ORO, M.Metal)
	for i = 1, 8 do
		local a = i / 8 * math.pi * 2
		local q = pos + Vector3.new(math.cos(a) * 3, -0.5, math.sin(a) * 3)
		K.barra(m, "Brazo", pos, q, 0.2, ORO, M.Metal)
		K.bola(m, "Bombilla", q + Vector3.new(0, 0.5, 0), 0.6, K.rgb(255, 240, 200), M.Neon)
	end
	local nucleo = K.bola(m, "Nucleo", pos - Vector3.new(0, 0.8, 0), 1.2, K.rgb(255, 245, 220), M.Neon)
	K.luz(nucleo, 1.6, 40, K.rgb(255, 230, 190), true)
	return m
end

-- Cámara de seguridad: la cabeza gira en el juego
function K.camaraSeguridad(pos, mirar, sala, barrido)
	local m = K.modelo(K.juego.Camaras, "Camara")
	local cf = CFrame.lookAt(pos, Vector3.new(mirar.X, pos.Y, mirar.Z))
	K.parte(m, "Soporte", cf * CFrame.new(0, 0.6, 0.8), Vector3.new(0.3, 1.2, 0.3), K.rgb(220, 220, 220), M.Metal)
	local cab = K.parte(m, "Cabeza", cf * CFrame.Angles(math.rad(-25), 0, 0), Vector3.new(0.9, 0.8, 1.8),
		K.rgb(235, 235, 235), M.SmoothPlastic)
	K.parte(m, "Lente", cf * CFrame.Angles(math.rad(-25), 0, 0) * CFrame.new(0, 0, -0.95), Vector3.new(0.6, 0.6, 0.1),
		K.rgb(15, 15, 20), M.Glass)
	K.parte(m, "Led", cf * CFrame.Angles(math.rad(-25), 0, 0) * CFrame.new(0.3, 0.3, -0.9), Vector3.new(0.15, 0.15, 0.1),
		K.rgb(255, 30, 30), M.Neon)
	m:SetAttribute("Sala", sala)
	m:SetAttribute("Barrido", barrido or 60)
	return m
end

function K.piramide(padre, base, lado, niveles, color)
	local m = K.modelo(padre, "Piramide")
	local h = lado / niveles * 0.6
	for i = 0, niveles - 1 do
		local l = lado * (1 - i / niveles)
		K.parte(m, "Nivel", CFrame.new(base + Vector3.new(0, h * i + h / 2, 0)), Vector3.new(l, h, l), color, M.Sandstone)
	end
	return m
end

function K.obelisco(padre, base, alto, color)
	local m = K.modelo(padre, "Obelisco")
	K.parte(m, "Base", CFrame.new(base + Vector3.new(0, 0.5, 0)), Vector3.new(3, 1, 3), color, M.Sandstone)
	local n = 5
	for i = 0, n - 1 do
		local w = 1.8 - i * 0.2
		K.parte(m, "Tramo", CFrame.new(base + Vector3.new(0, 1 + (i + 0.5) * alto / n, 0)), Vector3.new(w, alto / n, w),
			color, M.Sandstone)
	end
	K.parte(m, "Punta", CFrame.new(base + Vector3.new(0, 1 + alto + 0.4, 0)) * CFrame.Angles(math.rad(45), 0, math.rad(45)),
		Vector3.new(0.8, 0.8, 0.8), ORO, M.Metal)
	return m
end

function K.sarcofago(padre, cf)
	local m = K.modelo(padre, "Sarcofago")
	local azul = K.rgb(30, 60, 140)
	K.parte(m, "Caja", cf * CFrame.new(0, 0.7, 0), Vector3.new(2.6, 1.4, 6.5), ORO, M.Metal)
	K.parte(m, "Tapa", cf * CFrame.new(0, 1.6, 0), Vector3.new(2.4, 0.5, 6.3), ORO, M.Metal)
	for i = 0, 6 do
		K.parte(m, "Franja", cf * CFrame.new(0, 1.9, -1 + i * 0.55), Vector3.new(2.2, 0.1, 0.25), azul, M.SmoothPlastic)
	end
	K.parte(m, "Rostro", cf * CFrame.new(0, 2.05, -2.4), Vector3.new(1.4, 0.4, 1.3), ORO:Lerp(K.rgb(255, 230, 150), 0.3), M.Metal)
	K.parte(m, "Tocado", cf * CFrame.new(0, 2, -2.1), Vector3.new(2.2, 0.3, 1.8), azul, M.SmoothPlastic)
	return m
end

function K.estatuaFaraon(padre, cfSuelo, alto, color)
	local m = K.modelo(padre, "Estatua")
	local e = alto / 10
	K.parte(m, "Pedestal", cfSuelo * CFrame.new(0, e, 0), Vector3.new(4 * e, 2 * e, 4 * e), color, M.Sandstone)
	K.parte(m, "Piernas", cfSuelo * CFrame.new(0, 3.5 * e, 0), Vector3.new(2.4 * e, 3 * e, 1.8 * e), color, M.Sandstone)
	K.parte(m, "Cuerpo", cfSuelo * CFrame.new(0, 6.25 * e, 0), Vector3.new(2.8 * e, 2.5 * e, 1.6 * e), color, M.Sandstone)
	K.parte(m, "Cabeza", cfSuelo * CFrame.new(0, 8.2 * e, 0), Vector3.new(1.3 * e, 1.4 * e, 1.3 * e), color, M.Sandstone)
	K.parte(m, "Tocado", cfSuelo * CFrame.new(0, 8.2 * e, 0.2 * e), Vector3.new(2.2 * e, 1.7 * e, 1.1 * e),
		color:Lerp(K.rgb(40, 60, 120), 0.4), M.Sandstone)
	K.parte(m, "Corona", cfSuelo * CFrame.new(0, 9.3 * e, 0), Vector3.new(1 * e, 1 * e, 1 * e), ORO, M.Metal)
	return m
end

function K.dinosaurio(padre, cf)
	local m = K.modelo(padre, "Dinosaurio")
	local hueso = K.rgb(232, 222, 196)
	local function H(a, b, g)
		K.barra(m, "Hueso", (cf * CFrame.new(a)).Position, (cf * CFrame.new(b)).Position, g, hueso, M.Slate)
	end
	local function B(p, d)
		K.bola(m, "Vertebra", (cf * CFrame.new(p)).Position, d, hueso, M.Slate)
	end
	local espina = {
		Vector3.new(0, 6, 26), Vector3.new(0, 7.5, 22), Vector3.new(0, 9.5, 18), Vector3.new(0, 11.5, 14),
		Vector3.new(0, 13, 10), Vector3.new(0, 13.8, 6), Vector3.new(0, 14, 2), Vector3.new(0, 13.6, -2),
		Vector3.new(0, 13.2, -5), Vector3.new(0, 14.6, -8), Vector3.new(0, 16.4, -10.5), Vector3.new(0, 17.6, -12.5),
	}
	for i = 1, #espina - 1 do
		local g = 0.5 + math.min(i, 7) * 0.1
		H(espina[i], espina[i + 1], g)
		B(espina[i], g + 0.5)
	end
	for _, i in ipairs({ 6, 7, 8, 9 }) do
		local p = espina[i]
		for _, s in ipairs({ -1, 1 }) do
			local a = p + Vector3.new(s * 2.2, -1.2, 0)
			local b = p + Vector3.new(s * 2.8, -4.2, 0.5)
			local c = p + Vector3.new(s * 1.4, -6.4, 1)
			H(p, a, 0.35); H(a, b, 0.35); H(b, c, 0.3)
		end
	end
	K.parte(m, "Cadera", cf * CFrame.new(0, 12.8, 10), Vector3.new(3.4, 2, 3.6), hueso, M.Slate)
	for _, s in ipairs({ -1, 1 }) do
		local cad = Vector3.new(s * 1.7, 12.4, 10)
		local rod = Vector3.new(s * 2.1, 7.4, 7.5)
		local tob = Vector3.new(s * 1.9, 2.6, 11)
		local pie = Vector3.new(s * 1.9, 0.6, 7.5)
		H(cad, rod, 1.1); H(rod, tob, 0.8); H(tob, pie, 0.6)
		for _, dx in ipairs({ -0.6, 0, 0.6 }) do
			H(pie, pie + Vector3.new(dx, -0.3, -1.6), 0.25)
		end
		local hom = Vector3.new(s * 1.6, 12, -5)
		local cod = Vector3.new(s * 2.2, 10, -6.5)
		H(hom, cod, 0.4); H(cod, cod + Vector3.new(0, -0.8, -1.6), 0.3)
	end
	K.parte(m, "Craneo", cf * CFrame.new(0, 18.2, -15), Vector3.new(2.6, 2.8, 5.4), hueso, M.Slate)
	K.parte(m, "Mandibula", cf * CFrame.new(0, 16.7, -15.4), Vector3.new(2.1, 0.8, 4.6), hueso, M.Slate)
	for _, s in ipairs({ -1, 1 }) do
		K.parte(m, "Ojo", cf * CFrame.new(s * 1.31, 18.8, -14.4), Vector3.new(0.1, 0.8, 0.9), K.rgb(40, 35, 30), M.Slate)
	end
	for i = 0, 6 do
		K.parte(m, "Diente", cf * CFrame.new(0.9, 17.3, -13.2 - i * 0.6), Vector3.new(0.15, 0.4, 0.15), K.rgb(250, 248, 240))
		K.parte(m, "Diente", cf * CFrame.new(-0.9, 17.3, -13.2 - i * 0.6), Vector3.new(0.15, 0.4, 0.15), K.rgb(250, 248, 240))
	end
	for _, z in ipairs({ 10, -3 }) do
		H(Vector3.new(0, 0, z), Vector3.new(0, 12.6, z), 0.3)
	end
	return m
end

return K
