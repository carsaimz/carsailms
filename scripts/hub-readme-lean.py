#!/usr/bin/env python3
# v2.130.0 — README enxuto do repo de app (carsaimz/carsailms-app)
# dono: «Repo de app não precisa de tantos detalhes, só fale sobre app e um pouco de plataforma»
import base64, json, subprocess, sys, urllib.request

TOKEN_CMD = 'git remote get-url origin | grep -oP "(?<=://)[^@]+(?=@)" | cut -d: -f2'
TOKEN = subprocess.check_output(TOKEN_CMD, shell=True, text=True).strip()

README = """# Carsai LMS — App

Aplicações oficiais do **Carsai LMS** para Android, Windows e Linux. Este repositório é o hub de construção e distribuição: cada versão publicada gera os instaladores e disponibiliza-os na página de descarga da plataforma.

## Descarregar

| Plataforma | Ficheiros |
|---|---|
| 🤖 Android (estável / beta) | `CarsaiLMS-v*-release.apk` · `CarsaiLMS-v*-beta.apk` |
| 🪟 Windows | `CarsaiLMS-Setup-v*.exe` · `CarsaiLMS-Portable-v*.exe` |
| 🐧 Linux | `CarsaiLMS-*-x86_64.AppImage` · `CarsaiLMS-*-amd64.deb` |

Descarga oficial: **https://carsailms.vercel.app/download-app** — mostra a versão, o tamanho e as novidades de cada lançamento. Dentro da app: **Configurações → Actualização** verifica e instala novas versões com o changelog.

## Novidades de cada versão

Cada lançamento traz changelog: na página de descarga, no diálogo de actualização dentro do app e na secção [Releases](../../releases).

## Sobre a plataforma

O [Carsai LMS](https://carsailms.vercel.app) é uma plataforma de ensino moçambicana: cursos com aulas em vídeo/PDF/ao vivo, testes corrigidos automaticamente, certificados com verificação pública, pagamentos M-Pesa/e-Mola, gamificação e apps em 8 idiomas (pt/en/es/fr/de/ar/sw/zh). O código-fonte vive no repositório privado `carsaimz/carsailms` (web + API + base de dados).

## Versões

Semver X.Y.Z publicado automaticamente a cada release do repo principal — cada tag `vX.Y.Z` corresponde à mesma versão nos 6 pacotes (APK estável, APK beta, Windows Setup, Windows Portable, Linux AppImage, Linux .deb).
"""

req = urllib.request.Request(
    'https://api.github.com/repos/carsaimz/carsailms-app/contents/README.md',
    data=json.dumps({
        'message': 'README enxuto: só a app e um pouco da plataforma (dono: «não precisa de tantos detalhes»)',
        'content': base64.b64encode(README.encode()).decode(),
        'sha': '60d72bc00befec3c72f1eb6d442afcc1c79aa7f0',
    }).encode(),
    headers={'Authorization': f'token {TOKEN}', 'Accept': 'application/vnd.github+json'},
    method='PUT',
)
try:
    with urllib.request.urlopen(req) as r:
        print('HTTP', r.status)
        d = json.load(r)
        print('commit:', d.get('commit', {}).get('sha', '')[:12])
except Exception as e:
    print('ERRO:', e)
    sys.exit(1)
