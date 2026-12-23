#!/bin/sh
# OBLIGATORIO antes de publicar: online (anfitrión = invitado) y repetición tienen que dar el mismo resultado.
# Uso: sh tools/antes_de_publicar.sh   (sale con error si algo da DISTINTO)
cd "$(dirname "$0")/.." || exit 1
curl -s -o /dev/null -m 3 localhost:8124/ || (cd bestiario && setsid nohup python3 -m http.server 8124 >/dev/null 2>&1 </dev/null &)
sleep 1; mal=0
for i in 0 1 2 3 4 5 6 7 10 11; do
  out=$(NODE_PATH="$(npm root -g)" timeout 400 node tools/prueba_sincro.js $i 2>&1)
  echo "$out" | grep -E "IGUAL|DISTINTO|^ERR|vs" | cut -c1-90
  echo "$out" | grep -qE "DISTINTO|^ERR|Error:" && mal=1
  [ "$(echo "$out" | grep -c IGUAL)" = 2 ] || mal=1
done
# clasificatoria con dos navegadores de verdad (conexión, marcador y que nadie se quede colgado). Hace falta: PEERJS=ruta a peerjs.min.js y un servidor PeerJS en :9000
if [ -n "$PEERJS" ]; then for c in "" corte servidor; do
  out=$(NODE_PATH="$(npm root -g)" timeout 460 node tools/prueba_online.js 8124 420 $c 2>&1 | grep "FIN\|ATASCADO\|NO TERM"); echo "online $c: $out"; echo "$out" | grep -q BIEN || mal=1
done; else echo "AVISO: sin PEERJS no se ha probado la clasificatoria real (tools/prueba_online.js)"; fi
[ $mal = 0 ] && echo "TODO IGUAL: se puede publicar" || echo "HAY DIFERENCIAS: NO PUBLICAR"
exit $mal
