# peipo: mismo esqueleto que peipo_rig.py, pesos nuevos (Blender, calor) con rerig.py
import os, importlib.util
_sp = importlib.util.spec_from_file_location('_base', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'peipo_rig.py')); _b = importlib.util.module_from_spec(_sp); _sp.loader.exec_module(_b)
BONES = _b.BONES; ROOT = getattr(_b, 'ROOT', (0.0, 0.0, 0.0))
KEEP = ['bomb', 'hand.R', 'hand.L']

HEAD_BIAS = .08
