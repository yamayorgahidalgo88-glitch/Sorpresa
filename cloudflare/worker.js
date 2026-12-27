// GREVOS en Cloudflare: los archivos se sirven solos; aquí solo llegan las llamadas a /api/*
// Mientras no esté la clave SUPABASE_KEY en Cloudflare, /api/* se pasa al servidor de Vercel (misma base de datos).
import { createServer } from 'node:http';
import { httpServerHandler } from 'cloudflare:node';
import { noche } from './copia.js';

const VERCEL = 'https://batalla-de-bestias.vercel.app';
const server = createServer(async (req, res) => {
  const m = await import('../bestiario/api/cuenta.js'); return (m.default || m)(req, res);
});
server.listen(8080);
const propio = httpServerHandler({ port: 8080 });

export default {
  async scheduled(ev, env, ctx) { await noche(env); },   // copia de seguridad de cada noche
  async fetch(request, env, ctx) {
    const u = new URL(request.url);
    if (u.pathname !== '/api/cuenta' && u.pathname !== '/api/turn') return new Response('No existe', { status: 404 });   // los avisos diarios los sigue mandando Vercel
    if (u.pathname === '/api/cuenta' && env.SUPABASE_KEY) return propio.fetch(request, env, ctx);
    const h = new Headers(); const ct = request.headers.get('content-type'); if (ct) h.set('content-type', ct);
    const r = await fetch(VERCEL + u.pathname, { method: request.method, headers: h, body: ['GET', 'HEAD'].includes(request.method) ? undefined : await request.text() });
    return new Response(r.body, { status: r.status, headers: { 'Content-Type': r.headers.get('content-type') || 'application/json', 'Cache-Control': 'no-store' } });
  },
};
