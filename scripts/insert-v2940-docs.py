#!/usr/bin/env python3
# -*- coding: utf-8 -*-
# Carsai LMS — v2.94.0: docs (CHANGELOG ×2 + ROADMAP ×2)
# Padrão: idempotente (SKIP se a versão já existir), âncoras v2.93.0,
# datas via .replace('{today}', TODAY) — NUNCA .format().

TODAY = '2026-10-05'

CHANGELOG_EN = """## [v2.94.0] — {today}

### Added / Improved
- Full-page BOOT OVERLAY until the database is ready (owner request): brand logo (object-contain, never stretched) + translated text (boot.loading ×8 languages) + spinner; fades out in 300 ms as soon as the session check finishes; after 4 s on a slow network the message switches to boot.slow — new src/components/boot-overlay.tsx
- FASTER startup (owner request: «site is a bit slow»): boot cache in sessionStorage — profile + settings are restored instantly on return visits (10-minute TTL) while the network revalidates in the background (stale-while-revalidate); first-ever boot still needs the API roundtrip, every other one paints immediately; logout clears the cache
- Deep links `carsailms://` (owner request): the Android package now registers the custom scheme (intent-filter injected by cap-android-patch.mjs into AndroidManifest.xml, idempotent) AND https://carsailms.vercel.app; in-app navigation is handled by the new src/lib/deep-links.ts (strict route parser: 13/13 security tests — rejects embedded external URLs and double-slash tricks), with @capacitor/app v7 listening to appUrlOpen/getLaunchUrl; PWA/web side registers `web+carsailms` in the manifest (protocol_handlers → /?link=%s) and parses ?link= on boot
- Downloads that actually work in the app (owner request): chat attachments (images + documents, DM and groups) now download on the APK via cordova-plugin-file (WebView ignores the download attribute for data-URLs) and show «saved to device»; on the browser the normal <a download> path is kept — shared helper src/lib/download-file.ts
- Permissions clarified: sending documents/images needs NO Android permission — the chat paperclip opens the system document picker (SAF); the only future permission will be notifications, once Firebase keys are added (panel already prepared in v2.93)
- Splash image FIXED (owner request: stretched vertically): the launcher foreground had the logo filling the WHOLE 1024px canvas, outside the adaptive-icon safe zone (66/108) — on Android 12+ the system splash crops/scales it into the icon circle (looks stretched). Now the foreground is regenerated with the logo at 58% centred (scripts/gen_splash_v294.py, sources preserved as assets/*-source.png), splash-port.png (1080×1920) and splash-land.png (1920×1080) give each orientation the right proportions, and the plugin scaleType changed CENTER_CROP → FIT_CENTER (no distortion, letterboxed on the brand background)

"""

CHANGELOG_PT = """## [v2.94.0] — {today}

### Adicionado / Melhorado
- OVERLAY de arranque em página inteira até a base de dados responder (pedido do dono): logo da marca (object-contain, nunca esticado) + texto traduzido (boot.loading ×8 idiomas) + spinner; fade-out de 300 ms assim que a verificação de sessão termina; em rede lenta, após 4 s a mensagem muda para boot.slow — novo src/components/boot-overlay.tsx
- ARRANQUE mais rápido (pedido do dono: «o site é um pouco lento»): cache de boot no sessionStorage — perfil e settings voltam INSTANTANEAMENTE nas visitas seguintes (TTL de 10 minutos) enquanto a rede revalida em fundo (stale-while-revalidate); o primeiro arranque continua a precisar da API, todos os outros pintam logo; o logout limpa a cache
- Deep links `carsailms://` (pedido do dono): o pacote Android passa a registar o esquema personalizado (intent-filter injectado pelo cap-android-patch.mjs no AndroidManifest.xml, idempotente) E o https://carsailms.vercel.app; a navegação interna é tratada pelo novo src/lib/deep-links.ts (parser rigoroso: 13/13 testes de segurança — rejeita URLs externas embutidas e truques de duplo slash), com @capacitor/app v7 a ouvir appUrlOpen/getLaunchUrl; no lado PWA/web o `web+carsailms` fica registado no manifest (protocol_handlers → /?link=%s) e o ?link= é lido no arranque
- Descarregar que funciona na app (pedido do dono): os anexos do chat (imagens + documentos, DM e grupos) passam a gravar no dispositivo via cordova-plugin-file (o WebView ignora o atributo download para data-URLs) e mostram «guardado no dispositivo»; no navegador mantém-se a âncora normal com download — ajudante partilhado src/lib/download-file.ts
- Permissões esclarecidas: enviar documentos/imagens NÃO precisa de permissão Android — o clip do chat abre o seletor de ficheiros do sistema (SAF); a única permissão futura será notificações, quando as chaves Firebase forem adicionadas (painel já preparado na v2.93)
- Imagem do splash CORRIGIDA (pedido do dono: esticada na vertical): o foreground do launcher tinha o logo a preencher TODO o canvas de 1024px, fora da zona segura do ícone adaptativo (66/108) — no Android 12+ o splash do sistema recorta/escala o ícone para o círculo (parece esticado). Agora o foreground é regenerado com o logo a 58% centrado (scripts/gen_splash_v294.py, fontes preservadas como assets/*-source.png), splash-port.png (1080×1920) e splash-land.png (1920×1080) dão a proporção certa a cada orientação, e o scaleType do plugin mudou de CENTER_CROP para FIT_CENTER (sem distorção, letterbox no fundo da marca)

"""

ROADMAP_EN = """### v2.94.0 — {today}
- [x] Full-page boot overlay until the DB responds (logo + spinner + boot.loading ×8, boot.slow after 4 s, 300 ms fade-out)
- [x] Instant repeat boots via sessionStorage cache (profile + settings, 10 min TTL, background revalidate)
- [x] Deep links carsailms:// (Android intent-filter + @capacitor/app + strict parser 13/13; web+carsailms + ?link= fallback)
- [x] Chat attachments download on the APK via cordova-plugin-file («saved to device»)
- [x] Splash/launcher icon fixed: logo inside the adaptive safe zone (58%), port/land splash variants, FIT_CENTER

"""

ROADMAP_PT = """### v2.94.0 — {today}
- [x] Overlay de arranque em página inteira até a BD responder (logo + spinner + boot.loading ×8, boot.slow após 4 s, fade-out de 300 ms)
- [x] Arranques seguintes instantâneos com cache no sessionStorage (perfil + settings, TTL 10 min, revalidação em fundo)
- [x] Deep links carsailms:// (intent-filter Android + @capacitor/app + parser rigoroso 13/13; web+carsailms + fallback ?link=)
- [x] Anexos do chat gravam no dispositivo via cordova-plugin-file («guardado no dispositivo»)
- [x] Splash/ícone do launcher corrigidos: logo dentro da zona segura (58%), variantes port/land, FIT_CENTER

"""

JOBS = [
    ('CHANGELOG.md', '## [v2.93.0]', CHANGELOG_EN),
    ('CHANGELOG.pt.md', '## [v2.93.0]', CHANGELOG_PT),
    ('ROADMAP.md', '### v2.93.0', ROADMAP_EN),
    ('ROADMAP.pt.md', '### v2.93.0', ROADMAP_PT),
]

ok = True
for path, anchor, block in JOBS:
    s = open(path, encoding='utf-8').read()
    if 'v2.94.0' in s:
        print(f'SKIP {path} (v2.94.0 já existe)')
        continue
    if anchor not in s:
        print(f'ERRO âncora não encontrada em {path}: {anchor}')
        ok = False
        continue
    s = s.replace(anchor, block.replace('{today}', TODAY) + anchor, 1)
    open(path, 'w', encoding='utf-8').write(s)
    print(f'OK   {path}')
print('\n✅ docs v2.94.0' if ok else '\n❌ falhou')
