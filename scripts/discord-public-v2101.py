#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""v2.101.0 — Discord: SÓ notificações PÚBLICAS (pedido do dono).

«As mensagens privadas e de grupos não podem ser notificadas no Discord
(nenhuma mensagem dentro da plataforma deve ser ir pro Discord), só chegam
notificações públicas e não individuais ou específicas.»

Cirurgia em src/lib/discord.ts (por marcadores de string, sem regex):
 1. discordFromDataEvent → só cursos aprovados/publicados + posts publicados.
 2. discordNewUser (novo membro, com e-mail = individual) → REMOVIDO.
 3. import htmlToText (só servia ao espelho do fórum) → removido.
 4. DEFAULT_EVENTS → ['courses','posts','announcements','digest'].
 5. Cabeçalho do ficheiro actualizado.
Idempotente: 2.ª corrida não encontra marcadores e sai sem alterações.
"""
import sys, io

PATH = 'src/lib/discord.ts'
src = io.open(PATH, encoding='utf-8').read()
orig = src
changes = []

def replace_span(start_marker, end_marker, replacement, label, keep_end=True):
    """Substitui src[start_marker ... end_marker) por replacement (end mantido)."""
    global src
    s = src.find(start_marker)
    if s < 0:
        changes.append(f'SKIP {label} (início ausente)')
        return
    e = src.find(end_marker, s + len(start_marker))
    if e < 0:
        changes.append(f'SKIP {label} (fim ausente)')
        return
    src = src[:s] + replacement + (src[e:] if keep_end else '')
    changes.append(f'OK   {label}')

def drop_line(needle, label):
    global src
    s = src.find(needle)
    if s < 0:
        changes.append(f'SKIP {label}')
        return
    e = src.find('\n', s) + 1
    src = src[:s] + src[e:]
    changes.append(f'OK   {label}')

# 1) import htmlToText (só o espelho do fórum usava)
drop_line("import { htmlToText } from './rich-text'", 'import htmlToText removido')

# 2) DEFAULT_EVENTS → conjunto público
s = src.find('const DEFAULT_EVENTS = [')
if s >= 0:
    e = src.find(']\n', s) + 2
    src = src[:s] + "const DEFAULT_EVENTS = ['courses', 'posts', 'announcements', 'digest']\n" + src[e:]
    changes.append('OK   DEFAULT_EVENTS público')
else:
    changes.append('SKIP DEFAULT_EVENTS')

# 3) discordFromDataEvent inteiro → versão pública (até «Anúncios do staff»)
NEW_FNX = '''/** Espelho dos eventos de dados no Discord (chamado de notifyDataEvent — antes do gate SMTP).
 *  v2.101 (dono): «nenhuma mensagem dentro da plataforma deve ser ir pro Discord,
 *  só notificações PÚBLICAS e não individuais ou específicas». Restaram APENAS os
 *  anúncios públicos de conteúdo: curso aprovado/publicado e post publicado.
 *  Mensagens privadas/de grupos, fórum, pagamentos, inscrições, certificados
 *  individuais, quiz, trabalhos, etc. NUNCA mais chegam ao Discord.
 *  `extra.prev` (v2.86) traz a linha ANTES do update — transições de estado sem
 *  re-notificar (ex.: curso que já estava publicado não repete anúncio). */
export async function discordFromDataEvent(table: string, op: string, row: Record<string, unknown>, extra?: { prev?: Record<string, unknown> | null }): Promise<void> {
  try {
    if (!row || (op !== 'insert' && op !== 'update')) return
    const cfg = await loadDiscordCfg()
    if (!cfg.webhook) return
    const base = process.env.NEXT_PUBLIC_SITE_URL || 'https://carsailms.vercel.app'
    const ev = (e: string) => cfg.events.includes(e)
    const client = db()

    // v2.101: aprovação de curso = notícia PÚBLICA — «curso X foi adicionado e
    // aprovado com sucesso» (exemplo literal do dono)
    if (table === 'courses' && ev('courses') && String(row.status) === 'published') {
      const prev = extra?.prev as Record<string, unknown> | null | undefined
      if (op === 'update' && prev && String(prev.status) === 'published') return
      const instructor = await profileName(client, row.instructor_id)
      const price = row.is_free ? '🆓 Grátis' : `${row.discount_price ?? row.price ?? 0} ${row.currency || 'MZN'}`
      await discordSend(cfg, {
        title: `✅ Curso aprovado e publicado: ${String(row.title || '—')}`,
        description: `O curso **${String(row.title || '—')}** foi adicionado e aprovado com sucesso — já está disponível no catálogo público.`,
        url: `${base}/course/${encodeURIComponent(String(row.slug || row.id || ''))}`,
        color: 0x22c55e,
        fields: [
          { name: 'Formador', value: instructor, inline: true },
          { name: 'Preço', value: price, inline: true },
        ],
      })
      return
    }

    // conteúdo público do blog (anúncio público — mantido)
    if (table === 'posts' && ev('posts') && String(row.status) === 'published') {
      const slug = row.slug ? String(row.slug) : String(row.id || '')
      await discordSend(cfg, {
        title: `📝 Post publicado: ${String(row.title || '—')}`,
        description: String(row.excerpt || '').slice(0, 300),
        url: `${base}/post/${encodeURIComponent(slug)}`,
        color: 0x3b82f6,
      })
      return
    }
  } catch { /* silencioso — Discord nunca derruba fluxos */ }
}

'''

replace_span(
    '/** Espelho dos eventos de dados no Discord',
    '/** Anúncios do staff',
    NEW_FNX,
    'discordFromDataEvent → público',
)

# 4) discordNewUser removido (individual: nome + e-mail)
replace_span(
    '/** v2.85: novo membro registado',
    '/** v2.86: estatísticas semanais',
    '',
    'discordNewUser removido',
)

# 5) cabeçalho: lista de eventos → nota pública
s = src.find('// Eventos activáveis (19):')
if s >= 0:
    e = src.find('// v2.85: BOT INTEGRADO', s)
    if e >= 0:
        header = (
            '// v2.101: SÓ ANÚNCIOS PÚBLICOS chegam ao Discord (dono): courses · posts ·\n'
            '//   announcements · digest. Mensagens privadas/de grupos, fórum e eventos\n'
            '//   individuais (pagamentos, inscrições, certificados por aluno, quiz…)\n'
            '//   NUNCA são enviados — o Discord é o canal PÚBLICO da comunidade.\n'
        )
        src = src[:s] + header + src[e:]
        changes.append('OK   cabeçalho actualizado')
    else:
        changes.append('SKIP cabeçalho (fim ausente)')
else:
    changes.append('SKIP cabeçalho')

if src == orig:
    print('NADA ALTERADO — padrões ausentes'); sys.exit(1)
io.open(PATH, 'w', encoding='utf-8').write(src)
print('\n'.join(changes))
print(f'\ndiscord.ts: {len(orig)} → {len(src)} bytes')
