#!/usr/bin/env bash
# v2.97.1 — apaga TODOS os artefactos Actions (9,7 GB) que esgotaram a cota.
# Seguro: as releases mantêm os ficheiros como release assets (não contam p/ cota).
set -uo pipefail
REPO="carsaimz/carsailms"
TOKEN=$(cd /home/z/my-project && git remote get-url origin | sed -E 's#https://[^:]+:([^@]+)@github.com.*#\1#')
page=1; deleted=0; failed=0
while :; do
  ids=$(curl -s -H "Authorization: Bearer $TOKEN" \
    "https://api.github.com/repos/$REPO/actions/artifacts?per_page=100&page=$page" \
    | python3 -c "import json,sys;d=json.load(sys.stdin);print(' '.join(str(a['id']) for a in d.get('artifacts') or []))")
  [ -n "$ids" ] || break
  for id in $ids; do
    code=$(curl -s -o /dev/null -w "%{http_code}" -X DELETE -H "Authorization: Bearer $TOKEN" \
      "https://api.github.com/repos/$REPO/actions/artifacts/$id")
    if [ "$code" = "204" ]; then deleted=$((deleted+1)); else failed=$((failed+1)); echo "⚠️ $id → HTTP $code"; fi
  done
done
echo "apagados=$deleted falhas=$failed"
