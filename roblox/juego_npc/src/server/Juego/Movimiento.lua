-- Movimiento: caminar esquivando paredes y vallas (PathfindingService).
local PathfindingService = game:GetService("PathfindingService")

local Movimiento = {}

function Movimiento.camino(puedeSaltar)
	return PathfindingService:CreatePath({ AgentRadius = 2, AgentHeight = 5, AgentCanJump = puedeSaltar or false })
end

function Movimiento.mirarHacia(root, punto)
	root.CFrame = CFrame.lookAt(root.Position, Vector3.new(punto.X, root.Position.Y, punto.Z))
end

-- Espera a que el humanoide llegue (o se corte). Devuelve true si llegó.
local function esperar(hum, limite, debeParar)
	local terminado, llegado = false, false
	local con = hum.MoveToFinished:Connect(function(ok)
		terminado, llegado = true, ok
	end)
	local t0 = os.clock()
	while not terminado and os.clock() - t0 < limite do
		if debeParar and debeParar() then
			break
		end
		task.wait(0.1)
	end
	con:Disconnect()
	return llegado
end

function Movimiento.caminarA(hum, root, camino, destino, debeParar)
	local ok = pcall(function()
		camino:ComputeAsync(root.Position, destino)
	end)
	if not ok or camino.Status ~= Enum.PathStatus.Success then
		hum:MoveTo(destino)
		return esperar(hum, 3, debeParar)
	end
	for i, wp in ipairs(camino:GetWaypoints()) do
		if i > 1 then
			if debeParar and debeParar() then
				return false
			end
			if wp.Action == Enum.PathWaypointAction.Jump then
				hum.Jump = true
			end
			hum:MoveTo(wp.Position)
			if not esperar(hum, 3, debeParar) then
				return false
			end
		end
	end
	return true
end

return Movimiento
