# Historia de «Los Condenados» (Caros, Báltor, Cerbi) — encargo del 27-12-2026
Lo que contó el usuario (seguirlo tal cual y explayarlo):
1. Caros vigila la puerta desde el inicio del universo. Siempre lo mismo, muy monótono, remando de un lado a otro. La gente le pide volver y él los ignora; muy pocas veces deja volver a alguien.
2. Hubo algún intento de revuelta y lo paró él solo.
3. Su sueño era ser rey del inframundo, pero nunca lo fue. Los reyes iban cambiando: ninguno duraba.
4. Llegó Báltor, el primer rey que le preguntó si necesitaba algo. No estaba acostumbrado y tuvo que pensárselo: un compañero para defender las puertas y que nadie escape. Báltor le trajo a Cerbi… y nunca más volvió a hablar con él.
5. Por rebeldía, Caros dejó volver al mundo de los vivos a un ciervo, a un caballero y a una pirata (Wyrex, Artur, Jess), también para que le ayudaran, sin que Báltor lo supiera.
6. Báltor se enteró y se enfadó mucho. Paira (su hijo) defendió a Caros y desde entonces baja de vez en cuando del mundo de los vivos para hablar con Caros y dar de comer a Cerbi.
Normas de siempre: sin jefes, minijuegos nuevos, enemigos personas (en el infierno valen esqueletos y fantasmas), Cerbi no habla (solo ruidos).

## Pedido junto con la historia (27-12, mismo lote)
1. Conversaciones nuevas para el trío Condenados en la plaza y algo que hagan juntos allí.
2. Plaza de noche: quitar una luz suelta un poco por debajo del tablón de anuncios.
3. Cumpleaños: en una de las primeras visitas un personaje de la plaza pregunta cuándo es (solo día y mes); ese día, cada año, fiesta con tarta y gorros.
4. Historia: repasar TODOS los retratos y arreglar los que se ven cortados en las conversaciones (la bruja, p. ej.).
5. Dirk y Clomny: si están los dos en la plaza, suelen ir juntos de la mano y a veces se dan un beso (acercan las cabezas).
6. Algunos se sientan en la fuente; Serafo toca el arpa; pensar cosas para otros.
7. Skin «Syle infectado» (colección zombi), modelo del usuario en Drive (27-12); efectos hechos en Blender.

## Cómo quedó (20261230p)
- Niveles en `js/historia_condenados.js`; 6 minijuegos en `js/historia3d_condenados.js`: balsa (repartir pesos), coronas (torre), correa (pasear a Cerbi), fuga (sigilo), pulso (Paira contra Báltor), tresbocas (dar de comer). Al quedarse sin vidas se empieza de nuevo. Oleadas del 10: `wk: .59`.
- Fondos `embarcadero`, `puertainf`, `tronosueno` (`condenados_fondos.py`) y piezas `hist_condena.glb` (`condenados_props.py`). Enemigos: `condeF`, `condeR`, `motinR/F/B`.
- Retratos cortados: el lote `l1` del usuario trae las figuras pegadas y se partían en línea recta. Ahora `historia_usuario.py` corta por una línea quebrada (`CORTE`, `CRUCE`); después, `tools/bordes_retrato.py` limpia el borde. Si cambia el ancho de un `g_*`, ajustar los ojos en `PERS` (historia3d_casino.js).
- Plaza: `js/plaza_vida.js` (pareja Dirk–Clomny, sentarse en la fuente `QUE`, cumpleaños `PROG.cumple` 'M-D') y evento de trío `condena` en plaza_eventos.js.
- Syle Infectado (`syle:zombi`): `syle_zombi_rig.py` + `syle_anim.py` (brazo derecho rígido) y fichas podridas `fx_syzo_*` (`syle_zombi_fx.py`). Solo desarrollo.
