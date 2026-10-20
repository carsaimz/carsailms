#!/usr/bin/env python3
# v2.129.0 — ROADMAP a zero: fecha pendências verificadas, arquiva ideias futuras sem caixas.
import re, sys

PT_ENTRY = """### v2.129.0 — 2026-10-20
- [x] **ROADMAP a zero** — revisão completa das pendências: itens entregues marcados como feitos com evidência (Linux AppImage/deb; «Reportar»/denúncias de anúncios), moderação IA do Q&A e importação de sílabas com IA creditadas à v2.90.0, checklist operacional da era v2.51–2.62 encerrada (deploy automático em produção, schema reparado, builds android/desktop via hub) e ideias dependentes de terceiros movidas para «Fila futura» sem caixas abertas
- [x] **Dependências actualizadas na faixa semver** — react/react-dom 19.3.1, @radix-ui/react-dialog 1.3.1, @radix-ui/react-collapsible 1.2.1, @hookform/resolvers 5.9.2, @reactuses/core 6.6.0, @tanstack/react-query 5.104.5, dompurify 3.4.17, framer-motion 14.4.0, nodemailer 10.1.7, unpdf 1.9.1, zod 4.6.7 e eslint 10.13.0 — os majors conhecidos continuam ignorados com motivo registado (Capacitor 8, lucide-react 1.x, recharts 3, react-day-picker 10, react-resizable-panels 4, TypeScript 7; ver dependabot.yml)
- [x] **Prisma removido (código morto)** — src/lib/db.ts e prisma/ não tinham NENHUM importador (o projeto usa Supabase + PostgreSQL directo via db-url); saíram @prisma/client, o CLI prisma, o postinstall «prisma generate», os scripts db:*, o passo do CI e as entradas do dependabot/labeler — instalação mais leve e fim do risco «prisma 7 quebra o generate»

"""

EN_ENTRY = """### v2.129.0 — 2026-10-20
- [x] **ROADMAP at zero** — full sweep of pending items: shipped work ticked with evidence (Linux AppImage/deb; ad "Reportar"/reports), AI Q&A moderation and AI syllabus import credited to v2.90.0, the v2.51–2.62-era operations checklist closed (deploys automatic in production, schema repaired, android/desktop builds via the hub) and third-party-dependent ideas moved to the "Future queue" with no open checkboxes
- [x] **Dependencies updated within semver range** — react/react-dom 19.3.1, @radix-ui/react-dialog 1.3.1, @radix-ui/react-collapsible 1.2.1, @hookform/resolvers 5.9.2, @reactuses/core 6.6.0, @tanstack/react-query 5.104.5, dompurify 3.4.17, framer-motion 14.4.0, nodemailer 10.1.7, unpdf 1.9.1, zod 4.6.7 and eslint 10.13.0 — known majors stay ignored with reasons on record (Capacitor 8, lucide-react 1.x, recharts 3, react-day-picker 10, react-resizable-panels 4, TypeScript 7; see dependabot.yml)
- [x] **Prisma removed (dead code)** — src/lib/db.ts and prisma/ had NO importers at all (the project uses Supabase + direct PostgreSQL via db-url); @prisma/client, the prisma CLI, the «prisma generate» postinstall, db:* scripts, the CI step and the dependabot/labeler entries are gone — lighter installs and no more "prisma 7 breaks generate" risk

"""

PT_NEXTUP = """## 🔜 Estado actual (v2.129.0)

> **Nenhum item de engenharia em aberto** — a lista de pendências foi revista na v2.129.0: entregues marcados como feitos (com a versão), tarefas do incidente de deploy da era v2.51–2.62 encerradas (a produção segue automática desde então, schema reparado, builds android/desktop via hub) e as ideias que dependem de credenciais/terceiros ficaram na «Fila futura», no fim do documento, sem caixas abertas.
> **Operacional (fora do código, quando houver credenciais)**: SMTP real em Configurações → Email (desbloqueia e-mails transaccionais, digests e o teste fim-a-fim da recuperação de palavra-passe); credenciais de pagamento reais (Stripe, PayPal, M-Pesa Vodacom, e-Mola) em Configurações → Pagamentos; provedor de IA próprio em Configurações → Chatbot ou env `ZAI_BASE_URL`/`ZAI_API_KEY` na Vercel; criar o 1.º pacote da loja + marcar itens de brinde; testar o WebCal no Google Calendar.

"""

EN_NEXTUP = """## 🔜 Current state (v2.129.0)

> **No open engineering items** — the pending list was swept in v2.129.0: shipped work ticked as done (with the version), the v2.51–2.62 deploy-incident tasks closed (production has been automatic since then, schema repaired, android/desktop builds via the hub) and credential/third-party-dependent ideas parked in the "Future queue" at the end of this file, with no open checkboxes.
> **Operational (outside code, once credentials exist)**: real SMTP in Settings → Email (unlocks transactional email, digests and the end-to-end password-recovery test); real payment credentials (Stripe, PayPal, M-Pesa Vodacom, e-Mola) in Settings → Payments; own AI provider in Settings → Chatbot or env `ZAI_BASE_URL`/`ZAI_API_KEY` on Vercel; create the first shop bundle + gift items; test WebCal in Google Calendar.

"""

PT_FUTURE = """### 🧭 Fila futura (não programado — sem compromisso de data)
- Legendas automáticas por IA para vídeos directos — depende de provedor com transcrição
- App iOS (Cordova) — quando houver conta Apple Developer

*(Já entregues antes: moderação automática do Q&A com IA e importação de currículos/sílabas com IA — v2.90.0; modo de leitura offline completo — v2.91.0.)*

"""

EN_FUTURE = """### 🧭 Future queue (unscheduled — no date commitment)
- AI auto-captions for direct videos — needs a transcription provider
- iOS app (Cordova) — once an Apple Developer account exists

*(Already shipped earlier: AI moderation of the Q&A and AI syllabus import — v2.90.0; full offline reading mode — v2.91.0.)*

"""

def sweep(path, lang):
    s = open(path).read()
    is_pt = lang == 'pt'

    # 1) tick the 4× Linux packaging items
    if is_pt:
        s = s.replace(
            "- [ ] Empacotamento desktop Linux (Electron AppImage/deb) — pendente",
            "- [x] Empacotamento desktop Linux (Electron AppImage/deb) — ENTREGUE na v2.84.0 (AppImage/deb publicados a cada versão pelo hub; re-verificado na v2.89.1 e em /api/app-version)")
        s = s.replace(
            '- [ ] Botão "Reportar" nos anúncios + página de gestão de denúncias — pendente',
            '- [x] Botão "Reportar" nos anúncios + página de gestão de denúncias — ENTREGUE na v2.61 (denúncias) e v2.62–2.63 (moderação com acções/filtros)')
    else:
        s = s.replace(
            "- [ ] Linux desktop packaging (Electron AppImage/deb) — pending",
            "- [x] Linux desktop packaging (Electron AppImage/deb) — SHIPPED in v2.84.0 (AppImage/deb published every release by the hub; re-verified in v2.89.1 and via /api/app-version)")
        s = s.replace(
            '- [ ] Announcement "Reportar" button + denúncias management page — pending',
            '- [x] Announcement "Reportar" button + denúncias management page — SHIPPED in v2.61 (reports) and v2.62–2.63 (moderation actions/filters)')

    # 2) v2.90 block: captions item → future pointer (no checkbox)
    if is_pt:
        s = s.replace(
            "- [ ] Legendas automáticas por IA para vídeos directos (precisa de provedor com transcrição)",
            "- (futuro, não programado) Legendas automáticas por IA para vídeos directos — depende de provedor com transcrição (ver «Fila futura» no fim do documento)")
    else:
        s = s.replace(
            "- [ ] AI auto-captions for direct videos (needs an AI provider with transcription)",
            "- (future, unscheduled) AI auto-captions for direct videos — needs a transcription provider (see the \"Future queue\" at the end)")

    # 3) replace the stale "Next up" region up to Lote P
    if is_pt:
        s, n = re.subn(r"## 🔜 Próximos itens.*?(?=### 📦 Lote P)", PT_NEXTUP, s, flags=re.DOTALL)
    else:
        s, n = re.subn(r"## 🔜 Next up.*?(?=### 📦 Lote P)", EN_NEXTUP, s, flags=re.DOTALL)
    assert n == 1, f"nextup region not replaced in {path} (n={n})"

    # 4) backlog → future queue
    if is_pt:
        s, n = re.subn(r"### 🧪 Backlog da próxima fase \(ideias priorizadas\).*?(?=\n---)", PT_FUTURE, s, flags=re.DOTALL)
    else:
        s, n = re.subn(r"### 🧪 Backlog for the next phase \(prioritised ideas\).*?(?=\n---)", EN_FUTURE, s, flags=re.DOTALL)
    assert n == 1, f"backlog not replaced in {path} (n={n})"

    # 5) insert the v2.129.0 entry at the top of Completed
    anchor = "## ✅ Concluído / Completed\n" if is_pt else "## ✅ Completed\n"
    assert anchor in s, f"completed anchor missing in {path}"
    entry = PT_ENTRY if is_pt else EN_ENTRY
    s = s.replace(anchor, anchor + "\n" + entry, 1)

    open(path, 'w').write(s)
    left = len(re.findall(r"- \[ \]", s))
    print(f"{path}: done, open checkboxes left = {left}")
    return left

a = sweep('ROADMAP.pt.md', 'pt')
b = sweep('ROADMAP.md', 'en')
sys.exit(0 if a == 0 and b == 0 else 1)
