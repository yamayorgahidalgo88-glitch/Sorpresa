# Animaciones de Mory cavernícola: las del Mory normal, pero el cañón (pieza suelta) retrocede en línea recta en vez de girar, para que no se vea el hueco.
import importlib.util as _u, os as _o
def _m(f):
    s = _u.spec_from_file_location(f, _o.path.join(_o.path.dirname(_o.path.abspath(__file__)), f + '.py')); m = _u.module_from_spec(s); s.loader.exec_module(m); return m
_A = _m('mory_anim'); X = (1, 0, 0)
RET = {'attack': {.08: .012, .16: -.045, .34: -.03}, 'super': {.2: .012, .4: .015, .55: -.05, .75: -.035}, 'cheer': {.2: -.03, .6: -.03}}
def _c(clip, t, p):
    p = {k: v for k, v in p.items() if not k.startswith('wheel') and k != 'turret'}; p['loc:turret'] = (0, 0, RET.get(clip, {}).get(t, 0)); return p
CLIPS = {c: [(t, _c(c, t, p)) for t, p in K] for c, K in _A.CLIPS.items() if c != 'walk'}
Z = (0, 0, 1)
CLIPS['walk'] = [(0.0, {'hips': [(X, 1.5), (Z, 1.6)], 'head': [(X, 1), (Z, -2)], 'loc': (0, .004, 0)}), (.12, {'hips': [(X, -1)], 'head': [(X, 3)], 'loc': (0, .014, 0)}),
 (.24, {'hips': [(X, 1.5), (Z, -1.6)], 'head': [(X, 1), (Z, 2)], 'loc': (0, .004, 0)}), (.36, {'hips': [(X, -1)], 'head': [(X, 3)], 'loc': (0, .014, 0)}), (.48, {'hips': [(X, 1.5), (Z, 1.6)], 'head': [(X, 1), (Z, -2)], 'loc': (0, .004, 0)})]
INTERP = {}
