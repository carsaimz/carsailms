#!/usr/bin/env python3
"""Monitor dos runs de Actions para um SHA (uso: python3 mon.py <sha> [loop])."""
import json, subprocess, sys, time, urllib.request

TOKEN = subprocess.run(['git', 'remote', 'get-url', 'origin'], capture_output=True, text=True, cwd='/home/z/my-project').stdout.strip()
TOKEN = TOKEN.split('//')[1].split('@')[0].split(':')[1]
NAMES = {'deploy-vercel', 'ci', 'smoke', 'android-build', 'desktop-build'}
sha = sys.argv[1]
loop = len(sys.argv) > 2 and sys.argv[2] == 'loop'

def fetch():
    req = urllib.request.Request(
        f'https://api.github.com/repos/carsaimz/carsailms/actions/runs?head_sha={sha}&per_page=20',
        headers={'Authorization': f'Bearer {TOKEN}', 'Accept': 'application/vnd.github+json', 'User-Agent': 'mon'})
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.load(r)

while True:
    d = fetch()
    rs = [r for r in d.get('workflow_runs', []) if r['name'] in NAMES]
    for r in rs:
        print(f"{r['name']:14} {r['status']:11} {r['conclusion'] or ''}")
    done = bool(rs) and all(r['status'] == 'completed' for r in rs)
    print('ALL_DONE' if done else 'WAITING', flush=True)
    if done or not loop:
        break
    time.sleep(45)
