# Animaciones de Clomny zombi: las de Clomny con aire de zombi (cabeza ladeada, cuerpo que se balancea) y el muñón izquierdo casi quieto.
import importlib.util as _u, os as _o
_s = _u.spec_from_file_location('clomny_anim', _o.path.join(_o.path.dirname(_o.path.abspath(__file__)), 'clomny_anim.py')); _A = _u.module_from_spec(_s); _s.loader.exec_module(_A)
X, Y, Z = (1, 0, 0), (0, 1, 0), (0, 0, 1)
def _p(p, c):
    q = {k: list(v) if isinstance(v, list) else v for k, v in p.items()}; q['hand.L'] = [(X, 0)]; q['arm.L'] = [(a, d * .8) for a, d in q.get('arm.L', [])] or [(X, 0)]
    if c in ('idle', 'walk'): q['head'] = q.get('head', []) + [(Z, 7)]; q['chest'] = [(a, d * 1.8) for a, d in q.get('chest', [])] + [(X, 4)]
    if 'hand.R' in q: q['hand.R'] = [(a, d * .88 if a == X else d) for a, d in q['hand.R']]
    return q
CLIPS = {c: [(t, _p(p, c)) for t, p in K] for c, K in _A.CLIPS.items()}
INTERP = _A.INTERP
