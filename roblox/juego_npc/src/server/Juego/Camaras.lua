-- Cámaras de seguridad: giran de lado a lado y también te pueden ver.
local RunService = game:GetService("RunService")
local Compartido = game:GetService("ReplicatedStorage"):WaitForChild("Compartido")
local Config = require(Compartido:WaitForChild("Config"))
local Mapa = require(script.Parent.Mapa)

local Camaras = {}
Camaras.lista = {}

local COS = math.cos(math.rad(Config.CAMARA_ANGULO))
local INCLINACION = math.rad(-25)
local paramsVista = RaycastParams.new()
paramsVista.FilterType = Enum.RaycastFilterType.Exclude

function Camaras.excluirDeLaVista(lista)
	paramsVista.FilterDescendantsInstances = lista
end

function Camaras.iniciar()
	for i, m in ipairs(Mapa.camaras) do
		local cab = m:FindFirstChild("Cabeza")
		if cab then
			local resto = {}
			for _, p in ipairs(m:GetChildren()) do
				if p:IsA("BasePart") and p ~= cab and p.Name ~= "Soporte" then
					table.insert(resto, { parte = p, rel = cab.CFrame:ToObjectSpace(p.CFrame) })
				end
			end
			local mira = cab.CFrame.LookVector
			local yaw0 = math.atan2(-mira.X, -mira.Z)
			table.insert(Camaras.lista, {
				cabeza = cab, resto = resto, pos = cab.Position, yaw0 = yaw0,
				barrido = math.rad(m:GetAttribute("Barrido") or 50), fase = i * 1.7,
			})
		end
	end
	RunService.Heartbeat:Connect(function()
		local t = os.clock()
		for _, c in ipairs(Camaras.lista) do
			local yaw = c.yaw0 + math.sin(t * 0.35 + c.fase) * c.barrido
			local cf = CFrame.new(c.pos) * CFrame.Angles(0, yaw, 0) * CFrame.Angles(INCLINACION, 0, 0)
			c.cabeza.CFrame = cf
			for _, r in ipairs(c.resto) do
				r.parte.CFrame = cf * r.rel
			end
		end
	end)
end

function Camaras.ve(c, char, root)
	local ojo = c.cabeza.Position
	local hacia = (root.Position + Vector3.new(0, 1, 0)) - ojo
	local dist = hacia.Magnitude
	if dist > Config.CAMARA_DISTANCIA then
		return false
	end
	if c.cabeza.CFrame.LookVector:Dot(hacia.Unit) < COS then
		return false
	end
	local res = workspace:Raycast(ojo, hacia, paramsVista)
	return res == nil or res.Instance:IsDescendantOf(char)
end

return Camaras
