#!/usr/bin/env bash
# v3.1: verifica deploy do commit no GitHub Actions + Vercel (30s de intervalo)
set -u
SHA="${1:-b01dd3c}"
TOKEN="$(cat /tmp/gh.token)"
H="Authorization: Bearer $TOKEN"
for i in $(seq 1 20); do
  echo "── sondagem $i ($(date +%H:%M:%S)) ──"
  ST="$(curl -s -H "$H" "https://api.github.com/repos/carsaimz/carsailms/commits/$SHA/status" | python3 -c "import sys,json;d=json.load(sys.stdin);print(d.get('state'), '|', '; '.join(sorted({s['context']+':'+s['state'] for s in d.get('statuses',[])}))[:220])" 2>/dev/null)"
  echo "vercel-status: $ST"
  AC="$(curl -s -H "$H" "https://api.github.com/repos/carsaimz/carsailms/actions/runs?head_sha=$SHA&per_page=6" | python3 -c "
import sys,json
d=json.load(sys.stdin)
runs=d.get('workflow_runs',[])
for r in runs[:6]:
    print(r['name'],'=>',r['status'],r.get('conclusion') or '')
if not runs: print('(sem runs ainda)')" 2>/dev/null)"
  echo "actions:
$AC"
  # critério EXACTO: estado GERAL do commit == success E nenhuma action em curso
  if echo "$ST" | grep -qE "^success"; then
    if ! echo "$AC" | grep -qE "in_progress|queued"; then
      echo "✅ VERDE — deploy concluído"
      exit 0
    fi
  fi
  if echo "$ST" | grep -qE "^failure|^error" || echo "$AC" | grep -q "failure"; then
    echo "❌ FALHOU — ver detalhes"
    exit 1
  fi
  sleep 30
done
echo "⏳ tempo esgotado — verificar manualmente"
