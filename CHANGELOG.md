# 📝 Changelog — Carsai LMS

Todas as alterações notáveis deste projecto são documentadas aqui (PT/EN).
All notable changes to this project are documented here (PT/EN).

Formato baseado em / Format based on [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/).

## [v2.6.0] — 2026-09-17

### Novas funcionalidades / Features
- feat: **URLs reais** — substituído o hash-router (`/#/courses`) por History API (`/courses`, `/admin`, `/student/...`); rota catch-all `[[...slug]]`; links antigos com `#/` são convertidos automaticamente (compatibilidade com QR codes e partilhas) / real path routing with legacy hash auto-migration
- feat: **sistema de e-mail SMTP** — nodemailer + templates com a marca Carsai; notificações automáticas: boas-vindas no registo, pagamento aprovado/rejeitado, certificado emitido, inscrição em curso, ticket recebido, resposta do suporte, doação confirmada, candidatura de parceria / full SMTP email system with branded templates and automatic transactional notifications
- feat: **página admin Email** — envio manual para todos os utilizadores, por perfil ou lista personalizada (máx. 500), editor rich-text, registo no diário de actividade / admin manual email sending
- feat: **Configurações → Email** — host/porta/utilizador/palavra-passe/seguro/remetente + e-mail de suporte + botão "Testar SMTP" (fallback: variáveis `SMTP_*` na Vercel)
- feat: **ícones oficiais da app Android** — `assets/` para `@capacitor/assets` (ícone 1024, foreground/background adaptativos, splash 2732) gerados a partir dos ícones do repo `carsailms-app`; workflow Android gera automaticamente / official Android launcher icons via @capacitor/assets

### Corrigido / Fixed
- fix: i18n **completo** — 128 chaves em falta em Espanhol traduzidas (Sobre, Virar Formador, Contacto, Termos, Privacidade, ajuda de documentos); 652 chaves × 8 idiomas verificados por script
- fix: e-mails oficiais actualizados — geral `carsaimozambique@gmail.com`, suporte `suporte.carsaimz@gmail.com` (footer, contacto, termos, privacidade, CarsaiBot, schema seed)

### Técnico / Technical
- chore: bump 2.6.0; `@capacitor/assets` como devDependency; sitemap com todas as páginas públicas reais
- i18n: chaves em.* nos 8 idiomas

## [v2.5.0] — 2026-09-17

### Novas funcionalidades / Features
- feat: **SEO completo** — robots.txt, sitemap.xml dinâmico (cursos publicados do banco), JSON-LD EducationalOrganization + WebSite no layout e páginas SSR por curso em `/c/[slug]` com metadata OG/Twitter e JSON-LD Course / full SEO with dynamic sitemap, JSON-LD and SSR course landing pages
- feat: **Command Palette (⌘K / Ctrl+K)** — pesquisa global com cursos publicados (banco real), navegação por páginas e acções de conta; botão de pesquisa no header / global search + quick navigation
- feat: **QR code nos certificados** — cada certificado mostra QR que abre a verificação automática em `/#/tools?verify=SERIAL` / certificates now carry a QR code that opens automatic verification
- feat: **Exportação CSV no admin** — Utilizadores, Pagamentos e Certificados (UTF-8 BOM + `;` para Excel) / CSV export for users, payments and certificates

### Segurança / Security
- feat: **Rate limiting** nas APIs públicas — chat 20/5min, auth 30/5min, verify 60/min, data 300/min, settings 120/min + 30/min (PUT), installer 60/min; respostas 429 com `Retry-After` / in-memory sliding-window rate limiting on all public APIs

### Corrigido / Fixed
- fix: robots.txt antigo em `public/` sombreava o novo gerado pela app — removido / removed stale static robots.txt that shadowed the app-generated one

### Técnico / Technical
- chore: bump 2.5.0 (package.json, capacitor, footer); dependências actualizadas pelo Dependabot (50 minor/patch)
- i18n: chaves cp.* (palette), ad.exportCsv, st.qr* nos 8 idiomas

## [v2.4.0] — 2026-09-17

### Novas funcionalidades / Features
- feat: modo escuro + temas — claro/escuro/sistema com 5 cores de destaque (Carsai Red, Ocean, Forest, Royal, Mono), persistentes e sem flash / dark mode + themes with 5 accents (`15a1c39`-range — @carsaimz)
- feat: página **Ferramentas** — Pomodoro, Flashcards, Notas rápidas e Verificação pública de certificados por código (banco real) / Tools page with certificate verification
- feat: wizard começa pela **Vercel** e sincroniza automaticamente as credenciais Supabase como variáveis de ambiente / wizard starts with Vercel token and auto-syncs Supabase env vars
- feat: workflow `vercel-env-sync` (CI) para sincronizar env vars Supabase → Vercel
- feat: chatbot renderiza **HTML** além de Markdown (sanitizado) / chatbot renders sanitized HTML
- feat: footer social com username `carsaimz` por omissão em 8 redes (admin pode substituir)

### Correcções / Bug fixes
- fix: botões outline em fundos escuros ficavam brancos com texto branco (invisíveis) — corrigido com `bg-transparent` / fixed invisible white-on-white buttons
- fix: cor primária = vermelho da marca com texto branco (legível nos dois modos)
- fix: ícone principal agora é o **logo vermelho** sobre fundo branco (legível no modo escuro)

### Removido / Removed
- remove: todas as referências demo — contas demo, dados demo, modo DEMO, badge "Modo Demo" / all demo references removed — production only

### Documentação / Documentation
- docs: **ROADMAP.md** — TODO vivo do projecto (fases P0–P5)

## [v2.1.1] — 2026-09-17

### Correcções / Bug fixes
- fix: android-build anexa APKs à release via workflow_run (GITHUB_TOKEN não dispara workflows em tag) (`fe144d4` — @carsaimz)
- fix: typecheck 100% verde — 0 erros TS em todo o projecto / full green typecheck (`f1d6f41` — @carsaimz)

### CI/CD & Infra / CI/CD & Infra
- chore: remover log tsc do repo / remove tsc log from repo (`f6ad393` — @carsaimz)

## [v2.1.0] — 2026-09-17

### Novas funcionalidades / Features
- feat: Carsai LMS v2.0 — Next.js 16 + Supabase + Capacitor (`a4d36b1` — @carsaimz)

### Documentação / Documentation
- docs: worklog (`cf84d8e` — @carsaimz)

### CI/CD & Infra / CI/CD & Infra
- ci: CI/CD 'Sem PC' completo — 11 workflows, CarsaiBot, docs bilíngues (`7433042` — @carsaimz)

### Outros / Other
- d44ae80a-d6bb-4cbd-931a-8a4c8a93263a (`720ce1b` — @carsaimz)
- Initial commit (`68c23dd` — @Z User)

## [v2.0.1] — 2026-09-17

### Correcções / Bug fixes
- Corrigida a variável de inscrição (enrollment) em `/api/views course_learn` / Fixed enrollment variable in `/api/views course_learn`

### Outros / Other
- Adicionadas capturas de ecrã da plataforma / Added platform screenshots

## [v2.0.0] — 2026-09-17

### Novas funcionalidades / Features
- Reconstrução completa: Next.js 16 + TypeScript + Supabase + Capacitor / Full rebuild: Next.js 16 + TypeScript + Supabase + Capacitor
- 3 áreas: estudante, instrutor e admin + site público / 3 areas: student, instructor and admin + public site
- Sala de aula: vídeo YouTube/Vimeo, texto rico, PDF e quizzes auto-corrigidos / Classroom: YouTube/Vimeo video, rich text, PDF and auto-graded quizzes
- Pagamentos locais com comprovativo: M-Pesa, e-Mola, M-Kesh, PayPal / Local payments with receipt: M-Pesa, e-Mola, M-Kesh, PayPal
- Certificados, mensagens, tickets, notificações, cupons, avaliações / Certificates, messages, tickets, notifications, coupons, reviews
- Chatbot IA multi-provedor (Z.ai/GLM, OpenAI, Groq, OpenRouter, Gemini, custom) com contexto do banco de dados / Multi-provider AI chatbot with database context
- 8 idiomas: PT, EN, ES, FR, DE, AR-RTL, SW, ZH / 8 languages
- Wizard de instalação web (`/#/wizard`) + instalador CLI / Web installation wizard + CLI installer
- Modo demo automático sem Supabase / Automatic demo mode without Supabase
- PWA instalável / Installable PWA
- Capacitor: shell Android leve (`com.carsaimz.lms`) / Lightweight Android shell

### Documentação / Documentation
- README e INSTALACAO com guias completos / Complete guides

## [v1.0.0] — 2026-09-16

### Outros / Other
- Sistema LMS PHP+MySQL original (19 tabelas) — legado / Original PHP+MySQL LMS system (19 tables) — legacy
