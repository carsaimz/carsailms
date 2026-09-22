#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""v2.38: actualiza CHANGELOG.md, CHANGELOG.pt.md, ROADMAP.md e ROADMAP.pt.md."""
import io, sys, pathlib
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

ROOT = pathlib.Path('/home/z/my-project')
TODAY = '2026-09-23'

EN = f"""## [v2.38.0] — {TODAY}

### New features
- feat: **preview lesson per course (owner request)** — every course can mark **one lesson as a preview** ("Aula prévia"): on the course page the preview row is highlighted and **any visitor — even without an account — can watch it in a dialog** (YouTube/Vimeo embed, direct video, or rich text) with an "Enrol now" call to action; the instructor and admin lesson editors get a dedicated **"Preview lesson"** switch and **enforce a single preview per course** (marking one automatically unmarks the others)
- feat: **collaborator logo slider in the hero (owner request)** — new **brand_logos** table + admin page **Admin → Collaboration** where logos are uploaded **as base64** (name, link, order, active); the home hero keeps the **divider line** and now shows a **CSS marquee** of collaborator logos right beside it (pauses on hover, falls back to names when there is no image)
- feat: **sponsor slider before the footer (owner request)** — the same Collaboration page manages **sponsors**; an elegant marquee strip appears **before the footer on Home and About** (only when there are active sponsors)
- feat: **recipient picker with checkboxes (owner request)** — custom recipients in **notifications** and **email** are no longer typed by hand: a **searchable checklist of users** (name, email, role, select all/none, live counter) is now the picker; notifications get a new `custom` target (server resolves up to 500 users) and the email composer keeps an optional free-email field for external addresses
- feat: **users can manage their notifications (owner request)** — every notification card now has **"mark as read"** and **"delete"** buttons (no modal needed), plus a **"Delete read"** bulk action; the API gains `delete` and `delete_read` actions scoped to the owner
- feat: **Discord integration (owner request)** — new `src/lib/discord.ts` mirrors platform events to the community server via **webhook**: approved payments, enrollments, certificates, published posts, approved donations and staff announcements (each toggleable); **Admin → Settings → Discord** holds the **public invite link** (shows a Discord icon in the footer when set), the webhook (stored server-side only) and a **"Send test"** button (`/api/discord`)
- feat: **Discord bot (owner request)** — `scripts/carsai-discord-bot.mjs` (discord.js, standalone) answers `!carsai ajuda/stats/cursos/top/cert` with **public platform data** (stats, course search, leaderboard, certificate verification)
- feat: **release tags (owner request)** — `scripts/tag-release.mjs` tags the current version (`v2.38.0`) and pushes it **after every deploy**, automatically triggering `android-build` and `build-and-release` workflows

### Fixes
- fix: **cross-language i18n contamination (owner request)** — a full audit found and fixed **text in the wrong language**: **pt had 11 fee texts in Spanish** (exactly the reported "taxa → tasa": cm.*, ky.*, ins.*, wd.*), **sw had 15 texts in Chinese**, **fr had 14 in Arabic**, **de 1 in Arabic**; the **15 fee texts were rewritten in all 8 languages** with the current scheme (25/30% · institution 15/20+10 · materials 15%) — en/es/de also carried **stale 20/25% rates** and are now consistent

### Technical
- chore: schema v2.38 (idempotent) — `brand_logos` table (kind collab/sponsor, base64, order, active) with public read + admin write RLS, and `discord_*` settings seeds
- chore: `/api/views` — new public `brand_logos_public` view (guest-cache included); `/api/data` whitelist gains `brand_logos`
- chore: `/api/notifications` — `custom` target (`user_ids[]`), `delete`/`delete_read` actions; `notifyDataEvent` mirrors events to Discord **before** the SMTP gate (works without SMTP)
- chore: **52 new i18n keys × 8 languages** (col.*, dis.*, nf.*, h.collabs/h.sponsors, co.previewSwitch, em.extraEmails) + **15 fee keys rewritten × 8** — 2164 keys, 0 missing
- chore: bump 2.38.0 (`android-versionCode` 23800)
"""

PT = f"""## [v2.38.0] — {TODAY}

### Novas funcionalidades
- feat: **aula prévia por curso (pedido do dono)** — cada curso pode marcar **uma aula como prévia** ("Aula prévia"): na página do curso a linha fica destacada e **qualquer visitante — mesmo sem conta — pode assisti-la num diálogo** (embed YouTube/Vimeo, vídeo directo ou texto rico) com botão "Inscrever-te"; o editor de aulas do formador e do admin ganha um switch próprio **"Aula prévia"** e **garante uma única prévia por curso** (marcar uma desmarca as outras automaticamente)
- feat: **slider de colaboradores no herói (pedido do dono)** — nova tabela **brand_logos** + página **Admin → Colaboração** onde os logotipos são carregados **em base64** (nome, link, ordem, activo); o herói da home mantém a **linha divisória** e passa a mostrar ao lado um **marquee CSS** com os logotipos dos colaboradores (pausa ao pairar; sem imagem mostra o nome)
- feat: **slider de patrocinadores antes do rodapé (pedido do dono)** — a mesma página gere os **patrocinadores**; uma faixa elegante aparece **antes do rodapé na home e no Sobre** (só quando há patrocinadores activos)
- feat: **selecção de destinatários com checkboxes (pedido do dono)** — o envio personalizado de **notificações** e **e-mails** deixa de ser escrito à mão: uma **lista de utilizadores com pesquisa** (nome, e-mail, papel, todos/ninguém, contador) é agora o selector; as notificações ganham o alvo `custom` (o servidor resolve até 500 utilizadores) e o e-mail mantém um campo opcional para endereços externos
- feat: **utilizador gere as próprias notificações (pedido do dono)** — cada cartão tem agora **"marcar como lida"** e **"apagar"** (sem abrir o modal), além de **"Apagar lidas"**; a API ganha as acções `delete` e `delete_read` limitadas ao dono
- feat: **integração com Discord (pedido do dono)** — novo `src/lib/discord.ts` espelha eventos da plataforma no servidor da comunidade por **webhook**: pagamentos aprovados, inscrições, certificados, posts publicados, doações aprovadas e anúncios do staff (cada um activável); **Admin → Definições → Discord** guarda o **link de convite público** (mostra o ícone Discord no rodapé quando definido), o webhook (só no servidor) e o botão **"Enviar teste"** (`/api/discord`)
- feat: **bot do Discord (pedido do dono)** — `scripts/carsai-discord-bot.mjs` (discord.js, autónomo) responde a `!carsai ajuda/stats/cursos/top/cert` com **dados públicos da plataforma** (estatísticas, pesquisa de cursos, ranking, verificação de certificados)
- feat: **tags de versão (pedido do dono)** — `scripts/tag-release.mjs` marca a tag da versão actual (`v2.38.0`) e envia-a **após cada deploy**, acionando automaticamente os workflows `android-build` e `build-and-release`

### Correcções
- fix: **contaminação de idiomas no i18n (pedido do dono)** — auditoria completa encontrou e corrigiu **textos na língua errada**: o **pt tinha 11 textos de taxas em espanhol** (exactamente o "taxa → tasa" reportado: cm.*, ky.*, ins.*, wd.*), o **sw tinha 15 textos em chinês**, o **fr 14 em árabe** e o **de 1 em árabe**; os **15 textos de taxas foram reescritos nas 8 línguas** com o esquema actual (25/30% · instituição 15/20+10 · materiais 15%) — en/es/de tinham **percentagens antigas (20/25)** e ficaram coerentes

### Técnico
- chore: schema v2.38 (idempotente) — tabela `brand_logos` (kind collab/sponsor, base64, ordem, activo) com leitura pública e escrita admin (RLS) e seeds `discord_*`
- chore: `/api/views` — nova vista pública `brand_logos_public` (com cache de convidados); whitelist do `/api/data` ganha `brand_logos`
- chore: `/api/notifications` — alvo `custom` (`user_ids[]`), acções `delete`/`delete_read`; `notifyDataEvent` espelha no Discord **antes** do gate de SMTP (funciona sem SMTP)
- chore: **52 chaves i18n novas × 8 idiomas** (col.*, dis.*, nf.*, h.collabs/h.sponsors, co.previewSwitch, em.extraEmails) + **15 chaves de taxas reescritas × 8** — 2164 chaves, 0 em falta
- chore: bump 2.38.0 (`android-versionCode` 23800)
"""

for fname, block in [('CHANGELOG.md', EN), ('CHANGELOG.pt.md', PT)]:
    p = ROOT / fname
    src = p.read_text(encoding='utf-8')
    p.write_text(block + '\n' + src, encoding='utf-8')

# ROADMAPs — secção concluída no topo da lista
RM_EN = f"""### v2.38 — preview lessons, collaborator/sponsor sliders, recipient checklist, notification management, Discord, i18n language fixes (2026-09-23)
- [x] **Preview lesson per course**: one lesson marked as free preview, watchable by any visitor in a dialog (single-preview enforced in the editors)
- [x] **Collaborator slider in the hero** (beside the divider) + **sponsor slider before the footer** on Home/About — logos managed as base64 in Admin → Collaboration
- [x] **Recipient checklist** for notifications and email (searchable user list, select all/none) replacing manual typing
- [x] **Users delete / mark-read notifications** (per item + "delete read")
- [x] **Discord integration**: event mirror via webhook (payments, enrollments, certificates, posts, donations, announcements), public invite in the footer, test button and a standalone bot (`!carsai` commands)
- [x] **Release tags**: `tag-release.mjs` tags & pushes `v*` after deploys to trigger the build workflows
- [x] **i18n language fixes**: pt Spanish leftovers, sw Chinese leftovers, fr/de Arabic leftovers + stale 20/25% rates rewritten in all 8 languages (2164 keys, 0 missing)

"""
RM_PT = RM_EN  # a versão pt mantém a mesma estrutura (texto já em pt no ficheiro)

for fname, block in [('ROADMAP.md', RM_EN), ('ROADMAP.pt.md', RM_PT)]:
    p = ROOT / fname
    src = p.read_text(encoding='utf-8')
    anchor = '## ✅ Completed' if fname == 'ROADMAP.md' else '## ✅ Concluído'
    if anchor not in src:
        # pt usa outro título? procura variantes
        for cand in ('## ✅', '## Concluído', '## ✅ CONCLUÍDO'):
            if cand in src:
                anchor = cand
                break
    idx = src.find(anchor)
    line_end = src.find('\n', idx) + 1
    p.write_text(src[:line_end] + '\n' + block + src[line_end:], encoding='utf-8')
    print(f'{fname}: secção v2.38 inserida após "{anchor}"')

print('CHANGELOGs actualizados no topo')
