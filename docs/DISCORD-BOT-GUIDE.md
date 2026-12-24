# 🤖 Carsai Academy Discord Bot — Step-by-step guide

> The bot is already **built and integrated** into the platform (since v2.85/v2.86):
> you don't need to run any external server. What's missing is **creating the
> application on Discord** and pasting 3 credentials into the admin panel.
> Since the application hasn't been **verified** by Discord yet, the bot works
> in your server — verification is only required for bots in 100+ servers.

---

## Part 1 — Create the Discord application (5 minutes)

1. Go to the **Discord Developer Portal**: <https://discord.com/developers/applications>
2. Click **«New Application»** → name: `CarsaiBot` (or whatever you prefer) → **Create**.
3. In the **General Information** tab:
   - Copy the **Application ID** (Copy button).
   - Copy the **Public Key** (Copy button).
4. In the **Bot** tab (sidebar):
   - Click **«Reset Token»** → **Copy** → store the **Bot Token** somewhere safe
     (it is shown ONCE; if you lose it, reset it again).
   - **No privileged intents needed** (Presence/Server Members/Message Content) —
     the bot uses slash commands only.
5. Still in the **Bot** tab, under «Public Bot»: leave it **on** if you want other
   server owners to be able to invite it; keep «Requires OAuth2 Code Grant» off.

## Part 2 — Invite the bot to your server

6. In the **OAuth2 → URL Generator** tab:
   - Scopes: check `bot` **and** `applications.commands` (both!).
   - Bot Permissions: check `View Channels`, `Send Messages`, `Embed Links`,
     `Read Message History` (minimal permissions).
   - Copy the generated **URL** at the bottom, open it in your browser, pick
     your server and authorize.
7. (Optional) For "my server only" mode, enable **Developer Mode** in Discord
   (Settings → Advanced), right-click your server → **Copy Server ID** — that's
   the **Guild ID**.

## Part 3 — Paste the credentials into the platform

8. In Carsai Academy, sign in as **admin** → **Admin → Settings → Discord**.
9. In the **Built-in bot** box, fill in:
   - **Application ID** → from Part 1.
   - **Public key** → the Public Key from Part 1.
   - **Bot token** → the Bot Token from Part 1.
   - **Guild ID** (optional) → the Server ID from Part 2 (with it, commands
     register instantly in your server; without it, global commands can take
     ~1 hour to propagate).
   - **Admin IDs** (optional) → Discord IDs allowed to use admin commands
     (e.g. `/lms anuncio`).
10. Click **Save** and then **«Register commands»**. You should see
    «Commands registered» with the `guild` (or `global`) scope.
11. In your Discord server, type `/lms` — the commands appear:
    `/lms ajuda` · `/lms stats` · `/lms cursos` · `/lms top` · `/lms verificar`
    · `/lms anuncio` (admins) · `/lms suporte` · `/chat` (site AI).

## Part 4 — Mirror events to your server (webhook)

- Still in **Settings → Discord** (webhook section):
  1. In Discord: **Server Settings → Integrations → Webhooks → New webhook**
     → pick the channel → **Copy URL**.
  2. Paste the URL into the platform's **Webhook** field and press the test button.
  3. Pick the **events** to mirror (payments, enrollments, certificates,
     **forum** (v2.91 — new community topics), posts, donations, …).

## Application verification — what it is and when you need it

| Situation | Verification needed? |
|---|---|
| Bot in YOUR server (and a few others) | ❌ No — works right away |
| **Public** bot in 100+ servers | ✅ Yes |
| Privileged intents in 100+ servers | ✅ Yes |

- Without verification, anyone with the invite link (Part 2) can add the bot
  until the app reaches 100 servers.
- To request verification: Discord Developer Portal → your app → **Verification**
  tab → fill in the organization identity and site link
  (`https://carsailms.vercel.app`). Discord reviews in days/weeks.

## Troubleshooting

| Problem | Likely cause / fix |
|---|---|
| «Commands don't appear» | Missing `applications.commands` scope in the invite, or you didn't click «Register commands». With Guild ID filled in, registration is instant. |
| «invalid_token» when registering | Wrong or reset token — Reset Token and paste again. |
| «bot_not_in_guild» (403/404) | The bot isn't in the Guild ID's server — invite it with the Part 2 URL. |
| Error 50240 when registering | Already fixed in v2.86.1 — registration preserves the Entry Point and falls back per command. |
| AI `/chat` not answering | Configure the AI provider in Settings → Chatbot (the bot shares the site's engine). |
| Signature (401) on interactions | Wrong Public Key — copy it again from General Information. |

## Security

- The bot token is stored in **site settings** (`site_settings` table, admin-only
  visibility) and NEVER returned to the client (password field).
- You can also set it via Vercel environment variables
  (`DISCORD_BOT_TOKEN`, `DISCORD_APP_ID`, `DISCORD_PUBLIC_KEY`, `DISCORD_GUILD_ID`),
  which take priority when settings are empty.
- The `/api/discord/interactions` endpoint validates the **Ed25519 signature**
  of every request with your Public Key — commands cannot be forged.
