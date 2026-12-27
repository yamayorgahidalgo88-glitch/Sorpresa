# Animaciones de Gabriel Infectado: las de Gabriel (gabriel_anim.py) y la punta de la aguja, que entra y sale por el otro lado de la cabeza a la vez que la jeringuilla.
import os, sys; D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, D)
import gabriel_zombi_rig as G; sys.modules['gabriel_rig'] = G
exec(open(os.path.join(D, 'gabriel_anim.py')).read().split('def clip(')[0])
_arma = arma
def arma(q):
    d = _arma(q); f = q['fuera']; k = f if f >= 0 else .19 * min(1, -f / .155); d['loc:aguja'] = tuple(-np.array(G.EJE) * k); return d
exec('def clip(' + open(os.path.join(D, 'gabriel_anim.py')).read().split('def clip(')[1])
