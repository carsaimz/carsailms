#!/usr/bin/env bash
# Diagnóstico v2.97.1 — onde falhou o android-build/desktop-build no SHA actual?
set -euo pipefail
REPO="carsaimz/carsailms"
SHA=$(cd /home/z/my-project && git rev-parse HEAD)
TOKEN=$(cd /home/z/my-project && git remote get-url origin | sed -E 's#https://[^:]+:([^@]+)@github.com.*#\1#')
WORKFLOW="${1:-}"

curl -s -H "Authorization: Bearer $TOKEN" \
  "https://api.github.com/repos/$REPO/actions/runs?head_sha=$SHA&per_page=30" > /home/z/my-project/scripts/.runs.json

python3 - <<'EOF'
import json
d = json.load(open('/home/z/my-project/scripts/.runs.json'))
for r in d.get('workflow_runs') or []:
    wf = (r.get('path') or '').split('/')[-1]
    if wf in ('android-build.yml', 'windows-build.yml'):
        print(f"RUN {r['id']} {r['name']} event={r['event']} status={r['status']} concl={r['conclusion']} branch={r['head_branch']}")
EOF