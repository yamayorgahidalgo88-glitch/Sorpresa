# Animaciones de Sevora Galáctica: las de Sevora con las piernas y los brazos algo más contenidos (faldón y mangas anchas) y la capa que ondea.
import os, importlib.util
_s = importlib.util.spec_from_file_location('_a', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'sevora_anim.py')); _a = importlib.util.module_from_spec(_s); _s.loader.exec_module(_a)
X, Y, Z = _a.X, _a.Y, _a.Z; INTERP = {}
K = {'leg.R': .7, 'leg.L': .7, 'arm.L': .8}
CAPA = {'idle': [2, -4, 2], 'walk': [8, 16, 8, 16, 8], 'attack': [0, 4, 20, 14, 0], 'super': [0, -5, 26, 18, 0], 'cheer': [0, 18, 6, 0]}
CLIPS = {n: [(t, {**{b: [(ax, g * (.55 if n in ('super', 'cheer') and b.startswith('arm') and ax == Z else K.get(b, 1))) for ax, g in v] if b != 'loc' else v for b, v in p.items()}, 'capa': [(X, CAPA[n][i])]}) for i, (t, p) in enumerate(c)] for n, c in _a.CLIPS.items()}
