# Animaciones de Sise, chamán del Paleolítico: las de Sise, con los brazos ya caídos (sin BAJA) y el ala, que es enorme, más contenida.
import importlib.util as _u, os as _o
_s = _u.spec_from_file_location('sise_anim', _o.path.join(_o.path.dirname(_o.path.abspath(__file__)), 'sise_anim.py')); _A = _u.module_from_spec(_s); _s.loader.exec_module(_A)
def _p(p):
    q = {k: list(v) if isinstance(v, list) else v for k, v in p.items()}
    q['arm.R'] = [(a, d * (.78 if abs(d) > 60 else .85)) for a, d in q['arm.R'][1:]] or [((1, 0, 0), 0)]
    q['arm.L'] = [(a, d * (.62 if abs(d) > 60 else .7)) for a, d in q['arm.L'][1:]] or [((1, 0, 0), 0)]
    q['hand.L'] = [(a, d * .7) for a, d in q['hand.L']]
    for b in ('leg.R', 'leg.L'):
        if b in q: q[b] = [(a, d * .8) for a, d in q[b]]
    return q
CLIPS = {c: [(t, _p(p)) for t, p in K] for c, K in _A.CLIPS.items()}
INTERP = _A.INTERP
