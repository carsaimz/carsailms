# 🤖 Bot do Discord do Carsai Academy — Guia passo a passo

> O bot já está **construído e integrado** na plataforma (desde a v2.85/v2.86):
> não precisas de correr nenhum servidor externo. O que falta é **criar a
> aplicação no Discord** e colar 3 credenciais no painel de administração.
> Como a aplicação ainda **não foi verificada** pelo Discord, o bot funciona
> no teu servidor — a verificação só é exigida para bots em 100+ servidores.

---

## Parte 1 — Criar a aplicação no Discord (5 minutos)

1. Entra no **Discord Developer Portal**: <https://discord.com/developers/applications>
2. Clica em **«New Application»** → nome: `CarsaiBot` (ou o que preferires) → **Create**.
3. Na aba **General Information**:
   - Copia o **Application ID** (botão «Copy»).
   - Copia a **Public Key** (botão «Copy»).
4. Na aba **Bot** (menu lateral):
   - Clica em **«Reset Token»** → **Copy** → guarda o **Bot Token** num lugar seguro
     (só é mostrado UMA vez; se o perderes, faz Reset outra vez).
   - **Não precisas de activar nenhum intent privilegiado** (Presence/Server
     Members/Message Content) — o bot usa só comandos de barra (slash commands).
5. Ainda na aba **Bot**, em «Public Bot»: deixa **ligado** se quiseres que
   outros donos de servidor possam convidar; desliga «Requires OAuth2 Code Grant» (não usar).

## Parte 2 — Convidar o bot para o teu servidor

6. Na aba **OAuth2 → URL Generator**:
   - Scopes: marca `bot` **e** `applications.commands` (os dois!).
   - Bot Permissions: marca `View Channels`, `Send Messages`, `Embed Links`,
     `Read Message History` (permissões mínimas).
   - Copia o **URL gerado** no fundo, abre-o no navegador, escolhe o teu
     servidor e autoriza.
7. (Opcional) Para o modo «só no meu servidor», activa **Developer Mode** no
   Discord (Definições → Avançado), clica com o botão direito no teu servidor
   → **Copy Server ID** — é o **Guild ID**.

## Parte 3 — Colar as credenciais na plataforma

8. No Carsai Academy, entra como **admin** → **Administração → Definições → Discord**.
9. Na caixa **Bot integrado**, preenche:
   - **Application ID** → o Application ID da Parte 1.
   - **Chave pública** → a Public Key da Parte 1.
   - **Token do bot** → o Bot Token da Parte 1.
   - **Guild ID** (opcional) → o Server ID da Parte 2 (com ele, os comandos
     registam-se em segundos no teu servidor; sem ele, podem demorar ~1 hora
     a propagar-se globalmente).
   - **IDs dos admins** (opcional) → IDs do Discord que podem usar comandos
     de administração (ex.: `/lms anuncio`).
10. Clica **Guardar** e depois **«Registar comandos»**. Deve aparecer
    «Comandos registados» com o âmbito `guild` (ou `global`).
11. No teu servidor do Discord, escreve `/lms` — os comandos aparecem:
    `/lms ajuda` · `/lms stats` · `/lms cursos` · `/lms top` · `/lms verificar`
    · `/lms anuncio` (admins) · `/lms suporte` · `/chat` (IA do site).

## Parte 4 — Espelhar eventos no servidor (webhook)

- Ainda nas **Definições → Discord** (secção webhook):
  1. No Discord: **Definições do servidor → Integrações → Webhooks → Novo webhook**
     → escolhe o canal → **Copy URL**.
  2. Cola a URL no campo **Webhook** da plataforma e testa com o botão de teste.
  3. Escolhe os **eventos** a espelhar (pagamentos, inscrições, certificados,
     **fórum** (v2.91 — novos tópicos da comunidade), posts, doações, …).

## Verificação da aplicação — o que é e quando precisas dela

| Situação | Precisa de verificação? |
|---|---|
| Bot no TEU servidor (e em poucos servidores) | ❌ Não — funciona logo |
| Bot **público** em 100+ servidores | ✅ Sim |
| Intents privilegiados em 100+ servidores | ✅ Sim |

- Sem verificação, qualquer pessoa com o link de convite (Parte 2) pode
  adicionar o bot enquanto a app não atingir 100 servidores.
- Para pedir verificação: Discord Developer Portal → a tua app → aba
  **Verification** → preenche identidade da organização e o link do site
  (`https://carsailms.vercel.app`). O Discord revê em dias/semanas.

## Resolução de problemas

| Problema | Causa provável / solução |
|---|---|
| «Comandos não aparecem» | Falta o scope `applications.commands` no convite, ou não clicaste «Registar comandos». Com Guild ID preenchido, registam-se instantâneo. |
| «invalid_token» ao registar | Token errado ou resetado — faz Reset Token e cola de novo. |
| «bot_not_in_guild» (403/404) | O bot não está no servidor do Guild ID — convida-o pela URL da Parte 2. |
| Erro 50240 ao registar | Já corrigido na v2.86.1 — o registo preserva o Entry Point e faz fallback individual por comando. |
| IA `/chat` não responde | Configura o provedor de IA em Definições → Chatbot (o bot usa o mesmo motor do site). |
| Assinatura (401) nas interactions | Public Key errada — copia de novo da General Information. |

## Segurança

- O Token do bot é guardado nas **definições do site** (tabela `site_settings`,
  visível só a admins) e NUNCA volta ao cliente (campo de senha).
- Também podes defini-lo por variáveis de ambiente no Vercel
  (`DISCORD_BOT_TOKEN`, `DISCORD_APP_ID`, `DISCORD_PUBLIC_KEY`, `DISCORD_GUILD_ID`),
  que têm prioridade se as definições estiverem vazias.
- O endpoint `/api/discord/interactions` valida a **assinatura Ed25519** de
  cada pedido com a tua Public Key — ninguém consegue forjar comandos.
