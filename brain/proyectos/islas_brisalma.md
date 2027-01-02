# Islas Brisalma (carpeta `refugio/`)
- Juego ORIGINAL de refugio de animales en 3D para móvil, pedido el 01-01-2027 como «remake de Wonder Zoo»: mismo género y sistemas, pero nombre, mundo, personajes, arte y números propios (no copiar el original).
- Enlace para jugar: https://claude.ai/artifact/2JP9GfBgRXM6q88XwVUAbb (privado del usuario; se actualiza con `publish_files`, slug `0a866db8-f1cc-4562-90fa-ca1ee0047dd2`, base_version = la viva).
- Plan, arquitectura y criterios de «completo»: `refugio/docs/ARQUITECTURA.md` (8 etapas). Web 3D (three.js) porque aquí no hay Unity para compilar ni probar.
- **Etapas 1 (base), 2 (expediciones, 4 islas), 3 (cría y cruces: Nido del faro, dones heredables, Plumabara, Cuellosol y Musgón) y 4 (repoblación: poblaciones y 4 guardianes) HECHAS.** **Siguiente: etapa 5, Marea Antigua** (islas prehistóricas y dinosaurios propios); debe gastar las monedas que sobran al final.
- Quiere modelos MUY realistas hechos por mí en Blender, con los profesionales solo como referencia técnica. Animales: `refugio/blender/hacer.sh carpeta especie…`; buggy: `buggy.sh`; personas: `personas.sh`; edificios: `edificios.sh`; entorno: `entorno.sh`. Necesitan Blender 4.2.3 en `/tmp` (se pierde al reciclar el contenedor: volver a bajarlo) y numpy, scipy, scikit-image y pillow.
- Todo en Blender salvo la vegetación, el terreno y las flores, que son código. Sin probar en un móvil real.
- Reglas suyas: nada de botones vacíos, animales quietos ni modelos recoloreados; no quitar mecánicas sin consultarle; probar cada cosa antes de seguir.
- Pruebas: `npm test` y `npm run e2e` dentro de `refugio/`. Personajes: Nara (farera), Tomasín (veterinario), Bruna (piloto del buggy), Madame Ortiga (Naviera Cardo).
