# Faro Querencia (juego original, 01-01-2027)
- El usuario pidió una réplica exacta de Wonder Zoo; se hizo un juego ORIGINAL del mismo género (nombre, criaturas, mapas, arte y música propios). Uso personal.
- Código en `faro/`: `js/juego.js` (todo el juego), `js/arte.js` (gráficos: isla, mar, hierba, cielo, luz, animación), `js/esculturas.js` (modelos, GENERADO), `js/mar.js` (puzles de la barca).
- Privado en https://claude.ai/artifact/S8cSLHSgXWYgh1ebK11B5a (slug cb8482f6-763a-4c3e-b5fc-41777f54b6b1). Partida en el navegador y en la nube (`db`).
- Bucle: casas + adornos pegados → felicidad → conchas, confianza y crías; barca = puzle de corrientes con aceite; soltar criaturas da luz y sube el faro (5 niveles, 5 mares, 10 especies, 16 encargos).
- Probar: abrir con `?prueba` (expone `__j`).
- Modelos: se esculpen en `tools/faro/forja.py` (pip: scikit-image, scipy, fast-simplification) y se guardan en `esculturas.js`; tarda segundos. Ahí se cambia la forma o el color de cada criatura o edificio.
- Gráficos en 3 niveles; en automático bajan solos si el aparato va lento (Ajustes > Gráficos).
- 01-01-2027: gráficos rehechos enteros porque el usuario los quería «mil veces mejor». Sin probar en su móvil.
