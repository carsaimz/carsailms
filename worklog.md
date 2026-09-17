---
Task ID: 1
Agent: Super Z (main)
Task: Extrair e analisar Carsai LMS.zip, construir novo projeto (Next.js 16 + Supabase + Capacitor), instalador, i18n, chatbot IA, repo privado carsaimz/carsailms

Work Log:
- Extraído e analisado o zip: LMS PHP+MySQL (19 tabelas) com 3 áreas (painel admin, instructor, estudante) + documentação "Carsai LMS.md" com spec v2 (React + Capacitor + Supabase + Firebase)
- Construída app Next.js 16 (App Router) SPA com hash-router (funciona em Vercel e dentro do APK Capacitor)
- Schema Supabase completo: supabase/schema.sql (28 tabelas, RLS granular, triggers, site_settings seed)
- Camada de dados: /api/data (CRUD genérico com políticas por role), /api/views (joins para dashboards), /api/auth (sessões httpOnly HMAC + Supabase Auth), /api/settings, /api/installer, /api/chat
- Modo demo automático: src/lib/demo-store.ts emula a API supabase-js (servidor) com dados semente de Moçambique — preview funciona sem configuração
- i18n: 8 idiomas (pt, en, es, fr, de, ar-RTL, sw, zh) em src/lib/i18n/
- Chatbot IA: widget flutuante + /api/chat multi-provedor (Z.ai/GLM integrado, OpenAI, Groq, OpenRouter, Gemini, custom) com contexto do banco (cursos, inscrições, receita) + fontes configuráveis no admin
- Áreas: pública (home/cursos/detalhe/blog/sobre/contacto/termos/privacidade/virar formador/auth), estudante (dashboard, sala de aula vídeo/texto/PDF/quiz, pagamentos com comprovativo base64, certificados, mensagens, tickets), instrutor (dashboard, CRUD cursos, gestor de aulas, quiz builder, alunos, ganhos, avaliações), admin (dashboard, utilizadores, cursos, categorias, pagamentos, cupons, certificados, blog, comentários, notificações, tickets, logs, configurações + chatbot)
- Wizard web /#/wizard (5 passos: Supabase → schema → admin → site → Firebase → Vercel) + instalador CLI scripts/installer.mjs
- Capacitor: capacitor.config.ts (appId com.carsaimz.lms, shell que carrega carsailms.vercel.app) + workflow GitHub Actions build-and-release.yml (APK/AAB)
- Docs: README.md, INSTALACAO.md, .env.example
- Repo privado criado e push: github.com/carsaimz/carsailms (commit a4d36b1)
- Verificação agent-browser: home, catálogo, detalhe curso, login (3 roles), dashboard estudante, sala de aula (YouTube embed), quiz auto-corrigido (100% passado), chatbot IA com resposta contextual real (preço + progresso), admin dashboard/mensagens pagamentos, settings, i18n EN + AR RTL, wizard, screenshots (desktop + mobile). Lint: 0 erros.

Stage Summary:
- Repo: https://github.com/carsaimz/carsailms (privado, branch main)
- Preview sandbox: rota / (SPA hash router)
- Contas demo: admin@carsai.co.mz/admin123, joao@carsai.co.mz/formador123, estudante@carsai.co.mz/estudante123
- Pendente para produção: configurar Supabase real (wizard ou `npm run installer`), deploy Vercel (token no passo 6 do instalador), Firebase opcional
- Bug corrigido durante verificação: variável enrollment(s) em /api/views course_learn
