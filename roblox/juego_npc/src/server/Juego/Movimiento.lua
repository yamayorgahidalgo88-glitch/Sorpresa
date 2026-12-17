-- Movimiento: caminar esquivando paredes y vallas (PathfindingService), sentarse y levantarse.
local PathfindingService = game:GetService("PathfindingService")

local Movimiento = {}

function Movimiento.camino(puedeSaltar)
	return PathfindingService:CreatePath({ AgentRadius = 2, AgentHeight = 5, AgentCanJump = puedeSaltar or false })
end

function Movimiento.mirarHacia(root, punto)
	local plano = Vector3.new(punto.X, root.Position.Y, punto.Z)
	if (plano - root.Position).Magnitude > 0.1 then
		root.CFrame = CFrame.lookAt(root.Position, plano)
	end
end

-- Quita el salto a un humanoide (NPCs y guardias de paseo no saltan nunca)
function Movimiento.sinSalto(hum, sin)
	hum.UseJumpPower = true
	hum.JumpPower = sin and 0 or 50
	hum.AutoJumpEnabled = not sin
	hum:SetStateEnabled(Enum.HumanoidStateType.Jumping, not sin)
end

-- Levantarse de un asiento sin saltar: se quita la soldadura y se coloca a la persona de pie al lado.
function Movimiento.levantar(hum, root)
	local asiento = hum.SeatPart
	if asiento then
		local soldadura = asiento:FindFirstChild("SeatWeld")
		if soldadura then
			soldadura:Destroy()
		end
		hum.Sit = false
		-- Las sillas de la cafetería tienen la mesa delante: se sale por un lado
		local salida = asiento.Name == "Silla" and CFrame.new(2.4, 1.4, 0) or CFrame.new(0, 1.4, -2.6)
		local cf = asiento.CFrame * salida
		local mirar = (asiento.CFrame * CFrame.new(0, 1.4, -10)).Position
		root.CFrame = CFrame.lookAt(cf.Position, Vector3.new(mirar.X, cf.Position.Y, mirar.Z))
		hum:ChangeState(Enum.HumanoidStateType.GettingUp)
	elseif hum.Sit then
		hum.Sit = false
	end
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
			if wp.Action == Enum.PathWaypointAction.Jump and hum.JumpPower > 0 then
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
