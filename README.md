# 🎓 Carsai LMS v2.0

**Plataforma de formação online da Carsai Mozambique** — Aprende hoje, lidera amanhã.

Substituto moderno e multi-plataforma do sistema PHP original, construído com **Next.js 16 + TypeScript + Supabase + Capacitor**, com chatbot de IA multi-provedor, 8 idiomas, pagamentos locais (M-Pesa, e-Mola, M-Kesh, PayPal) e APK Android leve.

```
Projeto: carsaimz/carsailms (privado)  ·  App ID: com.carsaimz.lms
Produção: https://carsailms.vercel.app
```

## ✨ Funcionalidades

| Área | Funcionalidades |
|------|----------------|
| **Público** | Home, catálogo com filtros, detalhe do curso, blog + comentários, sobre, contacto, termos, privacidade, virar formador, PWA instalável |
| **Estudante** | Dashboard com progresso, sala de aula (vídeo YouTube/Vimeo, texto rico, PDF, quizzes auto-corrigidos), pagamentos com comprovativo, certificados, mensagens, suporte por tickets, notificações |
| **Instrutor** | Dashboard com estatísticas, CRUD de cursos, gestor de aulas (reordenar), construtor de quizzes (escolha múltipla + resposta curta), alunos, ganhos, avaliações |
| **Admin** | Dashboard global, utilizadores (roles/suspensão), aprovação de cursos e pagamentos, categorias, cupons, certificados, blog, comentários, notificações broadcast, tickets, logs de actividade, configurações completas (incl. chatbot) |
| **Chatbot IA** | Widget flutuante com contexto do banco de dados (cursos, inscrições, receita), memória de conversa, provedores: Z.ai/GLM (integrado), OpenAI, Groq, OpenRouter, Gemini, custom OpenAI-compatível |
| **Sistema** | 8 idiomas (PT, EN, ES, FR, DE, AR-RTL, SW, ZH), wizard de instalação, modo demo automático sem Supabase, RLS no Postgres, imagens base64 redimensionadas, logs |

## 🚀 Arranque rápido

```bash
# 1. Instalar dependências
npm install          # ou bun install

# 2. Instalador interactivo (Supabase, admin, Firebase, Vercel)
npm run installer
# ou: node scripts/installer.mjs

# 3. Desenvolvimento
npm run dev          # http://localhost:3000

# 4. Deploy Vercel
npx vercel --prod
```

> **Modo demo:** sem configuração, a app corre com dados de demonstração e contas de teste (`admin@carsai.co.mz` / `admin123`). O wizard `/#/wizard` guia a configuração real.

## 📱 APK Android (Capacitor)

```bash
npm i @capacitor/core @capacitor/cli @capacitor/android @capacitor/push-notifications @capacitor/splash-screen
npx cap add android
npx cap sync android
npx cap open android   # build no Android Studio
# ou CLI:
cd android && ./gradlew assembleDebug
```

- App ID: `com.carsaimz.lms` · shell leve que carrega `carsailms.vercel.app`
- Push notifications via Firebase Cloud Messaging (opcional)
- CI/CD: `.github/workflows/build-and-release.yml` gera APK/AAB em cada tag `v*`

## 🗄️ Base de dados

28 tabelas com Row Level Security: `profiles`, `courses`, `lessons`, `quizzes`, `quiz_questions`, `quiz_attempts`, `enrollments`, `lesson_progress`, `payments`, `coupons`, `invoices`, `certificates`, `reviews`, `posts`, `comments`, `notifications`, `conversations`, `messages`, `tickets`, `ticket_replies`, `assignments`, `assignment_submissions`, `activity_logs`, `ai_conversations`, `ai_messages`, `api_tokens`, `site_settings`, `categories`.

Importar: `supabase/schema.sql` (SQL Editor, wizard ou CLI).

## 🤖 Chatbot IA

Configurar em **Admin → Configurações → Chatbot**:
- **Provedor**: Z.ai (por defeito, sem chave), OpenAI, Groq, OpenRouter, Gemini, custom
- **Contexto automático**: catálogo de cursos, preços, inscrições, receita (admin), dados do utilizador
- **Fontes extra**: texto livre sobre empresa/FAQs + instruções do sistema
- **Memória**: 1h em localStorage para visitantes

## 🏗️ Arquitectura

```
src/
├── app/
│   ├── page.tsx              # SPA (hash router — funciona na Web, Vercel e APK)
│   └── api/                  # auth · data · views · settings · chat · installer
├── components/
│   ├── views/                # public · student · instructor · admin · wizard
│   ├── layout/               # header · footer · chatbot
│   └── lms/                  # componentes partilhados
├── lib/
│   ├── i18n/                 # 8 dicionários + provider
│   ├── server-db.ts          # Supabase (service role) ou demo shim
│   ├── session.ts            # sessões httpOnly assinadas
│   └── client.ts             # cliente de API + utils
└── supabase/schema.sql       # schema completo + RLS
```

Segurança: todas as operações passam pela API centralizada com políticas por role (`/api/data`), sessões httpOnly HMAC, sanitização de HTML, comprovativos base64 redimensionados no cliente.

---

**Carsai Mozambique** (carsaimz) · Desenvolvido por CarsaiDev · v2.0
