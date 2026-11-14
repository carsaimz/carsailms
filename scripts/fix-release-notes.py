#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""Clean attribution phrases in hub release notes (carsaimz/carsailms-app)."""
import json, re, subprocess, urllib.request

TOKEN = subprocess.check_output(
    "git remote get-url origin | grep -oP '(?<=://)[^@]+(?=@)' | cut -d: -f2",
    shell=True, text=True).strip()
HUB = 'carsaimz/carsailms-app'

RULES = [
    (r"The owner asked: «[^»]*»\s*— the answer to the server worry is the architecture itself: the model",
     "A lightweight local model (LFM2.5-230M Heretic, quantisation Q4_K_M) is the chatbot's fallback brain, and the model"),
    (r"- \*\*ui: EF — a premium fluid design replaces three\.js\.\*\* The owner asked to «[^»]*»\. The 3D hero swarm",
     "- **ui: EF — a premium fluid design replaces three.js.** The 3D hero swarm"),
    (r"- \*\*ui: EF — decorative animations are out, loading feedback stays\.\*\* The owner's rule: «[^»]*»\. The scroll reveal system",
     "- **ui: EF — decorative animations are out, loading feedback stays.** The scroll reveal system"),
    (r"- \*\*android: DW — push notifications are ALWAYS ON\.\*\* The owner's rule: push doesn't need user permission",
     "- **android: DW — push notifications are ALWAYS ON.** Push doesn't need user permission"),
    (r"\s*— the answer to the server worry is the architecture itself", ''),
]

def api(url, data=None, method='GET'):
    req = urllib.request.Request(url, method=method,
        headers={'Authorization': f'Bearer {TOKEN}', 'Accept': 'application/vnd.github+json'},
        data=json.dumps(data).encode() if data else None)
    with urllib.request.urlopen(req) as r:
        body = r.read()
    return json.loads(body) if body else {}

releases = api(f'https://api.github.com/repos/{HUB}/releases?per_page=20')
for rel in releases:
    if rel['tag_name'] not in ('v2.163.0', 'v2.161.0'):
        continue
    body = rel['body'] or ''
    new = body
    for pat, rep in RULES:
        new = re.sub(pat, rep, new, flags=re.S)
    # second pass: leftover duplicated "The server never generates a token"
    new = re.sub(r"\) — the server never generates a token\. The server never generates a token —",
                 ") — the server never generates a token. A", new)
    if new != body:
        api(f"https://api.github.com/repos/{HUB}/releases/{rel['id']}",
            {'body': new}, method='PATCH')
        left = re.findall(r'.{0,40}(?:owner|dono)[^\n]{0,80}', new, re.I)
        print(rel['tag_name'], 'PATCHED, remaining hits:', [m[:60] for m in left])
    else:
        print(rel['tag_name'], 'no change')
