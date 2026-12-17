-- Mapa: lee de Workspace > Juego los puntos, zonas, rutas, cámaras y objetivos.
local Mapa = {}

local carpeta = workspace:WaitForChild("Juego")

Mapa.puntos = {} -- { parte, tipo, pos, mirar, sala, asiento, ocupado }
for _, p in ipairs(carpeta:WaitForChild("Puntos"):GetChildren()) do
	local asientoRef = p:FindFirstChild("Asiento")
	table.insert(Mapa.puntos, {
		tipo = p:GetAttribute("Tipo"),
		pos = p.Position - Vector3.new(0, 0.5, 0),
		mirar = p:GetAttribute("Mirar"),
		sala = p:GetAttribute("Sala"),
		asiento = asientoRef and asientoRef.Value or nil,
		ocupado = nil,
	})
end

Mapa.zonas = carpeta:WaitForChild("Zonas"):GetChildren()

Mapa.rutas = {}
for _, r in ipairs(carpeta:WaitForChild("Rutas"):GetChildren()) do
	local lista = {}
	for i = 1, #r:GetChildren() do
		local p = r:FindFirstChild(tostring(i))
		if p then
			table.insert(lista, p.Position)
		end
	end
	table.insert(Mapa.rutas, { nombre = r.Name, puntos = lista })
end
table.sort(Mapa.rutas, function(a, b)
	return a.nombre < b.nombre
end)

Mapa.camaras = carpeta:WaitForChild("Camaras"):GetChildren()

Mapa.objetivos = {}
for _, o in ipairs(carpeta:WaitForChild("Objetivos"):GetChildren()) do
	local piezaRef = o:FindFirstChild("Pieza")
	Mapa.objetivos[o.Name] = {
		id = o.Name,
		nombre = o:GetAttribute("Nombre"),
		accion = o:GetAttribute("Accion"),
		tiempo = o:GetAttribute("Tiempo"),
		sala = o:GetAttribute("Sala"),
		pos = o.Position,
		pieza = piezaRef and piezaRef.Value or nil,
	}
end

local marcadores = carpeta:WaitForChild("Marcadores")
function Mapa.marcador(nombre)
	return marcadores:WaitForChild(nombre)
end

local function dentro(parte, pos)
	local p = parte.CFrame:PointToObjectSpace(pos)
	local s = parte.Size / 2
	return math.abs(p.X) <= s.X and math.abs(p.Y) <= s.Y and math.abs(p.Z) <= s.Z
end
Mapa.dentro = dentro

function Mapa.zonaEn(pos)
	for _, z in ipairs(Mapa.zonas) do
		if dentro(z, pos) then
			return z.Name
		end
	end
	return nil
end

local rng = Random.new()
function Mapa.puntoAleatorio()
	local p = Mapa.puntos[rng:NextInteger(1, #Mapa.puntos)]
	return p.pos + Vector3.new(rng:NextNumber(-4, 4), 0, rng:NextNumber(-4, 4))
end

return Mapa
