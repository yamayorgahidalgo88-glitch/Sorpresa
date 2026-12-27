#!/bin/bash
# Copias de seguridad de las cuentas (Cloudflare KV «grevos-copias»; las hace solas cloudflare/copia.js cada noche a las 2:37 UTC).
#   tools/copia.sh ver                          → qué copias hay
#   tools/copia.sh ahora                        → hace una en los próximos minutos
#   tools/copia.sh restaurar AAAA-MM-DD [ruta…] → vuelve a esa copia (todo, o solo esas rutas, p. ej. users/dani.json). SOLO si lo pide el usuario
# La clave de Cloudflare la pone el entorno (nunca está aquí). Deja el cron cada 2 minutos hasta que termina y luego lo vuelve a poner de noche.
set -e; C=https://api.cloudflare.com/client/v4/accounts/0da15abf9a6656ff564871e797b0631b; K=$C/storage/kv/namespaces/392037cfd97f4a159a3644c4b940b153; NOCHE='37 2 * * *'
cron() { curl -sf -X PUT "$C/workers/scripts/juega/schedules" -H 'Content-Type: application/json' -d "[{\"cron\":\"$1\"}]" >/dev/null; }
val() { curl -s "$K/values/$(python3 -c 'import sys,urllib.parse;print(urllib.parse.quote(sys.argv[1],safe=""))' "$1")"; }
ver() { curl -s "$K/keys?limit=1000" | python3 -c 'import sys,json;[print(k["name"]) for k in json.load(sys.stdin)["result"] if k["name"].endswith("/ok")]'; }
espera() { trap "cron '$NOCHE'" EXIT; cron '*/2 * * * *'; for i in $(seq 1 60); do sleep 15; "$@" && return 0; done; echo 'No ha terminado en 15 minutos'; return 1; }
case "$1" in
  ver) for d in $(ver); do echo "${d%/ok}  $(val "$d")"; done;;
  ahora) d=$(date -u +%F); t=$(date +%s000); lista() { val "$d/ok" | python3 -c 'import sys,json;d=json.load(sys.stdin);sys.exit(0 if d.get("t",0)>'$t' else 1)' 2>/dev/null; }; espera lista; val "$d/ok"; echo;;
  restaurar) [ -n "$2" ] || { echo 'Falta el día'; exit 1; }; o=$(python3 -c 'import sys,json;print(json.dumps({"dia":sys.argv[1],**({"solo":sys.argv[2:]} if len(sys.argv)>2 else {})}))' "${@:2}")
    curl -sf -X DELETE "$K/values/restaurado" >/dev/null || true; curl -sf -X PUT "$K/values/restaurar" --data-binary "$o" >/dev/null; hecho() { val restaurado | grep -q '"t":'; }; espera hecho; val restaurado; echo;;
  *) sed -n 2,6p "$0";;
esac
