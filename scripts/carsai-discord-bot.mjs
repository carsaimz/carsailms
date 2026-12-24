#!/usr/bin/env node
// ─────────────────────────────────────────────────────────────────────────────
// Carsai Academy — Bot do Discord (v2.38)
// ─────────────────────────────────────────────────────────────────────────────
// Liga o servidor do Discord da comunidade à plataforma Carsai Academy.
// Responde a comandos com dados PÚBLICOS da API (sem credenciais de utilizadores).
//
// COMO CORRER (em qualquer computador/servidor com Node 18+):
//   1. npm install discord.js
//   2. DISCORD_BOT_TOKEN=xxxx node scripts/carsai-discord-bot.mjs
//      (token criado em https://discord.com/developers/applications → Bot)
//   3. Convidar o bot para o canal com o URL OAuth2 → scope "bot"
//
// COMANDOS (prefixo !carsai):
//   !carsai ajuda            — lista os comandos
//   !carsai stats            — estatísticas da plataforma
//   !carsai cursos [busca]   — últimos cursos publicados (opcional: pesquisa)
//   !carsai top              — ranking de estudantes
//   !carsai cert <serial>    — verifica um certificado
//
// A URL da API pode ser alterada com CARSAI_API_URL (por omissão: produção).
// ─────────────────────────────────────────────────────────────────────────────

const API = process.env.CARSAI_API_URL || 'https://carsailms.vercel.app'
const PREFIX = '!carsai'

async function getJson(path, body) {
  try {
    const res = await fetch(`${API}/api/${path}`, {
      method: body ? 'POST' : 'GET',
      headers: { 'Content-Type': 'application/json' },
      body: body ? JSON.stringify(body) : undefined,
    })
    if (!res.ok) return null
    return await res.json()
  } catch {
    return null
  }
}

async function view(name, params = {}) {
  const j = await getJson('views', { view: name, params })
  return j?.data ?? null
}

const fmtInt = (n) => Number(n || 0).toLocaleString('pt-PT')

const commands = {
  async ajuda(reply) {
    await reply({
      embeds: [{
        title: '🤖 Carsai Academy — Comandos',
        description: [
          `\`${PREFIX} stats\` — estatísticas da plataforma`,
          `\`${PREFIX} cursos [busca]\` — cursos publicados`,
          `\`${PREFIX} top\` — ranking de estudantes`,
          `\`${PREFIX} cert <serial>\` — verificar certificado`,
          '',
          `🌐 ${API}`,
        ].join('\n'),
        color: 0xf97316,
      }],
    })
  },

  async stats(reply) {
    const s = await view('public_stats')
    if (!s) return reply('⚠️ Não consegui falar com a plataforma agora. Tenta mais tarde.')
    await reply({
      embeds: [{
        title: '📊 Carsai Academy — Estatísticas',
        color: 0xf97316,
        fields: [
          { name: 'Cursos publicados', value: fmtInt(s.published_courses), inline: true },
          { name: 'Estudantes', value: fmtInt(s.students), inline: true },
          { name: 'Certificados emitidos', value: fmtInt(s.certificates), inline: true },
        ],
        footer: { text: 'carsailms.vercel.app' },
      }],
    })
  },

  async cursos(reply, args) {
    const all = await view('courses_public')
    if (!all) return reply('⚠️ Não consegui falar com a plataforma agora. Tenta mais tarde.')
    const q = (args.join(' ') || '').toLowerCase()
    const list = (q ? all.filter((c) => `${c.title} ${c.category_name || ''}`.toLowerCase().includes(q)) : all).slice(0, 5)
    if (!list.length) return reply(`🔍 Nenhum curso encontrado${q ? ` para "${q}"` : ''}.`)
    await reply({
      embeds: [{
        title: q ? `📚 Cursos: "${q}"` : '📚 Últimos cursos',
        color: 0xf97316,
        description: list.map((c) => {
          const price = c.is_free ? '🆓 Grátis' : `${c.discount_price ?? c.price} ${c.currency || 'MZN'}`
          return `**[${c.title}](${API}/course/${encodeURIComponent(c.slug || c.id)})** — ${price}\n👤 ${c.instructor_name || '—'} · ⏱ ${c.total_lessons || 0} aulas`
        }).join('\n\n'),
        footer: { text: `${all.length} cursos no total — ver todos em ${API}/courses` },
      }],
    })
  },

  async top(reply) {
    const rows = await view('leaderboard')
    if (!rows || !rows.length) return reply('⚠️ Ranking indisponível agora. Tenta mais tarde.')
    const medal = ['🥇', '🥈', '🥉']
    await reply({
      embeds: [{
        title: '🏆 Top estudantes',
        color: 0xeab308,
        description: rows.slice(0, 10).map((r, i) => `${medal[i] || `**${i + 1}.**`} **${r.full_name || r.name || '—'}** — ${fmtInt(r.points)} pts`).join('\n'),
        footer: { text: 'Aulas concluídas, quizzes e presenças dão pontos' },
      }],
    })
  },

  async cert(reply, args) {
    const serial = (args[0] || '').trim()
    if (!serial) return reply(`Uso: \`${PREFIX} cert <serial>\` (ex.: \`CARSP-2026-0001\`)`)
    const j = await getJson('verify', null)
    // verificação via endpoint público POST
    let res
    try {
      const r = await fetch(`${API}/api/verify`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ serial }),
      })
      res = r.ok ? await r.json() : null
    } catch { res = null }
    if (!res || (!res.found && !res.valid && !res.certificate)) {
      return reply(`❌ Certificado \`${serial}\` não encontrado — confirma o código em ${API}/verify`)
    }
    const c = res.certificate || res
    await reply({
      embeds: [{
        title: '✅ Certificado válido',
        color: 0x22c55e,
        fields: [
          { name: 'Estudante', value: String(c.student_name || c.user_name || '—'), inline: true },
          { name: 'Curso / Trilha', value: String(c.course_title || c.path_title || c.title || '—'), inline: true },
          { name: 'Emitido', value: String(c.issued_at || '—').slice(0, 10), inline: true },
          { name: 'Série', value: `\`${serial}\``, inline: true },
          { name: 'Tipo', value: String(c.kind || 'curso'), inline: true },
        ],
        url: `${API}/verify?serial=${encodeURIComponent(serial)}`,
      }],
    })
  },
}

async function main() {
  if (!process.env.DISCORD_BOT_TOKEN) {
    console.error('Falta DISCORD_BOT_TOKEN. Ex.: DISCORD_BOT_TOKEN=xxxx node scripts/carsai-discord-bot.mjs')
    process.exit(1)
  }
  let Client, GatewayIntentBits
  try {
    ;({ Client, GatewayIntentBits } = await import('discord.js'))
  } catch {
    console.error('Falta o pacote discord.js — corre primeiro:  npm install discord.js')
    process.exit(1)
  }

  const client = new Client({
    intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent],
  })

  client.on('messageCreate', async (msg) => {
    if (msg.author.bot) return
    if (!msg.content.startsWith(PREFIX)) return
    const parts = msg.content.slice(PREFIX.length).trim().split(/\s+/)
    const cmd = (parts.shift() || 'ajuda').toLowerCase()
    const fn = commands[cmd] || commands.ajuda
    try { await fn((m) => msg.reply(m), parts) } catch (e) {
      console.error('comando falhou:', cmd, e)
      try { await msg.reply('⚠️ Ocorreu um erro a falar com a plataforma.') } catch { /* ignore */ }
    }
  })

  client.once('ready', () => {
    console.log(`✅ Carsai bot ligado como ${client.user?.tag} — API: ${API}`)
  })

  await client.login(process.env.DISCORD_BOT_TOKEN)
}

main().catch((e) => {
  console.error('Bot terminou com erro:', e)
  process.exit(1)
})
