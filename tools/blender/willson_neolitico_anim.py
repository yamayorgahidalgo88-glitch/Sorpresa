# Animaciones de Willson del Neolítico: las de Willson, con el brazo libre ya caído (no hace falta bajarlo) y la bandeja siempre nivelada.
import importlib.util as _u, os as _o
_s = _u.spec_from_file_location('willson_anim', _o.path.join(_o.path.dirname(_o.path.abspath(__file__)), 'willson_anim.py')); _A = _u.module_from_spec(_s); _s.loader.exec_module(_A)
Z = (0, 0, 1)
def _p(p):
    q = {k: list(v) if isinstance(v, list) else v for k, v in p.items()}; r = [a for a in q.get('arm.R', [])]; base = r[0][1] if r else 0; k = base - 18
    if r: q['arm.R'] = [(Z, k * .55)] + r[1:]; q['hand.R'] = [(Z, -k * .55)] + q['hand.R'][1:]
    if 'arm.L' in q: q['arm.L'] = [(Z, 0)] + [(a, d * (.35 if d > 60 else .6)) for a, d in q['arm.L'][1:]]
    for b in ('leg.R', 'leg.L'):
        if b in q: q[b] = [(a, d * .8) for a, d in q[b]]
    return q
CLIPS = {c: [(t, _p(p)) for t, p in K] for c, K in _A.CLIPS.items()}
INTERP = _A.INTERP
