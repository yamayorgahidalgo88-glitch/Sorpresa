# Lanzamiento en Play Store (objetivo: enero de 2027)
- Idea del usuario: SIN anuncios, solo compras de pago. Claude se paga sí o sí. Meshy: 2 cuentas hasta el 13-01 (hacer muchos modelos para temporadas futuras). ChatGPT para imágenes y diseños. Kling para vídeos de promoción.
- Orden propuesto (26-12, pendiente de su visto bueno): 1 cuenta de Google Play y 12 probadores, 2 Meshy antes del 13-01, 3 servidor, 4 compras, 5 ChatGPT, 6 Kling.
- Google: cuenta personal nueva = prueba cerrada con 12 personas 14 días seguidos antes de poder publicar.
- Comisión de Google (EEE, compras nuevas): 10 % hasta 1 M$ al año + 5 % si se cobra con su sistema.
- Servidor: Vercel gratis no permite uso comercial. Propuesta: Cloudflare (archivos gratis y sin límite de tráfico). Alternativas: Hetzner (~6 €/mes, 20 TB) o Vercel Pro (~20 $/mes). Precios por confirmar en su web.
- Kling gratis: con marca de agua y sin uso comercial; de pago ~10 $/mes. Meshy gratis: hay que citar a Meshy (CC BY); de pago: los modelos son nuestros.

## Cloudflare (PUBLICADO 26-12: https://juega.grevos.workers.dev)
- Conectado a GitHub (worker `juega`): cada push a `main` lo publica solo, en 1-2 min. Al publicar una versión hay que seguir desplegando Vercel a mano y comprobar las DOS webs. Primera vez: 1.537 archivos iguales y sin errores.
- Cuenta creada por el usuario; dirección `juega.grevos.workers.dev` (subdominio `grevos` reservado). Token guardado como secreto de red del entorno (api.cloudflare.com), sin verlo.
- Carpeta `cloudflare/`: `wrangler.jsonc`, `worker.js`; los archivos son los de `bestiario/` (`.assetsignore` y `_headers` allí). Vercel sigue igual y es el oficial.
- Desde Claude NO se puede hacer `wrangler deploy` (el proxy cambia la clave temporal de subida: 401). Se publica con Workers Builds: Cloudflare lee GitHub, rama `main`, carpeta `cloudflare`, `npx wrangler deploy`.
- `/api/cuenta`: sin SUPABASE_KEY en Cloudflare pasa las llamadas a Vercel (misma base de datos). Con la clave (la pone el usuario en el panel, como Secret) funciona sola. Probado en local: registro, contraseña y entrar.
- 26-12: el usuario entró con contraseña en la web nueva y jugó una partida competitiva: funciona. Siguiente: que ponga SUPABASE_KEY (clave nueva de Supabase) como Secret en `juega`; si algo falla, borrarla y vuelve a pasar por Vercel.
- Falta para dejar Vercel: clave en Cloudflare, TURN, avisos diarios (claves VAPID nuevas) y ver si las contraseñas caben en los 10 ms de CPU del plan gratis (si no, plan de 5 $).
- 26-12: el usuario NO encuentra la cuenta de Supabase (proyecto `grevos` creado el 11-12 entre 9:15 y 10:25, hora de España). Plan B propuesto: base nueva en su cuenta actual y copiar todo desde el servidor de Vercel, que tiene la clave; cambiar las dos webs a la vez.
- Plan B aceptado. `bestiario/api/migra.js` (temporal, probado con datos falsos): info/copia/compara/sobra, protegido con un código que está solo en el scratchpad. El usuario crea la base nueva y pone en Vercel SUPABASE_URL_NUEVA y SUPABASE_KEY_NUEVA; luego: copiar, parar el servidor unos minutos, repasar, cambiar `_store.js` y Cloudflare a la nueva, borrar migra.js.
- Base nueva: `vogzckooyyipnjlylgzi` (SUPABASE_URL_NUEVA ya puesta en Vercel, 26-12). Falta que el usuario ponga SUPABASE_KEY_NUEVA.
- 26-12: 1.ª copia hecha y comparada (99 fichas, 0 distintas); el juego sigue en la antigua. FALTA el cambio, con permiso del usuario: parar /api/cuenta, repasar (copia, sobra, compara con `$S/mig.sh`), pasar `_store.js` a las variables _NUEVA, desplegar, y que ponga la clave en Cloudflare.
- 26-12 MUDANZA HECHA: Vercel usa la base nueva `vogzckooyyipnjlylgzi` (variables _NUEVA en `_store.js`); 99 fichas idénticas. La antigua (`kjlrtrydbbnmwhqrewxp`) queda intacta como copia; ya NO se actualiza: nunca volver a ella sin copiar antes lo nuevo. `migra.js` borrado (está en el historial). `PAUSA` en `api/cuenta.js` cierra las cuentas. Falta: SUPABASE_KEY en Cloudflare (la misma clave nueva).
- 26-12: contraseñas y cuentas probadas en las dos webs con la base nueva (jugador de prueba ya borrado). La SUPABASE_KEY quedó en las variables de «Build» de `juega`, no en las del Worker: hasta que esté en Variables and Secrets, la web nueva sigue pasando por Vercel.
