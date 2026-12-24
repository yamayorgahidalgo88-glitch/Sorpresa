# Animaciones de la skin Artur Superhéroe: las de artur_anim.py en espejo (hacha en la mano derecha), con los brazos un poco más recogidos.
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import artur_anim as a
def esp(b): return b.replace('.L', '.#').replace('.R', '.L').replace('.#', '.R')
def espejo(p):
    o = {}
    for b, L in p.items():
        if b == 'loc': o[b] = (-L[0], L[1], L[2]); continue
        k = .8 if b.startswith('arm') else 1; o[esp(b)] = [(ax, (g if ax == a.X else -g) * k) for ax, g in L]
    return o
CLIPS = {n: [(t, espejo(p)) for t, p in L] for n, L in a.CLIPS.items()}
INTERP = {}
