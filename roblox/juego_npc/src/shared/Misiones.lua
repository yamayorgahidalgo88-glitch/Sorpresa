-- Misiones (ModuleScript, en ReplicatedStorage > Compartido)
-- 'objetivos' son nombres de piezas de Workspace > Juego > Objetivos.
-- "Foto*3" significa: 3 cuadros al azar de los que empiezan por "Foto".

return {
	{
		id = "Diamante",
		titulo = "El Diamante Azul",
		texto = "Un coleccionista quiere el Diamante Azul de la Sala de las Joyas. "
			.. "Entra como un visitante más, róbalo y sal por la puerta principal sin que te pillen.",
		objetivos = { "Diamante" },
	},
	{
		id = "Mascara",
		titulo = "La Máscara del Faraón",
		texto = "La máscara de oro de la sala de Egipto vale una fortuna. "
			.. "Está detrás de un cordón: espera a que nadie mire, cógela y escapa.",
		objetivos = { "Mascara" },
	},
	{
		id = "Fotos",
		titulo = "Fotos prohibidas",
		texto = "Un falsificador necesita fotos de tres cuadros (búscalos por su título: lo pone en la placa y en la marca). "
			.. "Hacer fotos está prohibido: que no te vea ningún guardia mientras disparas.",
		objetivos = { "Foto*3" },
	},
	{
		id = "Cambiazo",
		titulo = "El cambiazo",
		texto = "Cambia «La Dama de Rojo» de la Galería Clásica por una copia falsa. "
			.. "Tardas 5 segundos: elige bien el momento.",
		objetivos = { "DamaDeRojo" },
	},
}
