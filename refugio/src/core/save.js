// Guardado con dos ranuras alternas y suma de control: si una se corrompe, se carga la otra.
import { VERSION, newState, migrate } from './state.js';
const KEY = 'brisalma.save.', CUR = 'brisalma.slot';

export function hash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); }
export function pack(state) { const body = JSON.stringify(state); return hash(body) + '|' + body; }
export function unpack(txt) {
  if (!txt) return null;
  const i = txt.indexOf('|'); if (i < 1) return null;
  const body = txt.slice(i + 1);
  if (hash(body) !== txt.slice(0, i)) return null;
  try { const s = JSON.parse(body); return s && s.v <= VERSION ? migrate(s) : null; } catch { return null; }
}

export class SaveStore {
  constructor(storage) { this.st = storage; this.ok = true; }
  load() {
    let best = null;
    for (const n of [0, 1]) {
      let s = null; try { s = unpack(this.st.getItem(KEY + n)); } catch { this.ok = false; }
      if (s && (!best || s.rev > best.rev)) best = s;
    }
    return best;
  }
  save(state) {
    try {
      state.rev++;
      const slot = state.rev % 2;
      this.st.setItem(KEY + slot, pack(state));
      this.st.setItem(CUR, String(slot));
      this.ok = true;
    } catch { this.ok = false; }
    return this.ok;
  }
  wipe() { try { for (const n of [0, 1]) this.st.removeItem(KEY + n); this.st.removeItem(CUR); } catch { /* sin almacenamiento */ } }
}
// Código de copia de seguridad que el jugador puede guardar donde quiera.
export const exportCode = s => { const b = new TextEncoder().encode(pack(s)); let o = ''; for (const c of b) o += String.fromCharCode(c); return btoa(o); };
export const importCode = code => { try { return unpack(new TextDecoder().decode(Uint8Array.from(atob(code.trim()), c => c.charCodeAt(0)))); } catch { return null; } };
export { newState };
