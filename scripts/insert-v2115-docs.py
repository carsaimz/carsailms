#!/usr/bin/env python3
# v2.115.0 — docs 4/4 (CHANGELOG ×2 + ROADMAP ×2), idempotente
import pathlib
ROOT = pathlib.Path('/home/z/my-project')
CHANGELOG = """## [v2.115.0] — 2026-10-11

### Correcção crítica — base de dados
- **SITE_SETTINGS ESTAVA EM 93% DA QUOTA (500 MB)** (dono: «public.site_settings acabou ocupando 93% do banco de dados. Database só tem 500MB e ela só pegou 93%. Precisamos fazer algo a respeito») — a causa: os binários da app (APK release + beta, Setup.exe, Portable, AppImage, .deb ≈ 360 MB) viviam em PARTES BASE64 dentro de site_settings (×1,33 de overhead ≈ 480 MB). Solução completa:
  - **Ficheiros → GitHub Release Assets** (grátis, fora da BD): os workflows android-build e desktop-build (windows/linux) já anexam os artefactos à release v X.Y.Z e agora mandam para a plataforma SÓ A META {version, filename, size, tag, asset} — a BD passa de ~480 MB para ~2 KB por tipo.
  - **/api/app-download?kind=… REESCRITA** — proxy em STREAMING do release asset (Accept: application/octet-stream + token GITHUB_TOKEN do servidor; o corpo nunca é carregado em memória): o visitante descarrega directo, sem ver o GitHub (repo privado). Resolve o asset por asset_id guardado na meta (com fallback por nome na tag). Metas antigas (partes) continuam a funcionar por fallback para /download-app.
  - **/api/app-release-upload REESCRITA** — aceita só a meta; modo binário (data/parts) devolve 410 para NENHUM workflow antigo voltar a encher a BD; cada publicação APAGA as partes legado do próprio tipo (auto-limpeza).
  - **/download-app** — o clique abre /api/app-download (descarga nativa do browser, streaming, sem montar nada em JS); fallback base64 mantido para metas antigas; APK debug passa a «-beta.apk» TAMBÉM na GitHub Release (renome antes do attach).
  - **GUARDA 600 KB** em todas as escritas de site_settings (PUT /api/settings, /api/admin-db update/insert, /api/data) — valores maiores devolvem 413 «use GitHub Releases/Storage» — a escombreira nunca mais volta.
  - **Workflow db-migrate (manual)** — varredura final: conta e APAGA todas as linhas app_*_part_* com service_role, lista as chaves restantes (só nomes, valores nunca nos logs) e verifica as 6 metas; idempotente.
- **Nota para o dono** — o Postgres reutiliza o espaço libertado automaticamente (a BD deixa de crescer); para o dashboard mostrar o tamanho reduzido de imediato, rode no SQL Editor: `VACUUM (FULL, ANALYZE) site_settings;`

### Novidades
- **CONFIGURAÇÃO LOCAL DA APP** (dono: «a ideia de fazer um arquivo para algumas configurações locais ainda é válido… pelo menos Firebase e outros dados que podem ser processados localmente») — `public/app-config.json` GERADO no build (scripts/gen-app-config.mjs, hook prebuild + build de export da app) cozinha as env NEXT_PUBLIC_* num JSON estático que viaja DENTRO do pacote: na app (Capacitor) é servido do DISCO e a app arranca com Firebase/Supabase configurados SEM rede e SEM tocar na BD. Resolução em runtime: BD (fb_*) → ficheiro local → env (src/lib/app-config.ts + setFirebaseLocalConfig no store). ⚠️ Só valores PÚBLICOS por design (ids Firebase, Supabase URL + anon, VAPID pública) — segredos (service_role, SMTP, pagamentos, FCM server) continuam SÓ no servidor; encriptar chaves no cliente não as esconde (viajam dentro do APK).
- **CONFIG LOCAL NO BUILD ANDROID** — o export da UI recebe NEXT_PUBLIC_SUPABASE_URL/ANON + NEXT_PUBLIC_FIREBASE_* dos segredos do repo (SUPABASE_URL, SUPABASE_ANON_KEY, FIREBASE_API_KEY, FIREBASE_PROJECT_ID, etc.), para o app-config.json do APK sair completo.

### Verificação
- tsc 0 erros; eslint (ficheiros tocados) 0 erros; build OK; auditoria i18n 2.724 usadas / 0 em falta (sem chaves novas — página de descarga usa strings inline ×8); certificado + factura PDF verdes; YAML dos 3 workflows validado + heredocs python compilados e executados com servidor stub (payload meta-only confirmado). Sem schema novo.

"""
ROADMAP = """### v2.115.0 — 2026-10-11
- **Feito** — BD enxuta: ficheiros da app movidos para GitHub Release Assets (meta-only na BD, /api/app-download em streaming com token do servidor, guarda 600 KB nas escritas de site_settings, db-migrate para purgar as partes base64 ~480 MB); config local public/app-config.json (Firebase/Supabase públicos por design, gerado no build, arranque offline na app).
- **Próximo** — variações de motivo por sub-categoria no certificado.

"""
def top(t, b): return b + t if b not in t else t
def before(t, a, b):
    if b in t: return t
    i = t.find(a)
    if i < 0: raise SystemExit(f'âncora: {a!r}')
    return t[:i] + b + t[i:]
ch = 0
for n in ('CHANGELOG.md', 'CHANGELOG.pt.md'):
    p = ROOT / n; t = p.read_text(encoding='utf-8')
    if '## [v2.115.0]' in t: print(f'SKIP {n}')
    else: p.write_text(top(t, CHANGELOG), encoding='utf-8'); print(f'OK {n}'); ch += 1
for n in ('ROADMAP.md', 'ROADMAP.pt.md'):
    p = ROOT / n; t = p.read_text(encoding='utf-8')
    if '### v2.115.0' in t: print(f'SKIP {n}')
    else: p.write_text(before(t, '### v2.114.0 — 2026-10-11', ROADMAP), encoding='utf-8'); print(f'OK {n}'); ch += 1
print(f'{ch}/4')
