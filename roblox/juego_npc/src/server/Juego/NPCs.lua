-- NPCs: visitantes que van de una obra a otra, se sientan, miran y pasean.
local Compartido = game:GetService("ReplicatedStorage"):WaitForChild("Compartido")
local Config = require(Compartido:WaitForChild("Config"))
local Mapa = require(script.Parent.Mapa)
local Personajes = require(script.Parent.Personajes)
local Movimiento = require(script.Parent.Movimiento)

local NPCs = {}
local rng = Random.new()

NPCs.carpeta = Instance.new("Folder")
NPCs.carpeta.Name = "NPCs"
NPCs.carpeta.Parent = workspace

-- Cuánto se quedan en cada tipo de sitio (segundos)
local DURACION = {
	Asiento = { 10, 25 },
	Cuadro = { 4, 10 },
	Barra = { 6, 12 },
}

local function puntoLibre()
	for _ = 1, 12 do
		local p = Mapa.puntos[rng:NextInteger(1, #Mapa.puntos)]
		if not p.ocupado then
			return p
		end
	end
	return nil
end

local function vida(modelo, hum, root, gestos)
	local camino = Movimiento.camino(false)
	while modelo.Parent do
		if hum.Sit then
			hum.Sit = false
			task.wait(0.3)
		end
		local p = rng:NextNumber() < 0.85 and puntoLibre() or nil
		if p then
			p.ocupado = modelo
			if Movimiento.caminarA(hum, root, camino, p.pos) then
				Movimiento.mirarHacia(root, p.mirar)
				if p.asiento then
					p.asiento:Sit(hum)
				elseif rng:NextNumber() < 0.3 then
					gestos.senalar:Play()
				end
				local d = DURACION[p.tipo] or { 4, 9 }
				task.wait(rng:NextNumber(d[1], d[2]))
			end
			if hum.Sit then
				hum.Sit = false
				task.wait(0.3)
			end
			p.ocupado = nil
		else
			Movimiento.caminarA(hum, root, camino, Mapa.puntoAleatorio())
			task.wait(rng:NextNumber(1, 3))
		end
		task.wait(rng:NextNumber(0.2, 1.5))
	end
end

function NPCs.iniciar()
	for i = 1, Config.NUM_NPCS do
		task.spawn(function()
			task.wait(i * 0.15) -- que no aparezcan todos a la vez
			local inicio = Mapa.puntos[rng:NextInteger(1, #Mapa.puntos)].pos
			local modelo, hum, root = Personajes.crear(Personajes.aspectoAleatorio(), "Visitante" .. i, inicio, NPCs.carpeta)
			Personajes.vestir(modelo)
			local gestos = Personajes.animar(hum)
			vida(modelo, hum, root, gestos)
		end)
	end
end

return NPCs
