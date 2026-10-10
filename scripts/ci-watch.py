#!/usr/bin/env python3
"""Vigia os runs de CI para um SHA — saída compacta e fiável."""
import json, subprocess, sys, time

SHA = sys.argv[1] if len(sys.argv) > 1 else subprocess.run(['git','rev-parse','HEAD'],capture_output=True,text=True).stdout.strip()
URL = subprocess.run(['git','remote','get-url','origin'],capture_output=True,text=True).stdout.strip()
TOKEN = URL.split('://')[1].split('@')[0].split(':')[1] if '@' in URL else ''
WATCH = ('android-build','desktop-build','CI','deploy-vercel','smoke','code-analysis','contributors')

def runs():
    r = subprocess.run(['curl','-s','-H',f'Authorization: token {TOKEN}',
        f'https://api.github.com/repos/carsaimz/carsailms/actions/runs?head_sha={SHA}&per_page=30'],
        capture_output=True, text=True)
    try: return json.loads(r.stdout).get('workflow_runs', [])
    except Exception: return []

for attempt in range(12):
    rs = [x for x in runs() if x['name'] in WATCH]
    lines, bad, done = [], [], 0
    for x in rs:
        c = x['conclusion'] or '-'
        lines.append(f"  {x['name']:16} {x['status']:11} {c}")
        if x['status'] == 'completed':
            done += 1
            if c not in ('success','skipped'): bad.append(x['name'])
    print(f'[{attempt}] runs={len(rs)} concluídos={done}')
    print('\n'.join(lines))
    if rs and done == len(rs):
        print('ALLDONE' + (' BAD:' + ','.join(bad) if bad else ' ALL GREEN'))
        sys.exit(1 if bad else 0)
    time.sleep(45)
print('TIMEOUT — ainda a correr')
sys.exit(2)
