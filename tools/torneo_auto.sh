#!/bin/bash
# Torneo AUTOMÁTICO para un personaje nuevo o cambiado. Se lanza UNA vez en segundo plano y deja un resumen corto.
#   uso: tools/torneo_auto.sh <personaje> [partidas_equipos=300] [estrellas=2]
#   ej.: tools/torneo_auto.sh sise            (tarda ~3 min; el resultado queda en /tmp/torneo_<personaje>/resumen.txt)
# Solo simula lo que hace falta: sus duelos 1v1 contra todos y N partidas de equipos con él siempre dentro.
set -e
C=${1:?personaje}; N=${2:-300}; ST=${3:-2}; D=/tmp/torneo_$C; R=$(cd "$(dirname "$0")/.." && pwd)
rm -rf $D; mkdir -p $D
curl -s -o /dev/null localhost:8124/index.html || (cd $R/bestiario && nohup python3 -m http.server 8124 >/dev/null 2>&1 &) ; sleep 2
cd $R
P=$((N/3))
for k in a b c; do FORCE=$C node tools/torneo.js team $P $D/team_$k.json $ST > $D/$k.log 2>&1 & done
ONLY=$C node tools/torneo.js duel 0 $D/duel.json $ST > $D/duel.log 2>&1 &
wait
python3 - "$C" "$D" <<'PY' > $D/resumen.txt
import json,sys,glob
c,d=sys.argv[1:3]
t=[x for f in sorted(glob.glob(d+'/team_*.json')) for x in json.load(open(f))]
w=sum(1 for x in t if x['w']=='p'); n=len(t)
du=json.load(open(d+'/duel.json')); dw=0; lose=[]
o={}
for x in du:
    me='p' if x['a']==c else 'e'; opp=x['b'] if me=='p' else x['a']; o.setdefault(opp,0); o[opp]+= x['w']==me
dw=sum(v for v in o.values()); 
print(f"{c}: EQUIPOS {100*w/max(1,n):.1f} % ({n} partidas) · DUELOS {100*dw/max(1,len(du)):.1f} % ({len(du)}) · empata/pierde con: {', '.join(sorted(k for k,v in o.items() if v<2))}")
sup=0
for f in glob.glob(d+"/*.log"):
    for l in open(f):
        if l.startswith("SUPERS"): sup+=json.loads(l[7:]).get(c,0)
print(f"Súpers usados por {c}: {sup} en {n+len(du)} partidas")
print("Referencia: lo normal en equipos es 50-55 %; por encima de 60 % es fuerte.")
PY
cat $D/resumen.txt
