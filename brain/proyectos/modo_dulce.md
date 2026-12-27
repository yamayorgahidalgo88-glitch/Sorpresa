# Modo dulce (temporada temática de dulces) — SIN ACTIVAR
Se activa solo cuando el usuario diga «activa el modo dulce»; entonces dirá todo lo que trae. Ya decidido:
- Skins épicas de la temporada: **Dollix Helado** (dollix_helado_anim.glb; hilos del súper de regaliz rojo; el puño de muelle acaba en una galleta tipo Oreo: assets/skins/dollix_helado_oreo.webp, tools/blender/dollix_helado_oreo.py) y **Blob Dulce** (glop_dulce_anim.glb; al lanzar el cuchillo lanza un bastón de caramelo: glop_baston.glb, SKINS[..].proj = 'baston').
- (Desde 20261230r el interruptor es `window.__TEMP.on` en index.html.) Mientras no se active: esas skins llevan `dulce: true` y solo se pueden probar en cuentas de desarrollo (skinTry); no salen en la tienda, ni a la IA, ni se pueden usar en cuentas normales. Interruptor: `MODO_DULCE` en bestiario/js/game.js (junto a SKINS).
- Al activarlo, el pase pasa a tener **nivel 35** desde ese momento y para siempre (PASS_LV = 35).
- En esa temporada, al llegar al nivel 35 del pase se gana la maestría (título) **«Dulce como el agua salada»**.
- **Logo de la temporada**: bestiario/assets/dulce/logo_dulce.webp — al activar, sustituye a assets/logo_grevos.webp (index.html .logo-img) SOLO durante la temporada.
- **Pantalla de carga de la temporada**: assets/dulce/carga_dulce.webp (exclusiva de esa temporada). Ahora solo sale al azar en cuentas de desarrollo (script junto a #limg en index.html, copia de DEV_CODES/DEV_NAMES). Al activar: que salga para todos.
- Herramientas: tools/blender/dollix_helado_rig.py, glop_dulce_rig.py, glop_dulce_props.py. Fuentes Drive: Dollix 1LhsIcUTgEro7q6Ip5cniVBZ8id26aL4w, Blob 1_LSr7S_GKeJpas_uUoiGmy3yKfjdD1c5.
- Skin épica **Aly Monstruo de chuches** (gloop:dulce, sk_aly_dulce.glb, solo desarrollo): portal aly_portal_dulce.glb y golosinas aly_d_*.glb (tools/blender/aly_portal_dulce.py, aly_golosinas.py). Llave de la temporada: entregables/llaves/llave_dulce.glb.
- Skin **Bolab Chocolate** (bolab:chocolate, sk_bolab_chocolate.glb, solo desarrollo): placaje con rastro de chocolate y onzas (`skins_dic25_fx.py`). La colección de chuches ya tiene sus 4 skins.
