# Pasar las cuentas de Vercel Blob a Supabase (gratis, sin tarjeta)
1. supabase.com → Sign up (con GitHub o correo; NO pide tarjeta) → New project (región EU, apunta la contraseña).
2. SQL Editor → pega y ejecuta:
   create table kv (path text primary key, data jsonb not null);
   alter table kv enable row level security;
3. Project Settings → API (o API Keys): copia la **Project URL** y la clave **secret** (sb_secret_…) o `service_role`.
4. Vercel → proyecto → Settings → Environment Variables: crea `SUPABASE_URL` y `SUPABASE_KEY` (Production). Redeploy.
5. Cuando haya SUPABASE_URL y SUPABASE_KEY el juego usa Supabase; si no, sigue con Blob.
Límites gratis: 500 MB de base de datos; el proyecto se pausa si pasa 7 días sin ninguna petición (se reactiva a mano). No cobra nunca sin que cambies de plan.
