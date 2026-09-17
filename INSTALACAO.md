# 📦 Guia de Instalação — Carsai LMS

## Opção A — Instalador CLI (recomendado)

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

## Opção B — Wizard web

1. Abra a plataforma → `/#/wizard`
2. Siga os 5 passos (Supabase, admin, site, Firebase, Vercel)
3. O passo do schema executa `supabase/schema.sql` pela connection string

## Opção C — Manual

```bash
cp .env.example .env.local   # edite os valores
# Importe supabase/schema.sql no SQL Editor do Supabase
npm run dev
```

### Variáveis de ambiente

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

## Deploy na Vercel

```bash
npx vercel link
npx vercel env pull           # sincroniza variáveis
npx vercel --prod
```

Ou pelo instalador CLI (passo 6) que cria o projecto e as variáveis via API.

## APK Android

1. `npm i @capacitor/core @capacitor/cli @capacitor/android`
2. `npx cap add android`
3. `npx cap sync android`
4. `npx cap open android` → Build > Build APK(s)

O APK usa `https://carsailms.vercel.app` como conteúdo (sempre actualizado).
Para push notifications, adicione `google-services.json` em `android/app/`.

## Contas demo (modo sem Supabase)

| Perfil | E-mail | Palavra-passe |
|--------|--------|----------------|
| Admin | admin@carsai.co.mz | admin123 |
| Formador | joao@carsai.co.mz | formador123 |
| Estudante | estudante@carsai.co.mz | estudante123 |
