#!/usr/bin/env python3
"""Poll GitHub commit status + Actions runs until deploy finishes (or timeout)."""
import json, re, subprocess, sys, time, urllib.request

URL = subprocess.check_output(["git", "remote", "get-url", "origin"], text=True).strip()
TOKEN = re.search(r"//[^\s/:]+:([^@]+)@", URL).group(1)
SHA = sys.argv[1] if len(sys.argv) > 1 else subprocess.check_output(["git", "rev-parse", "HEAD"], text=True).strip()
HDR = {"Authorization": f"token {TOKEN}", "Accept": "application/vnd.github+json", "User-Agent": "deploy-watch"}

def get(url):
    req = urllib.request.Request(url, headers=HDR)
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.loads(r.read().decode())

deadline = time.time() + 1500
verdict = None
while time.time() < deadline:
    try:
        st = get(f"https://api.github.com/repos/carsaimz/carsailms/commits/{SHA}/status")
        runs = get(f"https://api.github.com/repos/carsaimz/carsailms/actions/runs?head_sha={SHA}&per_page=3")
        states = [s["state"] for s in st.get("statuses", [])]
        run = runs["workflow_runs"][0] if runs.get("workflow_runs") else None
        print(f"[{time.strftime('%H:%M:%S')}] status={st.get('state')} ({len(states)} checks) actions={run['status'] if run else '-'}:{run['conclusion'] if run else '-'}", flush=True)
        if st.get("state") in ("success", "failure") and (not run or run["status"] == "completed"):
            verdict = st.get("state")
            break
    except Exception as e:
        print("poll-err", e, flush=True)
    time.sleep(30)

if verdict == "success":
    print("DEPLOY_SUCCESS")
else:
    print("DEPLOY_FAIL", verdict)
    sys.exit(1)
