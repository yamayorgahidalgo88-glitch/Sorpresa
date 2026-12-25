# Umbra Caballero: los clips de Umbra sin los huesos que esta malla no tiene (garras sueltas), con los giros de brazos un poco más cortos por la armadura.
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from umbra_anim import CLIPS as C0
from umbra_caballero_rig import BONES
K = {'arm': .8, 'fore': .8}
CLIPS = {c: [(t, {b: (v if b in ('loc', 'root') else [(a, d * K.get(b.split('.')[0], 1) * (3 if b.startswith('shard') else 1)) for a, d in v]) for b, v in p.items() if b in ('loc', 'root') or b in BONES}) for t, p in ks] for c, ks in C0.items()}
INTERP = {}
