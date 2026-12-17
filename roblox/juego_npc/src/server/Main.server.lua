-- Main (Script, en ServerScriptService): arranca todo el juego.
local Juego = script.Parent:WaitForChild("Juego")

local Partidas = require(Juego.Partidas)
local NPCs = require(Juego.NPCs)
local Guardias = require(Juego.Guardias)

Partidas.iniciar() -- primero, para crear los remotos que espera la pantalla
Guardias.iniciar()
NPCs.iniciar()
