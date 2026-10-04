# Firebase — Guia passo a passo (Carsai LMS)

> EN version: [docs/FIREBASE-GUIDE.md](FIREBASE-GUIDE.md)

Desde a **v2.93** a plataforma está **preparada** para o Firebase: o código, o
service worker de push, o painel de estado e os nomes das variáveis já existem.
Quando trouxer as chaves, basta colá-las — **nenhum novo deploy de código é
necessário** (além do redeploy da Vercel para as variáveis ficarem activas).

## Onde o Firebase é usado

| Uso | Estado | Notas |
|-----|--------|-------|
| Push (FCM — navegador/PWA) | Preparado | `requestFcmToken()` + `/firebase-messaging-sw.js` gerado com as suas chaves |
| Analytics do Firebase | Preparado | `initFirebaseAnalytics()` — respeita Do-Not-Track |
| Auth do Firebase (login Google etc.) | Planeado | Activamos no próximo lote assim que as chaves estiverem em produção |
| Scripts manuais (gtag/Measurement) | Disponível desde v2.44 | Admin → Configurações → Analytics (o admin cola snippets à mão) |

## Passo 1 — Criar o projecto

1. Abra <https://console.firebase.google.com> e clique **Adicionar projecto**.
2. Dê o nome (ex.: `Carsai LMS`) e siga o assistente (Analytics pode ficar activo).
3. Na página do projecto, clique no ícone **`</>`** (Web) para registar uma
   **Web App** — dê o apelido `carsailms` e registe.

## Passo 2 — Copiar as chaves

O Firebase mostra um bloco `firebaseConfig` com estes valores:

| Chave do Firebase | Variável de ambiente no Carsai LMS |
|-------------------|-----------------------------------|
| `apiKey` | `NEXT_PUBLIC_FIREBASE_API_KEY` |
| `projectId` | `NEXT_PUBLIC_FIREBASE_PROJECT_ID` |
| `messagingSenderId` | `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` |
| `appId` | `NEXT_PUBLIC_FIREBASE_APP_ID` |
| *(push no navegador)* Chave VAPID | `NEXT_PUBLIC_FIREBASE_VAPID_KEY` |

A chave **VAPID** fica em *Definições do projecto → Cloud Messaging → Configuração
da Web Push* (só é necessária para notificações push no navegador/PWA).

## Passo 3 — Colar as chaves

**Produção (Vercel):**
1. Vercel → projecto `carsailms` → **Settings → Environment Variables**.
2. Adicione as 5 variáveis (Production + Preview + Development).
3. **Deployments → Redeploy** no último deploy (as variáveis só entram com redeploy).

**Desenvolvimento local:** crie `.env.local` na raiz com as mesmas linhas
`NEXT_PUBLIC_FIREBASE_...=valor` e reinicie `npm run dev`.

> O **wizard** (passo 5) e o painel *Admin → Configurações → Firebase* mostram
> sempre o estado real das chaves no cliente: verde = activa, âmbar = em falta.

## Passo 4 — Verificar

1. Abra o site em produção → *Admin → Configurações → Firebase* — todas as
   etiquetas verdes.
2. Numa aba do navegador com o site aberto, execute no console:
   `import('/__carsai_fcm_probe__')` — *opcional*; a forma simples é o passo 3.
3. Para testar um push: Console Firebase → **Cloud Messaging** → crie uma
   campanha de teste para navegadores com o token FCM do seu navegador.
   (O botão de pedir permissão/token por utilizador chega no próximo lote.)

## Segurança

- As chaves `NEXT_PUBLIC_*` são **públicas por design** — o SDK do Firebase
  corre no navegador do utilizador. Isto é normal e não é um risco por si só.
- O que protege os dados são as **regras de segurança** do Firebase e o nosso
  servidor (as chaves não dão acesso a nada por si mesmas).
- Recomendado: no Console Firebase, restrinja a API key por domínio
  (*Google Cloud Console → Credenciais → Restrições de sites*) para
  `carsailms.vercel.app` e o seu domínio próprio.

## Perguntas rápidas

**Preciso disto para a APK funcionar?** Não. A APK (Capacitor) funciona sem
Firebase; o FCM acrescenta push no navegador/PWA e, mais tarde, push nativo.

**Já tinha configurado algo do Firebase no wizard?** O passo 5 do wizard já
gravava estas mesmas 4 variáveis desde a v1 — o que a v2.93 acrescenta é o
código que as USA (SDK lazy, SW de push, painel de estado, guias).
