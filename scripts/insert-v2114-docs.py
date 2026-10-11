#!/usr/bin/env python3
# v2.114.0 — docs 4/4 (CHANGELOG ×2 + ROADMAP ×2), idempotente
import pathlib
ROOT = pathlib.Path('/home/z/my-project')
CHANGELOG = """## [v2.114.0] — 2026-10-11

### Novidades & melhorias do dono
- **CTA «BAIXAR APLICATIVO» SÓ NO SITE** (dono: «gostaria que adicionasse um botão, opção, ou secção para baixar o aplicativo (só deve aparecer no site)») — novo botão no herói (testid hero-appdl) + secção nova na página inicial com 3 cartões (Android / Windows / Linux) que descrevem os 6 tipos reais de descarga e levam a /download-app; escondido DENTRO das apps (detecção nova isWebsite() em app-shell: bundle da app NEXT_PUBLIC_APP_BUNDLE=1, Capacitor.isNativePlatform() e user-agent Electron) — quem já tem a app não vê publicidade à descarga; render só após o mount (zero desvio de hidratação).
- **PUSH NATIVO (FCM) NA APP ANDROID** (dono: ideia de «arquivo criptografado com variáveis para usar localmente» + «notificações push não entram sem app aberta») — o canal nativo verdadeiro chegou: plugin @capacitor/push-notifications no build Android, pedido de permissão + registo na arranque da app, token FCM gravado em push_tokens (provider 'fcm', action register_push existente) com retry 5× enquanto a sessão carrega, e toque na notificação abre o link interno com a validação parseDeepLink (mesma protecção anti-URL-externa dos deep links). O servidor JÁ enviava por FCM HTTP v1/legacy — agora as apps nativas finalmente recebem MESMO COM A APP FECHADA (o Google Play services acorda o listener; não é preciso ler a base de dados nem manter a app aberta). google-services.json entra via segredo novo GOOGLE_SERVICES_JSON (passo novo no android-build; sem o segredo o build compila igual e nada muda — o patch v2.87 só liga o plugin gradle quando o ficheiro existe).
- **HIGIENE ESLINT** — 3 erros da regra react-hooks v7 em código OAuth/pagamento corrigidos (setState diferido no effect do AuthPage; window.location.href → window.location.assign no redirect OAuth e no checkout premium); ficheiros tocados: 0 erros / 1 aviso pré-existente (redirect externo Supabase).
- **LIMPEZA** — ficheiros não rastreados alheios ao repo removidos (duplicado antigo da rota / que conflitava com [[...slug]], experimentos stt/tts/carsai-brain nunca commitados, config.xml/www Cordova, build-and-release.yml nunca activo) — build local volta a ficar determinístico.

### Verificação
- tsc 0 erros; eslint (ficheiros tocados) 0 erros / 1 aviso pré-existente; build OK; auditoria i18n 2.724 usadas / 0 em falta (7 chaves novas ×8: h.appBtn + appdl.*). Sem schema novo. Android + desktop builds disparam em TODO push; o passo google-services.json só actua com o segredo definido.

"""
ROADMAP = """### v2.114.0 — 2026-10-11
- **Feito** — CTA «baixar aplicativo» só no site (botão no herói + secção com Android/Windows/Linux → /download-app; escondido dentro das apps via isWebsite); push NATIVO FCM na app Android (plugin, registo de token com retry, tap→navegação validada, google-services.json via segredo GOOGLE_SERVICES_JSON); 3 fixes react-hooks v7 (OAuth/pagamento); limpeza de ficheiros não rastreados alheios.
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
    if '## [v2.114.0]' in t: print(f'SKIP {n}')
    else: p.write_text(top(t, CHANGELOG), encoding='utf-8'); print(f'OK {n}'); ch += 1
for n in ('ROADMAP.md', 'ROADMAP.pt.md'):
    p = ROOT / n; t = p.read_text(encoding='utf-8')
    if '### v2.114.0' in t: print(f'SKIP {n}')
    else: p.write_text(before(t, '### v2.113.0 — 2026-10-11', ROADMAP), encoding='utf-8'); print(f'OK {n}'); ch += 1
print(f'{ch}/4')
