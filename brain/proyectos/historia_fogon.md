# Encargo del 2026-12-24 (tarde) — marcar lo hecho
1. [x] Cuenta de desarrolladores: quitar lo de elegir llave + tutorial que sale cada vez que entra.
2. [x] Casino, nivel de Carl (control): las fotos casi nunca salen o salen borrosas → arreglar. 10 personas en vez de 14.
3. [x] (v 20261224p) Historias de Soldados de las Nieves, Último Minuto y Profundidades «como la del casino»: más puzles y más minijuegos, que alterne de todo.
4. [x] (v 20261224q) Historia nueva de La Brigada del Fogón (Feirón, Willson, Peipo). Guion del usuario:
   - Feirón sueña con tener un restaurante; un inversor, Syle (el del juego), le ayuda a montarlo. Todo va bien: 3 primeros niveles.
   - Llegan las facturas; él solo con sus 8 patas no puede: contrata a Willson, que al principio era muy feliz y ayudaba muy bien.
   - Un nivel de Willson: camarero (sale el pedido de cada mesa, ir a la barra, cogerlo, llevarlo a su mesa y recoger los platos).
   - Feirón no llega con el dinero y vende el restaurante a Peipo, que esclaviza a Willson (por eso va siempre angustiado).
   - Feirón se esconde en una olla para ayudar a Willson; Peipo cocina mal, así que Feirón cocina desde la olla. Llegan muchas buenas reseñas y Peipo se lleva el mérito.
   - Feirón sale, se enfrentan y al final acaban siendo socios.

5. [x] (v 20261224s) Artur Llama Esmeralda: última skin de superhéroes; la llave heroica ya es para todos.

6. [x] (v 20261224s) Modelos del usuario en el modo historia (cómo: modo_historia.md). NUNCA enseñarlos por detrás.
7. [ ] No le gustan los enemigos que son facturas, comida o cucarachas: cambiarlos por PERSONAS (24-12).

## Hecho
- v 20261224o: 1 y 2 (`labWelcome` no sale con `isDevAcc()`; la foto del carné tiene su propio lienzo `r2`, 10 personas).

## Plan de niveles (Claude)
- Profundidades: N3 jefe Batisko → puzle de luz con cristales (`luz`); N7 puzles de Barny → puzle de vuelos sin cruzarse (`vuelos`).
- Nieves: N3 jefe Glacius → puzle de deslizarse por el hielo (`hielo`); N7 puzles de Cryo → artillería contra las defensas (`canones`).
- Último Minuto: N3 jefe Ayew → partido de voleibol (`voley`); N7 puzles de Istian → circuito de cables (`cables`).
- Fogón: 1 `cocina` (pedidos), 2 puzles Feirón (verduras fugadas), 3 `cortar`, 4 `facturas` (pagar justo), 5 `camarero` (Willson), 6 puzles Willson (cucarachas), 7 `olla` (cocinar escondido), 8 jefe Willson, 9 jefe Peipo, 10 oleadas de facturas con El Cobrador.
- Cocina (nivel 1): 8 cuencos con pan de arriba (hay que ponerlo para servir), separados y con hueco muerto entre ellos; botón «Basura» (v 20261224r).
