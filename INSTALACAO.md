# 📦 Guia de Instalação — Carsai Academy

🇵🇹 Português · [🌐 English](INSTALLATION.md)

> [!IMPORTANT]
> **Carsai Mozambique, Carsai Academy, CarsaiDev** não são empresas — são projectos independentes, parte do projecto principal **Carsai Mozambique** (não registado como empresa).

## Opção A — Instalador CLI (recomendado)

```bash
npm install
npm run installer
```

O instalador interativo configura por ordem:

1. **Supabase** — URL, anon key e service key (testa a ligação)
2. **Schema** — importa todas as tabelas + RLS via Postgres URI
3. **Administrador** — cria a conta admin no Supabase Auth
4. **Configurações** — nome do site, slogan, contactos (installed=true)
5. **Firebase** — opcional, para push notifications
6. **Vercel** — opcional, cria o projecto, importa as variáveis e faz deploy

No fim, grava `.env.local` e mostra o resumo.

## Opção B — Wizard web (v2.25: reutiliza o ambiente)

1. Abra a plataforma → `/wizard`
2. Siga os 5 passos (Vercel, Supabase, admin, site, Firebase)
3. **v2.25:** o passo do Supabase **preenche URL/anon automaticamente** a partir do `.env.local` / variáveis da Vercel e mostra chips do que já existe (service key, DB URL, Management API);
4. O botão **"Aplicar schema"** executa `supabase/schema.sql` **no servidor** — usa a connection string preenchida, ou `SUPABASE_DB_URL`, ou `SUPABASE_ACCESS_TOKEN` + `SUPABASE_PROJECT_REF` do ambiente — **sem abrir o SQL Editor do Supabase**.

## Opção C — Sem PC (GitHub Actions)

Tudo remoto, sem computador:

1. **Schema:** Actions → `supabase-deploy` → Run workflow → escreva `SIM`. Requer o segredo `SUPABASE_DB_URL` ou `SUPABASE_ACCESS_TOKEN`.
2. **Deploy web:** Actions → `deploy-vercel` → corre sozinho em cada push para `main` (requer `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID`) — ou mantenha a integração nativa da Vercel no GitHub.
3. **Variáveis de ambiente:** crie-as em Vercel → Project → Settings → Environment Variables (ou deixe o instalador CLI configurar por API).
4. **APK:** Actions → `android-build` → Run workflow (Cordova).
5. **Windows:** Actions → `windows-build` → Run workflow → descarregue `CarsaiAcademy-Setup-v*.exe` ou a versão portátil.
6. **Keystore:** Actions → `android-keystore` → siga o summary.
7. **Release:** Actions → `release` → escreva `2.25.0` → tag + Release automáticos (e builds Android + Windows anexados).

## Opção D — Manual

```bash
cp .env.example .env.local   # edite os valores
# Importe supabase/schema.sql no SQL Editor do Supabase (idempotente)
npm run dev
```

### Variáveis de ambiente

| Variável | Descrição |
|----------|-----------|
| `NEXT_PUBLIC_SUPABASE_URL` | URL do projecto Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Chave anónima (pública) |
| `SUPABASE_SERVICE_ROLE_KEY` | Chave de serviço (secreta) |
| `SUPABASE_DB_URL` | Connection string Postgres — permite aplicar o schema sem SQL Editor (wizard v2.25 / workflows) |
| `SUPABASE_ACCESS_TOKEN` + `SUPABASE_PROJECT_REF` | Alternativa à DB URL, via Management API do Supabase |
| `AUTH_SECRET` | Segredo das sessões (gerado pelo instalador) |
| `OPENROUTER_API_KEY` / `GROQ_API_KEY` / `GEMINI_API_KEY` | Provedores de IA (opcional — Z.ai integrado) |
| `NEXT_PUBLIC_FIREBASE_*` | Firebase (opcional, push notifications) |

## Deploy na Vercel

```bash
npx vercel link
npx vercel env pull           # sincroniza variáveis
npx vercel --prod
```

Ou pelo instalador CLI (passo 6), pelo workflow `deploy-vercel`, ou pela integração nativa da Vercel no GitHub.

## APK Android (Cordova)

**Sem PC:** Actions → `android-build` → Run workflow → descarregue o APK/AAB dos artefactos.

**Com terminal (v2.25 — Cordova):**

1. `npm install` (inclui `cordova` como devDependency)
2. `npm run cordova:add` — adiciona a plataforma Android (do `config.xml`)
3. `npm run cordova:build` — APK debug; `npm run cordova:release` — APK/AAB assinado (requer `build.json` com o keystore)
4. `npm run cordova:run` — corre no dispositivo/emulador ligado

O APK é um shell leve que carrega `https://carsailms.vercel.app` (sempre actualizado, com fallback offline).
Para push notifications, adicione `google-services.json` em `platforms/android/app/`.

## Aplicação Windows (Electron)

1. `cd desktop && npm install`
2. `npm run dist` — gera `CarsaiAcademy-Setup-v*.exe` (instalador NSIS) + versão portátil em `desktop/dist/`
3. Sem PC: Actions → `windows-build` → Run workflow.

## Contas demo (modo sem Supabase)

| Perfil | E-mail | Palavra-passe |
|--------|--------|----------------|
| Admin | admin@carsai.co.mz | admin123 |
| Formador | joao@carsai.co.mz | formador123 |
| Estudante | estudante@carsai.co.mz | estudante123 |
