// Bus de eventos mínimo: los sistemas avisan, el 3D, la interfaz y el sonido escuchan.
export class Bus {
  constructor() { this.m = new Map(); }
  on(ev, fn) { if (!this.m.has(ev)) this.m.set(ev, new Set()); this.m.get(ev).add(fn); return () => this.m.get(ev).delete(fn); }
  emit(ev, data) { const s = this.m.get(ev); if (s) for (const fn of s) fn(data); }
}
