# Une huesos en uno para que esa parte no se deforme. uso: rigido.py entrada.glb salida.glb destino hueso1,hueso2…   |   --duro hueso: esa pieza deja de mezclarse con el resto
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from despegar import *
m = Modelo(sys.argv[1]); W = m.W.copy()
if sys.argv[3] == '--duro': i = m.names.index(sys.argv[4]); k = W[:, i] > .5; W[k] = 0; W[k, i] = 1; W[~k, i] = 0
else:
    d = m.names.index(sys.argv[3])
    for b in sys.argv[4].split(','): i = m.names.index(b); W[:, d] += W[:, i]; W[:, i] = 0
W /= W.sum(1, keepdims=True); escribir(m, sys.argv[2], np.arange(len(m.V)), m.V, W, m.F); print(sys.argv[2], medir(Modelo(sys.argv[2])))
