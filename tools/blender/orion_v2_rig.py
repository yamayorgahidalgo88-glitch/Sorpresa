# orion: mismo esqueleto que orion_rig.py, pesos nuevos (Blender, calor) con rerig.py
import os, importlib.util
_sp = importlib.util.spec_from_file_location('_base', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'orion_rig.py')); _b = importlib.util.module_from_spec(_sp); _sp.loader.exec_module(_b)
BONES = _b.BONES; ROOT = getattr(_b, 'ROOT', (0.0, 0.0, 0.0))
KEEP = ['hand.R', 'hand.L', 'rocks']

HEAD_BIAS = .08
