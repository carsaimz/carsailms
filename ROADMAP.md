# 🗺️ Carsai LMS — ROADMAP

> **Este ficheiro é o TODO vivo do projecto.** Sempre que itens são concluídos, novos itens são adicionados.
> This file is the living TODO of the project. Whenever items are completed, new items are added.

- **Produção:** https://carsailms.vercel.app
- **Repositório:** https://github.com/carsaimz/carsailms (privado)
- **Pacote Android:** `com.carsaimz.lms`
- **Stack:** Next.js + React · Supabase · Firebase · Vercel · Capacitor · CarsaiBot (IA)

---

## ✅ Concluído / Completed

### v1.x — Fundação
- [x] Plataforma LMS completa (cursos, aulas, quizzes, inscrições, progresso)
- [x] Áreas: Estudante, Formador, Administrador
- [x] Pagamentos locais (M-Pesa, e-Mola, M-Kesh, transferência) com comprovativo
- [x] Certificados com código de verificação único
- [x] Blog, contactos (tickets), mensagens, notificações
- [x] PWA instalável + APK Android via Capacitor (GitHub Actions, sem PC)
- [x] i18n: pt, en, es, fr, de, ar (RTL), sw, zh
- [x] CI/CD: 11+ workflows (CI, deploy Vercel, Supabase, releases APK/AAB, dependabot, PR management)

### v2.0 — Instalação e marca
- [x] Wizard de instalação `/wizard` (sem PC): Supabase, admin, site, Firebase, Vercel
- [x] Logos oficial (vermelho/preto) em toda a plataforma + ícones PWA
- [x] Contas demo removidas em v2.4 (ver abaixo)

### v2.1 — IA
- [x] CarsaiBot (chatbot IA) com multi-provedor: Z.ai, OpenAI, Groq, OpenRouter, Gemini, custom
- [x] Contexto da página actual injectado no system prompt (a IA lê o ecrã do utilizador)
- [x] Fallback em cadeia: SDK → variáveis de ambiente → resposta local com contexto do banco

### v2.2 — Conteúdo e conformidade
- [x] Termos, Privacidade e Sobre melhorados, bilingues e editáveis pelo admin
- [x] "Powered by CarsaiBot" no widget de IA

### v2.3 — Comunidade e dados reais
- [x] Página de **Depoimentos** com submissão pública + aprovação no admin
- [x] Página de **Parcerias** (parceiros, apoios, financiamento) + candidatura pública + gestão no admin
- [x] Página de **Doações** (total angariado, objectivo, comprovativo, confirmação no admin)
- [x] Chatbot renderiza **Markdown** (tabelas, listas, código)
- [x] Remoção do "(carsaimz)" da UI (usado apenas como username nas redes sociais)
- [x] Redes sociais no footer (Facebook, Instagram, YouTube, GitHub, LinkedIn, X, TikTok, WhatsApp, Telegram) com campos no admin
- [x] Zero mock: todo o conteúdo vem do banco (estatísticas reais, estados vazios controlados)

### v2.4 — Temas, produção e ferramentas
- [x] **Modo escuro + temas**: claro/escuro/sistema + 5 cores de destaque (Carsai Red, Ocean, Forest, Royal, Mono), persistentes, sem flash
- [x] **Botões legíveis**: primária = vermelho da marca (texto branco) nos dois modos; botões outline em fundos escuros corrigidos
- [x] **Zero referências demo**: contas demo, dados demo e modo demo removidos — só produção
- [x] **Vercel primeiro**: wizard começa pelo token da Vercel e sincroniza automaticamente as credenciais Supabase como variáveis de ambiente; workflow `vercel-env-sync` para CI
- [x] **Chatbot renderiza HTML** (além de Markdown), sanitizado (scripts removidos)
- [x] **Social defaults com username carsaimz** nos ícones do footer (admin pode substituir)
- [x] **Logo vermelho como ícone principal** (fundo branco — legível em claro e escuro)
- [x] **Página Ferramentas**: Pomodoro, Flashcards, Notas rápidas (local) + Verificação pública de certificados (banco real)
- [x] i18n das novidades nos 8 idiomas

### v2.5 — SEO, pesquisa, segurança e relatórios
- [x] **SEO**: robots.txt + sitemap.xml dinâmicos (cursos publicados) + JSON-LD (EducationalOrganization, WebSite, Course) + **páginas SSR por curso** em `/c/[slug]` com metadata OG/Twitter e CTA para a app
- [x] **Command Palette (⌘K / Ctrl+K)**: pesquisa global de cursos (banco real) + navegação rápida por páginas e conta; botão de pesquisa no header
- [x] **Rate limiting** nas APIs públicas: chat 20/5min, auth 30/5min, verify 60/min, data 300/min, settings 120/min, installer 60/min (429 com Retry-After)
- [x] **QR code nos certificados**: cada certificado tem QR que abre `/tools?verify=SERIAL` — a página Ferramentas verifica automaticamente (deep-link)
- [x] **Exportação CSV no admin**: Utilizadores, Pagamentos e Certificados (UTF-8 BOM, separador `;` amigável para Excel)
- [x] i18n das novidades nos 8 idiomas (cp.*, ad.exportCsv, st.qr*)

---

### v2.6 — URLs reais, e-mail SMTP e ícones da app
- [x] **URLs reais (sem `/#/`)**: navegação por History API — `/courses`, `/admin`, `/student/dashboard`, …; catch-all `[[...slug]]`; links antigos `/#/rota` são convertidos automaticamente (QR codes e partilhas continuam a funcionar); sitemap/robots/JSON-LD actualizados
- [x] **i18n 100%**: 652 chaves nos 8 idiomas — preenchidas as 128 chaves que faltavam em Espanhol (Sobre, Virar Formador, Contacto, Termos, Privacidade); script `scripts/i18n-check.ts` verifica completeness
- [x] **E-mails oficiais**: geral `carsaimozambique@gmail.com` e suporte `suporte.carsaimz@gmail.com` (contacto, footer, termos, privacidade, CarsaiBot)
- [x] **SMTP + notificações automáticas**: nodemailer; config no admin (Configurações → Email) com fallback para env `SMTP_*`; e-mails automáticos de boas-vindas, pagamento aprovado/rejeitado, certificado emitido, inscrição, ticket recebido/respondido, doação confirmada, candidatura de parceria — templates com a marca Carsai
- [x] **Envio manual de e-mails**: página admin Email — destinatários (todos / por perfil / lista personalizada), editor rich-text, teste SMTP; log de envios no diário de actividade
- [x] **Ícones da app Android**: assets gerados para `@capacitor/assets` a partir dos ícones do repo `carsailms-app` (logo Carsai sobre gradiente); workflow Android gera ícones/splash automaticamente
- [x] i18n das novidades nos 8 idiomas (em.*)

### v2.7 — Recuperação de palavra-passe, e-mails no idioma do utilizador e slugs garantidos
- [x] **Recuperação de palavra-passe**: "Esqueceu a palavra-passe?" envia link por e-mail; página `/reset-password?token=…` com confirmação; tabela `password_resets` (hash SHA-256, expira em 1 h, uso único, tokens anteriores invalidados); rate limit dedicado 5/15 min
- [x] **E-mails no idioma do utilizador**: preferência em `profiles.preferences.language`, sincronizada automaticamente ao mudar o idioma na UI (e adoptada em novos dispositivos); todos os templates traduzidos nos 8 idiomas; e-mails para a equipa mantêm-se em PT
- [x] **Slug automático**: API gera slug único a partir do título (cursos/posts/categorias), normaliza acentos, resolve colisões (-2, -3); migração SQL preenche slugs vazios; `/c/[slug]` aceita também id como fallback
- [x] i18n das novidades nos 8 idiomas (au.* recuperação)

### v2.8 — Gamificação, blog SSR e perfis de formadores *(actual)*
- [x] **Gamificação completa**: pontos automáticos e idempotentes por acção verificada (lição +10, quiz +25, inscrição +5, curso concluído +100, certificado +50, avaliação +15) via `points_ledger` + RPC `add_points`/`check_badges`; tabelas `user_points`, `badges`, `user_badges` com RLS
- [x] **8 medalhas automáticas**: primeira lição, primeiro quiz, primeiro curso, primeiro certificado e limiares de 100/500/1000/2500 pontos (auto-award configurable pelo admin)
- [x] **Página /student/leaderboard**: top 50 com medalhas 🥇🥈🥉, destaque do utilizador, badges conquistadas, actividade recente e tabela "como ganhar pontos"; cartão de pontos no painel do estudante
- [x] **Admin de gamificação** (`admin/gamification`): estatísticas, CRUD de medalhas, atribuição manual a estudantes, top 10 e últimas pontuações
- [x] **Blog SSR `/b/[slug]`**: JSON-LD Article, canonical, OG/Twitter, fallback por id, posts no sitemap.xml; CTA para a app
- [x] **Perfis de formadores `/t/[id]`**: JSON-LD Person + OfferCatalog, bio/avatar/cursos publicados ligados a `/c/[slug]`; nome do formador na página do curso liga ao perfil
- [x] i18n das novidades nos 8 idiomas (53 chaves gm.*/ad.gam*/n.leaderboard)

---

## 🔜 Próximos itens / Next up (TODO)

### P0 — Essenciais para operação
- [ ] **Re-importar `supabase/schema.sql`** (agora inclui gamificação v2.8: `points_ledger`, `user_points`, `badges`, `user_badges` + RPC + seed de medalhas — tudo idempotente, seguro re-executar) — **bloqueante para gamificação/pontos**
- [ ] Configurar Supabase real (wizard) — **bloqueante para dados**
- [ ] Configurar provedor IA no admin (Configurações → Chatbot) ou env `ZAI_BASE_URL`/`ZAI_API_KEY` na Vercel
- [ ] Conteúdo real: categorias, primeiros cursos, professores, depoimentos e parceiros; primeiro artigo de blog para ver a página `/b/[slug]`
- [ ] Utilizador: colar credenciais SMTP (Gmail app-password) em Configurações → Email e clicar "Testar SMTP" — necessário também para a recuperação de palavra-passe
- [ ] Câmbio MZN/USD e arredondamentos nos preços revisados com o negócio

### P1 — Pagamentos e monetização
- [ ] Integração directa M-Pesa (API Vodacom) — confirmação automática de pagamentos
- [ ] Integração e-Mola / M-Kesh (API oficial) com webhook
- [ ] Stripe/PayPal para pagamentos internacionais
- [ ] Facturação automática (PDF com número fiscal, IVA)
- [ ] Cupões com restrição por curso/categoria e relatório de uso
- [ ] Bursas/descontos por mérito (regras no admin)

### P2 — Aprendizagem
- [ ] Player de vídeo melhorado (velocidade, legendas, marca de água com e-mail do aluno)
- [ ] Download offline de PDFs na app Android (Capacitor Filesystem)
- [ ] Editor de quiz com banco de perguntas reutilizável por curso
- [ ] Trabalhos com prazo + rubricas de avaliação
- [ ] Trilhas de aprendizagem (learning paths) com pré-requisitos
- [ ] Webinars/aulas ao vivo (integração Google Meet/Jitsi)
- [x] Página pública de perfil de formador (bio, cursos, avaliações) — **v2.8: `/t/[id]` com bio, cursos e inscrições**
- [ ] Medalhas por avaliação de formadores / streak de dias seguidos a estudar
- [ ] Desafios semanais ("complete 3 lições esta semana") com recompensas de pontos

### P3 — IA (CarsaiBot)
- [ ] Streaming de respostas (token a token) no widget
- [ ] RAG sobre o conteúdo dos cursos (embeddings no Supabase pgvector) — responde com base nas aulas
- [ ] Voz: falar e ouvir o CarsaiBot (STT/TTS) na app
- [ ] Sugestões proactivas: "revisar aula X", "próximo prazo Y"
- [ ] Geração assistida de quizzes/planos de aula para formadores
- [ ] Painel de conversas no admin (qualidade, perguntas sem resposta → novos conteúdos)
- [ ] CarsaiBot na Command Palette: perguntar directamente no ⌘K
- [ ] CarsaiBot contextualiza gamificação: "falta-te X pontos para a próxima medalha"

### P0 — Acções do utilizador (precisam das suas credenciais/dispositivo)
- [ ] Confirmar ícones gerados no próximo build Android (Actions → android-build → artefacto)
- [ ] Verificar o fluxo completo de recuperação de palavra-passe com SMTP real (pedir link → abrir e-mail → definir nova palavra-passe)

### P4 — Plataforma e infra
- [ ] Notificações push reais (Firebase FCM) configuradas no admin + na app
- [ ] Relatórios em PDF (para além do CSV: vendas, alunos, conclusões com gráficos)
- [ ] Cache e paginação nas listagens grandes (cursos, logs)
- [ ] MFA para admins (Supabase Auth factors)
- [ ] Rate limiting global distribuído (Upstash/Supabase) — actual é por instância
- [ ] Backup automático do Supabase (schedule) + runbook de restauro
- [ ] Monitorização: Sentry (front) + alertas de uptime
- [ ] Testes E2E (Playwright) no pipeline para fluxos críticos (inscrição, pagamento, certificado)
- [ ] Blog SSR (`/b/[slug]`) com JSON-LD Article — **v2.8 concluído**
- [ ] Notificação in-app quando conquista medalha (já inserida pela API; falta campanha na UI de notificações com filtro por tipo)

### P5 — Crescimento
- [ ] SEO avançado: índice de cursos no sitemap com imagens, hreflang para 8 idiomas
- [ ] Programa de referências (link único por aluno com recompensa)
- [ ] Loja de templates/recursos digitais (vendida com M-Pesa)
- [ ] Assinatura premium (acesso ilimitado a um catálogo por mensalidade)
- [ ] App iOS (Capacitor) quando houver conta Apple Developer
- [ ] Parcerias com escolas/empresas: contas institucionais com matrícula em lote

---

## 🧭 Princípios
1. **Só banco de dados** — nenhum conteúdo simulado em produção; estados vazios honestos.
2. **Sem PC** — tudo accionável por UI (wizard/admin) ou GitHub Actions.
3. **Mobile-first** — cada funcionalidade nova tem de funcionar na app Android.
4. **i18n sempre** — qualquer texto novo entra nos 8 idiomas.
5. **Acessibilidade** — contraste verificado nos dois modos de tema.
