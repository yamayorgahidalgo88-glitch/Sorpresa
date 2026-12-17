-- Main (Script, en ServerScriptService): arranca todo el juego.
local Juego = script.Parent:WaitForChild("Juego")

local Partidas = require(Juego.Partidas)
local NPCs = require(Juego.NPCs)
local Guardias = require(Juego.Guardias)
local Camaras = require(Juego.Camaras)

Partidas.iniciar() -- primero, para crear los remotos que espera la pantalla
Camaras.iniciar()
Guardias.iniciar()
NPCs.iniciar()
