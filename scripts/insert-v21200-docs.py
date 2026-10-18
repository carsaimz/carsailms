#!/usr/bin/env python3
# v2.120.0 — docs 4/4 (CHANGELOG ×2 + ROADMAP ×2), idempotente
import pathlib
ROOT = pathlib.Path('/home/z/my-project')
CHANGELOG = """## [v2.120.0] — 2026-10-18

### Correcções e novidades
- **Imagem OG dinâmica em TODAS as páginas (dono: «imagem OG dinâmico: se for URL de curso (ou post), então mostrar imagem/thumbnail e descrição, cada página com título e descrição, incluindo áreas autenticadas»)**: a SPA inteira (rota catch-all) ganhou `generateMetadata` com resolução no banco (`src/lib/route-meta.ts`) — partilhar `/course/<slug>`, `/post/<slug>`, `/path/<slug>`, `/u/<username>` ou `/forum/<id>` mostra o título REAL, a descrição e a **thumbnail/capa** do conteúdo (`/api/thumb`, `/api/cover`); as páginas públicas (cursos, blog, trilhas, fórum, verificar certificado, premium, ranking, ferramentas, etc.) têm título+descrição próprios; as **áreas autenticadas** (aluno, formador, admin, organização, parceiro, perfil) também têm título+descrição e ficam `noindex,nofollow`; a página de download ganhou metadata própria (server layout). Canónicos inteligentes: curso→`/c/<slug>`, post→`/b/<slug>` (as páginas SSR de SEO continuam a fonte canónica).
- **Revogação de matrícula AVISA o estudante (dono: «revogação deve avisar estudante»)**: ao revogar (Admin/Formador → Alunos), o aluno recebe **notificação in-app** — título «Matrícula revogada», com o nome do curso, quem revogou, a lista do que foi apagado (aulas, dúvidas, anotações, testes, trabalhos, certificado) e o caminho para recorrer. Best-effort: nunca bloqueia a operação de revogação.
- **HUB PÚBLICO DE RELEASES — carsaimz/carsailms-app (dono: «Vamos escolher repo carsailms-app… para assets de builds e CHANGELOG de cada versão (releases), assim qualquer um iria baixar no GitHub ou site»)**: o repo público `carsailms-app` foi limpo (conteúdo antigo do protótipo nativo preservado na branch `legacy/v1.1.1`; 16 releases/tags de debug removidas) e virou o hub oficial de distribuição: os binários (APK/EXE/AppImage/deb) vivem nas **Releases** com o **CHANGELOG da própria versão** no corpo. NOVO workflow `release-hub` no hub — faz checkout do repo privado, constrói Android (Capacitor) + Windows (NSIS/Portable) + Linux (AppImage/deb) e publica SOZINHO (schedule a cada 2 h + manual; **minutos ilimitados por ser público — resolve o bloqueio de quota que parava os binários desde 13-10**). Os workflows do repo privado (android-build/windows-build) agora também publicam no hub (cross-repo com PAT, secção do CHANGELOG no corpo). `/api/app-download` e `/api/app-release-upload` apontam para o hub: o streaming pelo servidor mantém-se E o download directo pelo GitHub também funciona (repo público). Para o APK release ASSINADO no hub, o dono cola os segredos `ANDROID_KEYSTORE`/`ANDROID_KEYSTORE_PASSWORD` no hub (o GitHub nunca expõe valores); sem eles, o hub publica o APK beta e os workflows do repo privado continuam a produzir o release assinado quando a quota repuser.

### Verificação
- tsc 0 erros; eslint 0 erros (4 warnings pré-existentes); build OK; auditoria i18n 0 em falta; hub validado com a publicação dos binários 2.119.0 (fecha o gap 2.117→2.119 das apps) e depois 2.120.0.

"""
ROADMAP = """### v2.120.0 — 2026-10-18
- **Feito** — OG dinâmico em toda a SPA (cursos/posts/trilhas/perfis/fórum com thumbnail e descrição reais; áreas autenticadas com título próprio + noindex; download com metadata); revogação de matrícula notifica o estudante in-app; hub público de releases `carsaimz/carsailms-app` — assets + CHANGELOG por versão nas releases, workflow auto-construtor (2 h + manual) resolve a quota do Actions do repo privado.
- **Próximo** — média dos testes a contar para a nota do certificado (peso por tipo); push nativo quando há release nova; pré-visualização ao vivo do motivo no editor; IA auto-legendas para vídeos directos (precisa de provedor de IA).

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
    if '## [v2.120.0]' in t: print(f'SKIP {n}')
    else: p.write_text(top(t, CHANGELOG), encoding='utf-8'); print(f'OK {n}'); ch += 1
for n in ('ROADMAP.md', 'ROADMAP.pt.md'):
    p = ROOT / n; t = p.read_text(encoding='utf-8')
    if '### v2.120.0' in t: print(f'SKIP {n}')
    else: p.write_text(before(t, '### v2.119.0 — 2026-10-18', ROADMAP), encoding='utf-8'); print(f'OK {n}'); ch += 1
print(f'{ch}/4')
