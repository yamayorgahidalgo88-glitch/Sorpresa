# Compras de pago: Pase Plus (hecho el 27-12, APAGADO para jugadores)
- Pase Plus 4,99 € por pase (2 meses): precio y premios APROBADOS por el usuario (27-12). Premios (`passPlus` en game.js): cofre arcoíris en el nivel 1 (personaje nuevo garantizado, idea suya: llama más que las skins), 3 llaves (10, 50, 75), 8 cofres más, 1.720 monedas, marcos p-temp (25) y p-elite (100).
- Solo lo ven las cuentas de desarrollo: `PLUS_ON = false` (game.js) y `ABIERTO = false` (api/_pagos.js). Para abrir: los dos a true + clave real `sk_live_…`.
- Servidor: `bestiario/api/_pagos.js` (ops `comprar` y `pagos`), Stripe Checkout sin webhook: al volver o al abrir el pase se pregunta a Stripe si está pagado y se guarda en la cuenta (`u.plus`).
- Clave: secreto `STRIPE_KEY` en Cloudflare (worker `juega`) y, si se usa la web de Vercel, también allí. La pone el usuario en el panel; NUNCA en el chat ni en archivos. Con `sk_test_…` solo compran las cuentas de desarrollo (tarjeta 4242 4242 4242 4242).
- Orden: 1 usuario abre Stripe (mayor de edad o su tutor, DNI y cuenta bancaria) → 2 clave de prueba en Cloudflare → 3 probar → 4 precio, textos legales (privacidad, condiciones, datos del vendedor), impuestos/gestor → 5 clave real y abrir en el lanzamiento global.
- App de Android: Google suele exigir su propio sistema de cobro para lo digital; se hará aparte.
