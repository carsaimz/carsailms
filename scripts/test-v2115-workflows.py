#!/usr/bin/env python3
"""Valida os heredocs Python dos workflows v2.115 (compile + execução stub)."""
import ast, json, os, re, subprocess, sys, threading, textwrap
from http.server import BaseHTTPRequestHandler, HTTPServer

FILES = {
    'android': ('.github/workflows/android-build.yml', 'PY'),
    'windows': ('.github/workflows/windows-build.yml', 'PYEOF'),
}
received = []

class H(BaseHTTPRequestHandler):
    def do_POST(self):
        n = int(self.headers.get('content-length', 0))
        received.append(json.loads(self.rfile.read(n).decode()))
        self.send_response(200)
        self.end_headers()
        self.wfile.write(b'{"ok":true,"meta":"app_release_meta","legacy_parts_removed":42}')
    def log_message(self, *a):
        pass

srv = HTTPServer(('127.0.0.1', 0), H)
threading.Thread(target=srv.serve_forever, daemon=True).start()
port = srv.server_address[1]

open('/tmp/stub-app.apk', 'wb').write(b'\x50\x4b\x03\x04' + b'x' * 1024)

fail = 0
for name, (f, marker) in FILES.items():
    src = open(f, encoding='utf-8').read()
    blocks = re.findall(rf"<<'{marker}'\n(.*?)\n\s*{marker}\n", src, re.S)
    print(f'{f}: {len(blocks)} heredoc(s) [{marker}]', flush=True)
    if not blocks:
        print(f'  ✗ nenhum heredoc encontrado'); fail += 1
    for i, b0 in enumerate(blocks):
        b = textwrap.dedent(b0)  # YAML run:| tira a indentação comum — simular
        try:
            ast.parse(b)
        except SyntaxError as e:
            print(f'  ✗ bloco {i}: {e}', flush=True); fail += 1; continue
        if 'base64' in b:
            print(f'  ✗ bloco {i}: contém base64 — v2.115 não deve enviar binário', flush=True); fail += 1; continue
        env = dict(os.environ)
        env.update({'KIND': 'android', 'APP_VERSION': '2.115.0', 'APP_GH_TOKEN': 't',
                    'UPLOAD_URL': f'http://127.0.0.1:{port}/upload'})
        r = subprocess.run([sys.executable, '-c', b, '/tmp/stub-app.apk'],
                           capture_output=True, text=True, env=env)
        if r.returncode != 0:
            print(f'  ✗ execução: {r.stderr[-300:]}', flush=True); fail += 1
        else:
            print(f'  ✓ bloco {i}: compila + executa → {r.stdout.strip().splitlines()[-1][:100]}', flush=True)

assert received, 'nenhum POST chegou ao servidor stub'
last = received[-1]
assert last.get('kind') == 'android' and last.get('tag') == 'v2.115.0' \
    and last.get('filename') == 'stub-app.apk' and isinstance(last.get('size'), int) \
    and 'part' not in last and 'parts' not in last and 'data' not in last, f'payload inesperado: {last}'
print('payload meta OK:', last)
print('RESULTADO:', 'FALHA' if fail else 'TUDO VERDE', flush=True)
sys.exit(1 if fail else 0)
