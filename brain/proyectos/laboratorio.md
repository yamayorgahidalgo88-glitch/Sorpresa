# Laboratorio y llaves (v 20261223d, SOLO cuentas de desarrollo: `LAB_ON` en game.js)
- Tienda: 6 ofertas + intercambio + botón «Ir al laboratorio» (provisional, Blender: tools/blender/lab_boton.py). Pantalla `#lab`: fondo del usuario (assets/lab/fondo.webp), máquina 3D (lab_maquina.glb, `mountLab` en models.js) y las llaves abajo (xN + botón «i»).
- Cada llave = una colección (`LLAVES`): 4 skins + 1 emoji + monedas; se irán añadiendo cosas.
  - vaquero: Pomona Justiciera, Ayew Remate limpio, Dirk bandido, Jess Serif + emoji estrella.
  - lava: Orión, Wirex, Nelu, Rogue + emoji volcán (el emoji lo elegí yo).
- Premios: 10 % cada skin, 15 % emoji, resto monedas (200-400, lo elegí yo). Skin conseguida o de personaje que no tienes: su % se reparte entre las otras; el del emoji pasa a monedas.
- Dónde salen llaves: pase niveles 1 y 30 (eliges cuál; en lugar de 10 monedas y del sobre dorado) y 3 % en sobres (2 puntos quitados a personajes nuevos, 1 a cartas).
- Las cuentas de desarrollo ya tienen todas las skins: usan `PROG.labGot` para probar (botones «+1 llave» y «Reiniciar»). Al abrirlo a todos: LAB_ON = true, quitar `dulce: true` a esas skins y ver qué pasa con las que ya las tengan.
- Llaves guardadas sin usar: entregables/llaves/ (dulce → modo dulce; maestra → no hacer nada; navidad, olimpo, historia).
- Uso (v 23e): mantener pulsada la llave y arrastrar (sale el modelo 3D bajo el dedo); la ranura se ilumina; dentro se pone vertical mirando a la ranura; al soltar ahí entra y arranca. Soltada fuera se queda quieta y hay que volver a cogerla. La llave solo se gasta al entrar en la ranura.
