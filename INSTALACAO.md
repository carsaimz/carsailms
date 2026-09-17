# 📦 Guia de Instalação / Installation Guide — Carsai LMS

> 🇵🇹 [Português](#-português-portuguese) · 🇬🇧 [English](#-english-inglês)

---

## 🇵🇹 Português

### Opção A — Instalador CLI (recomendado)

```bash
npm install
npm run installer
```

O instalador interativo configura por ordem:

1. **Supabase** — URL, anon key e service key (testa a ligação)
2. **Schema** — importa 28 tabelas + RLS via Postgres URI
3. **Administrador** — cria a conta admin no Supabase Auth
4. **Configurações** — nome do site, slogan, contactos (installed=true)
5. **Firebase** — opcional, para push notifications
6. **Vercel** — opcional, cria o projecto, importa as variáveis e faz deploy

No fim, grava `.env.local` e mostra o resumo.

### Opção B — Wizard web

1. Abra a plataforma → `/#/wizard`
2. Siga os 5 passos (Supabase, admin, site, Firebase, Vercel)
3. O passo do schema executa `supabase/schema.sql` pela connection string

### Opção C — Sem PC (GitHub Actions)

Tudo remoto, sem computador:

1. **Schema:** Actions → `supabase-deploy` → Run workflow → escreva `SIM` → (se usar a API, indique o ref do projecto). Requer o segredo `SUPABASE_DB_URL` ou `SUPABASE_ACCESS_TOKEN`.
2. **Deploy web:** Actions → `deploy-vercel` → corre sozinho em cada push para `main` (requer `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID`) — ou mantenha a integração nativa da Vercel no GitHub.
3. **Variáveis de ambiente:** crie-as em Vercel → Project → Settings → Environment Variables (ou deixe o instalador CLI/configurar por API).
4. **APK:** Actions → `android-build` → Run workflow.
5. **Keystore:** Actions → `android-keystore` → siga o summary.
6. **Release:** Actions → `release` → escreva `2.1.0` → tag + CHANGELOG + Release automáticos.

### Opção D — Manual

```bash
cp .env.example .env.local   # edite os valores
# Importe supabase/schema.sql no SQL Editor do Supabase
npm run dev
```

#### Variáveis de ambiente

| Variável | Descrição |
|----------|-----------|
| `NEXT_PUBLIC_SUPABASE_URL` | URL do projecto Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Chave anónima (pública) |
| `SUPABASE_SERVICE_ROLE_KEY` | Chave de serviço (secreta) |
| `AUTH_SECRET` | Segredo das sessões (gerado pelo instalador) |
| `NEXT_PUBLIC_FIREBASE_API_KEY` | Firebase (opcional) |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | Firebase (opcional) |
| `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` | Firebase (opcional) |
| `NEXT_PUBLIC_FIREBASE_APP_ID` | Firebase (opcional) |

### Deploy na Vercel

```bash
npx vercel link
npx vercel env pull           # sincroniza variáveis
npx vercel --prod
```

Ou pelo instalador CLI (passo 6), pelo workflow `deploy-vercel`, ou pela integração nativa da Vercel no GitHub.

### APK Android

**Sem PC:** Actions → `android-build` → Run workflow → descarregue o APK/AAB dos artefactos.

**Com terminal:**

1. `npm i @capacitor/core @capacitor/cli @capacitor/android`
2. `npx cap add android`
3. `npx cap sync android`
4. `npx cap open android` → Build > Build APK(s)

O APK usa `https://carsailms.vercel.app` como conteúdo (sempre actualizado).
Para push notifications, adicione `google-services.json` em `android/app/`.

### Contas demo (modo sem Supabase)

| Perfil | E-mail | Palavra-passe |
|--------|--------|----------------|
| Admin | admin@carsai.co.mz | admin123 |
| Formador | joao@carsai.co.mz | formador123 |
| Estudante | estudante@carsai.co.mz | estudante123 |

---

## 🇬🇧 English

### Option A — CLI installer (recommended)

```bash
npm install
npm run installer
```

The interactive installer configures, in order:

1. **Supabase** — URL, anon key and service key (tests the connection)
2. **Schema** — imports 28 tables + RLS via Postgres URI
3. **Administrator** — creates the admin account in Supabase Auth
4. **Settings** — site name, slogan, contacts (installed=true)
5. **Firebase** — optional, for push notifications
6. **Vercel** — optional, creates the project, imports variables and deploys

At the end it saves `.env.local` and prints a summary.

### Option B — Web wizard

1. Open the platform → `/#/wizard`
2. Follow the 5 steps (Supabase, admin, site, Firebase, Vercel)
3. The schema step runs `supabase/schema.sql` through the connection string

### Option C — No PC (GitHub Actions)

Everything remote, no computer needed:

1. **Schema:** Actions → `supabase-deploy` → Run workflow → type `YES` → (if using the API, provide the project ref). Requires the `SUPABASE_DB_URL` or `SUPABASE_ACCESS_TOKEN` secret.
2. **Web deploy:** Actions → `deploy-vercel` → runs automatically on every push to `main` (requires `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID`) — or keep Vercel's native GitHub integration.
3. **Environment variables:** create them in Vercel → Project → Settings → Environment Variables (or let the CLI installer set them via API).
4. **APK:** Actions → `android-build` → Run workflow.
5. **Keystore:** Actions → `android-keystore` → follow the summary.
6. **Release:** Actions → `release` → type `2.1.0` → tag + CHANGELOG + Release are automatic.

### Option D — Manual

```bash
cp .env.example .env.local   # edit the values
# Import supabase/schema.sql in the Supabase SQL Editor
npm run dev
```

#### Environment variables

| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Anonymous (public) key |
| `SUPABASE_SERVICE_ROLE_KEY` | Service role key (secret) |
| `AUTH_SECRET` | Session secret (generated by the installer) |
| `NEXT_PUBLIC_FIREBASE_API_KEY` | Firebase (optional) |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | Firebase (optional) |
| `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` | Firebase (optional) |
| `NEXT_PUBLIC_FIREBASE_APP_ID` | Firebase (optional) |

### Deploy to Vercel

```bash
npx vercel link
npx vercel env pull           # sync variables
npx vercel --prod
```

Or via the CLI installer (step 6), the `deploy-vercel` workflow, or Vercel's native GitHub integration.

### Android APK

**No PC:** Actions → `android-build` → Run workflow → download the APK/AAB from artifacts.

**With a terminal:**

1. `npm i @capacitor/core @capacitor/cli @capacitor/android`
2. `npx cap add android`
3. `npx cap sync android`
4. `npx cap open android` → Build > Build APK(s)

The APK uses `https://carsailms.vercel.app` as its content (always up to date).
For push notifications, add `google-services.json` under `android/app/`.

### Demo accounts (no-Supabase mode)

| Role | E-mail | Password |
|------|--------|----------|
| Admin | admin@carsai.co.mz | admin123 |
| Instructor | joao@carsai.co.mz | formador123 |
| Student | estudante@carsai.co.mz | estudante123 |
