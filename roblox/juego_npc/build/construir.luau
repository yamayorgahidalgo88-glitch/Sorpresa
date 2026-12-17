-- construir.luau (Lune): añade el museo y la plaza al .rbxl que genera Rojo.
-- Uso: lune run build/construir.luau <base.rbxl> <salida.rbxl> [vista.json]
local roblox = require("@lune/roblox")
local luau = require("@lune/luau")
local fs = require("@lune/fs")
local process = require("@lune/process")

local base, salida, vista = process.args[1], process.args[2], process.args[3]
local dir = "build/"

-- CFrame.lookAt de Lune falla cuando se mira hacia +Z/-Z: usamos uno propio igual que el de Roblox
local function lookAt(pos, objetivo)
	local mira = (objetivo - pos).Unit
	local derecha = mira:Cross(roblox.Vector3.new(0, 1, 0))
	if derecha.Magnitude < 1e-4 then
		derecha = roblox.Vector3.new(1, 0, 0)
	end
	derecha = derecha.Unit
	return roblox.CFrame.fromMatrix(pos, derecha, derecha:Cross(mira))
end
local CFrameArreglado = setmetatable({ lookAt = lookAt }, { __index = roblox.CFrame })

-- Entorno "tipo Roblox" para los constructores
local env = {
	Instance = roblox.Instance, Vector3 = roblox.Vector3, Vector2 = roblox.Vector2, CFrame = CFrameArreglado,
	Color3 = roblox.Color3, Enum = roblox.Enum, ColorSequence = roblox.ColorSequence,
	NumberSequence = roblox.NumberSequence, NumberRange = roblox.NumberRange, UDim2 = roblox.UDim2, UDim = roblox.UDim,
	Font = roblox.Font,
	math = math, table = table, string = string, print = print, error = error, ipairs = ipairs, pairs = pairs,
	tostring = tostring, type = type, pcall = pcall,
}
local cache = {}
env.require = function(nombre)
	if cache[nombre] == nil then
		local f = luau.load(fs.readFile(dir .. nombre .. ".luau"), { debugName = nombre, environment = env })
		cache[nombre] = f()
	end
	return cache[nombre]
end

local game = roblox.deserializePlace(fs.readFile(base))
local workspace = game:GetService("Workspace")
for _, hijo in ipairs(workspace:GetChildren()) do
	if hijo.Name == "Museo" or hijo.Name == "Plaza" or hijo.Name == "Juego" or hijo.Name == "Baseplate" then
		hijo:Destroy()
	end
end

local K = env.require("kit")
local juego = K.carpeta(workspace, "Juego")
K.juego = {
	Puntos = K.carpeta(juego, "Puntos"),
	Zonas = K.carpeta(juego, "Zonas"),
	Rutas = K.carpeta(juego, "Rutas"),
	Camaras = K.carpeta(juego, "Camaras"),
	Objetivos = K.carpeta(juego, "Objetivos"),
	Marcadores = K.carpeta(juego, "Marcadores"),
}

env.require("museo")(workspace)
env.require("plaza")(workspace)

-- Iluminación
local L = game:GetService("Lighting")
L.Technology = roblox.Enum.Technology.Future
L.ClockTime = 18.1
L.Brightness = 2.2
L.Ambient = K.rgb(95, 90, 85)
L.OutdoorAmbient = K.rgb(130, 120, 115)
L.EnvironmentDiffuseScale = 1
L.EnvironmentSpecularScale = 1
L.GlobalShadows = true
for _, h in ipairs(L:GetChildren()) do
	h:Destroy()
end
local atm = roblox.Instance.new("Atmosphere")
atm.Density, atm.Offset, atm.Haze, atm.Glare = 0.3, 0.2, 1.2, 0.4
atm.Color, atm.Decay = K.rgb(230, 200, 170), K.rgb(140, 110, 100)
atm.Parent = L
local bloom = roblox.Instance.new("BloomEffect")
bloom.Intensity, bloom.Size, bloom.Threshold = 0.6, 28, 1.4
bloom.Parent = L
local cc = roblox.Instance.new("ColorCorrectionEffect")
cc.Saturation, cc.Contrast, cc.Brightness = 0.12, 0.08, 0.02
cc.Parent = L
local rayos = roblox.Instance.new("SunRaysEffect")
rayos.Intensity, rayos.Spread = 0.06, 0.6
rayos.Parent = L
local cielo = roblox.Instance.new("Sky")
cielo.Parent = L

local SP = game:GetService("StarterPlayer")
SP.CameraMaxZoomDistance = 35
SP.CharacterWalkSpeed = 8
SP.EnableMouseLockOption = false
SP.NameDisplayDistance = 0

fs.writeFile(salida, roblox.serializePlace(game))

-- Estadísticas y vista previa
local partes, luces = 0, 0
local datos = {}
local function num(n)
	return math.floor(n * 1000 + 0.5) / 1000
end
for _, d in ipairs(workspace:GetDescendants()) do
	if d:IsA("BasePart") then
		partes += 1
		if vista and d.Transparency < 1 then
			local c = { d.CFrame:GetComponents() }
			for i, v in ipairs(c) do
				c[i] = num(v)
			end
			local forma = "Block"
			if d.ClassName == "Part" or d.ClassName == "Seat" or d.ClassName == "SpawnLocation" then
				forma = d.Shape.Name
			elseif d.ClassName == "WedgePart" then
				forma = "Wedge"
			end
			table.insert(datos, {
				f = forma, s = { num(d.Size.X), num(d.Size.Y), num(d.Size.Z) }, c = c,
				k = { math.floor(d.Color.R * 255), math.floor(d.Color.G * 255), math.floor(d.Color.B * 255) },
				m = d.Material.Name, t = num(d.Transparency),
			})
		end
	elseif d:IsA("Light") then
		luces += 1
	end
end
print(("Piezas: %d  Luces: %d"):format(partes, luces))
print(("Puntos: %d  Zonas: %d  Rutas: %d  Cámaras: %d  Objetivos: %d"):format(#K.juego.Puntos:GetChildren(),
	#K.juego.Zonas:GetChildren(), #K.juego.Rutas:GetChildren(), #K.juego.Camaras:GetChildren(),
	#K.juego.Objetivos:GetChildren()))
if vista then
	local serde = require("@lune/serde")
	fs.writeFile(vista, serde.encode("json", datos))
end
