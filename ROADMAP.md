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
- [x] Wizard de instalação `/#/wizard` (sem PC): Supabase, admin, site, Firebase, Vercel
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

### v2.4 — Temas, produção e ferramentas *(actual)*
- [x] **Modo escuro + temas**: claro/escuro/sistema + 5 cores de destaque (Carsai Red, Ocean, Forest, Royal, Mono), persistentes, sem flash
- [x] **Botões legíveis**: primária = vermelho da marca (texto branco) nos dois modos; botões outline em fundos escuros corrigidos
- [x] **Zero referências demo**: contas demo, dados demo e modo demo removidos — só produção
- [x] **Vercel primeiro**: wizard começa pelo token da Vercel e sincroniza automaticamente as credenciais Supabase como variáveis de ambiente; workflow `vercel-env-sync` para CI
- [x] **Chatbot renderiza HTML** (além de Markdown), sanitizado (scripts removidos)
- [x] **Social defaults com username carsaimz** nos ícones do footer (admin pode substituir)
- [x] **Logo vermelho como ícone principal** (fundo branco — legível em claro e escuro)
- [x] **Página Ferramentas**: Pomodoro, Flashcards, Notas rápidas (local) + Verificação pública de certificados (banco real)
- [x] i18n das novidades nos 8 idiomas

---

## 🔜 Próximos itens / Next up (TODO)

### P0 — Essenciais para operação
- [ ] Configurar Supabase real (wizard) e importar `supabase/schema.sql` — **bloqueante para dados**
- [ ] Configurar provedor IA no admin (Configurações → Chatbot) ou env `ZAI_BASE_URL`/`ZAI_API_KEY` na Vercel
- [ ] Conteúdo real: categorias, primeiros cursos, professores, depoimentos e parceiros
- [ ] SMTP transaccional (emails de boas-vindas, recuperação de senha, confirmação de pagamentos)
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
- [ ] Certificado com QR code para verificação `/tools` (código + QR)
- [ ] Trilhas de aprendizagem (learning paths) com pré-requisitos
- [ ] Gamificação: pontos, medalhas, leaderboard semanal
- [ ] Webinars/aulas ao vivo (integração Google Meet/Jitsi)

### P3 — IA (CarsaiBot)
- [ ] Streaming de respostas (token a token) no widget
- [ ] RAG sobre o conteúdo dos cursos (embeddings no Supabase pgvector) — responde com base nas aulas
- [ ] Voz: falar e ouvir o CarsaiBot (STT/TTS) na app
- [ ] Sugestões proactivas: "revisar aula X", "próximo prazo Y"
- [ ] Geração assistida de quizzes/planos de aula para formadores
- [ ] Painel de conversas no admin (qualidade, perguntas sem resposta → novos conteúdos)

### P4 — Plataforma e infra
- [ ] Notificações push reais (Firebase FCM) configuradas no admin + na app
- [ ] Pesquisa global (cursos, blog, aulas) com Command Palette (⌘K)
- [ ] Relatórios em PDF/CSV (vendas, alunos, conclusões) no admin
- [ ] Cache e paginação nas listagens grandes (cursos, logs)
- [ ] MFA para admins (Supabase Auth factors)
- [ ] Auditoria de segurança: rate limiting nas APIs públicas
- [ ] Backup automático do Supabase (schedule) + runbook de restauro
- [ ] Monitorização: Sentry (front) + alertas de uptime
- [ ] Testes E2E (Playwright) no pipeline para fluxos críticos (inscrição, pagamento, certificado)

### P5 — Crescimento
- [ ] SEO: sitemap.xml, robots.txt, JSON-LD de cursos, páginas SSR por curso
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
