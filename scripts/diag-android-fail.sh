#!/usr/bin/env bash
# Mostra o passo que falhou num run do android-build de um commit (nunca imprime o token).
# Uso: bash scripts/diag-android-fail.sh <sha>
set -euo pipefail
REPO="carsaimz/carsailms"
SHA="${1:?usage: diag-android-fail.sh <sha>}"
TOKEN=$(cd /home/z/my-project && git remote get-url origin | sed -E 's#https://[^:]+:([^@]+)@github.com.*#\1')
RUN_ID=$(curl -s -H "Authorization: Bearer $TOKEN" \
  "https://api.github.com/repos/$REPO/actions/runs?head_sha=$SHA&per_page=30" \
  | python3 -c "import json,sys; d=json.load(sys.stdin); print(next(r['id'] for r in d['workflow_runs'] if r['name']=='android-build'))")
echo "RUN_ID=$RUN_ID"
JOBS=$(curl -s -H "Authorization: Bearer $TOKEN" "https://api.github.com/repos/$REPO/actions/runs/$RUN_ID/jobs?per_page=20")
echo "$JOBS" | python3 -c "
import json,sys
d=json.load(sys.stdin)
for j in d.get('jobs',[]):
    print(f\"JOB {j['name']}: {j['status']} {j['conclusion']}\")
    for s in j.get('steps',[]):
        if s['conclusion'] not in ('success','skipped',None):
            print(f\"  STEP FAILED: {s['name']} -> {s['conclusion']}\")
"
