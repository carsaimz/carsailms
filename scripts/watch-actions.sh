#!/usr/bin/env bash
# Vigia os runs do GitHub Actions para um commit — imprime só estados, nunca o token.
# Uso: bash scripts/watch-actions.sh <sha> [timeout_seg]
set -euo pipefail
REPO="carsaimz/carsailms"
SHA="${1:?usage: watch-actions.sh <sha> [timeout_seg]}"
TIMEOUT="${2:-600}"
TOKEN=$(cd /home/z/my-project && git remote get-url origin | sed -E 's#https://[^:]+:([^@]+)@github.com.*#\1#')
t0=$(date +%s)
seen=""
while true; do
  json=$(curl -s -H "Authorization: Bearer $TOKEN" \
    "https://api.github.com/repos/$REPO/actions/runs?head_sha=$SHA&per_page=30")
  now=$(date +%s)
  out=$(echo "$json" | python3 -c "
import json,sys
d=json.load(sys.stdin)
runs=d.get('workflow_runs') or []
for r in runs:
    print(f\"{r['name']}|{r['status']}|{r['conclusion']}\")
")
  if [ -z "$out" ]; then
    echo "[$((now-t0))s] sem runs ainda..."
  else
    # imprime apenas mudanças de estado
    if [ "$out" != "$seen" ]; then
      echo "$out" | while IFS='|' read -r name st conc; do
        echo "[$((now-t0))s] $name: $st ${conc:+→ $conc}"
      done
      seen="$out"
    fi
    # termina se nenhum run estiver em curso/pendente
    if ! echo "$out" | rg -q "in_progress|queued|pending|waiting"; then
      fail=$(echo "$out" | rg -c "→ failure|→ timed_out|→ cancelled" || true)
      if [ "$fail" != "0" ]; then echo "RESULTADO: FALHA ($fail run(s))"; exit 1; fi
      echo "RESULTADO: TUDO VERDE"; exit 0
    fi
  fi
  if [ $((now-t0)) -gt "$TIMEOUT" ]; then echo "RESULTADO: TIMEOUT"; exit 2; fi
  sleep 20
done
