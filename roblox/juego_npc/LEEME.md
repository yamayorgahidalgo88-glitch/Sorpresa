# Juego NPC — Prototipo del museo (fase 1)

Te haces pasar por un NPC en un museo. Si un guardia te ve hacer cosas raras, te persigue y te echa.

## Cómo probarlo en Roblox Studio (copiar y pegar)
1. Abre Roblox Studio → **New** → plantilla **Baseplate**.
2. En el **Explorer** crea estos 3 scripts y pega el contenido de cada archivo:

| Dónde | Tipo | Nombre | Archivo |
|---|---|---|---|
| ReplicatedStorage | **ModuleScript** | `Config` | `src/shared/Config.lua` |
| ServerScriptService | **Script** | `Museo` | `src/server/Museo.server.lua` |
| StarterPlayer → StarterPlayerScripts | **LocalScript** | `Cliente` | `src/client/Cliente.client.lua` |

   (Clic en el `+` junto a la carpeta → elige el tipo → renómbralo con F2.)
3. Pulsa **Play**. El museo se construye solo y apareces dentro, disfrazado como un NPC más.

Con Rojo: `rojo serve` en esta carpeta y conectar desde el plugin.

## Cómo se juega
- Anda normal, mira cuadros o la estatua (quieto delante, mirándolos) o siéntate en los bancos → la sospecha **baja**.
- Si un guardia te ve **correr (Shift), saltar, entrar en una zona con valla** o pegarte a él → la sospecha **sube**.
- 50 % → el guardia se acerca a mirarte (**?**). 100 % → te persigue (**!**). Si te toca, te echa a la calle y vuelves a los 6 s.
- Si le pierdes de vista 6 s, deja de perseguirte.
- Teclas: `1` señalar, `2` saludar.

## Ajustar
Todos los números (nº de NPCs y guardias, velocidades, vista, cuánto sube cada cosa) están en `Config`.

## Pendiente (siguientes fases)
Rondas y lobby, misiones (p. ej. fotografiar 3 cuadros), escenario del parque con policía, botón de correr en móvil, tienda.
