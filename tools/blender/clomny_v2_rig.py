# clomny: mismo esqueleto que clomny_rig.py, pesos nuevos (Blender, calor) con rerig.py; la falda va solo con la cadera
import os, importlib.util
_sp = importlib.util.spec_from_file_location('_base', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'clomny_rig.py')); _b = importlib.util.module_from_spec(_sp); _sp.loader.exec_module(_b)
BONES = _b.BONES; ROOT = _b.ROOT
FORCE = {'hips': _b.skirt, 'head': lambda G: G[:, 1] > 0.6}
HEAD_BIAS = .08
ARM_LIMIT = 100
