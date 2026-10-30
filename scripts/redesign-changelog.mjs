// v2.156 (CM): REDESIGN COMPLETO DO CHANGELOG — entradas por COMPONENTE
// Pedido do produto: «refaça todo CHANGELOG, ao invés de usar algo como
// fix(versão):, use fix(componente/ferramenta/recurso/ui/etc):, ou seja, o que
// foi feito (alterações, no estilo categorizado, como adições, alterações,
// correções, eliminações, etc)».
//
// O que o script faz (nos DOIS ficheiros, EN e PT):
//  1. corrige a linha de cabeçalho duplicada da v2.30.0;
//  2. reescreve a nota de Formato (commits passam a usar ESCOPO DE COMPONENTE);
//  3. normaliza TODOS os subtítulos heterogéneos (Features/Novidades/Technical/
//     Verificação/Correcções/…) para as categorias Keep a Changelog
//     Added / Changed / Removed / Fixed / Security / Quality;
//  4. remove os prefixos antigos `feat:`/`fix:`/`chore:` das entradas e
//     abre CADA entrada com o COMPONENTE em negrito («**certificados:** …»),
//     classificado por palavras-chave (mapa de ~30 componentes, pt e en);
//  5. mantém a ordem cronológica das versões, os títulos «Lote …» (em itálico)
//     e os sub-bullets colados à entrada pai.
import { readFileSync, writeFileSync } from 'node:fs'

// ── componentes canónicos (ordem = prioridade de classificação) ──────────────
const COMPONENTS = [
  { pt: 'crachás', en: 'badges', re: /crach[áa]|\bidcard|carteirinha|\bbadges?\b/i },
  { pt: 'certificados', en: 'certificates', re: /certificado|certificate|\bserial\b/i },
  { pt: 'pagamentos', en: 'payments', re: /pagamento|payment|checkout|invoice|fatura|factura|pre[çc]o|pricing|wallet|carteira|saldo|monetiz|receita|assinatura|\bplano\b|\bplan\b|premium|cup[ãa]o|coupon|desconto|paystack/i },
  { pt: 'testes', en: 'quizzes', re: /quiz|testes?\b|provas?\b|exame|gradebook|grades?\b|passing|notas?\b|correc[çc][ãa]o|answer key|\btentativa/i },
  { pt: 'cursos', en: 'courses', re: /cursos?\b|course|trilha|learning path|aulas?\b|lessons?\b|m[óo]dulos?\b|module|curr[íi]culo|conte[úu]do|matr[íi]cula|enrol|inscri[çc]|cap[íi]tulo|chapter|biblioteca|library|subt[íi]tulo|subtitle/i },
  { pt: 'anúncios e parcerias', en: 'ads & partners', re: /parceiro|partner|an[úu]ncio|publicidad|\bads?\b|ad slot|patrocin|sponsor|doa[çc]|donor|doador/i },
  { pt: 'android', en: 'android', re: /\bapk\b|android|capacitor|pwa|nativa?\b|offline|service worker|splash|statusbar|telem[óo]vel|\bmobile\b|cordova|\bwebview\b/i },
  { pt: 'desktop', en: 'desktop', re: /windows|electron|linux|appimage|\bdeb\b|\bexe\b|instalador|desktop|port[áa]til/i },
  { pt: 'i18n', en: 'i18n', re: /i18n|tradu|idiomas?\b|language|\blang\b|locale|tradu[çc]/i },
  { pt: 'administração', en: 'admin', re: /\badmin|painel|\bpanel\b|dashboard|relat[óo]rio|\breports?\b|auditoria|modera[çc]|backoffice|impersonat|\bcsv\b|exportar/i },
  { pt: 'contas', en: 'accounts', re: /utilizador|usu[áa]rio|\busers?\b|contas?\b|account|perfil|profile|registos?\b|registro|signup|log ?in|login|auth|senha|password|palavra-passe|\b2fa\b|\bmfa\b|sess[ãa]o|session|oauth|avatar|username|recuperar|\bban\b|bloqueado|inactividade|inactivity|convite|invite|referral|refer[êe]ncia|indica[çc]o/i },
  { pt: 'ao vivo', en: 'live', re: /ao vivo|\blive\b|streaming|webinar|zoom|meet\b|teams\b/i },
  { pt: 'gamificação', en: 'gamification', re: /gamifica|pontos?\b|\bpoints?\b|conquista|achievement|emblema|leaderboard|streak|\bvip\b|loja\b|\bshop\b|cosm[ée]tic|recompensa|reward|n[íi]vel|\blevel\b|\bxp\b|moeda|\bcoin|roleta|\bdaily\b|miss[ãa]o|quest\b/i },
  { pt: 'notificações', en: 'notifications', re: /notifica|notification|\bpush\b|sino|\bbell\b/i },
  { pt: 'mensagens', en: 'messaging', re: /\bchat|mensagens?\b|messages?\b|conversas?\b|\bdms?\b|inbox| direct message/i },
  { pt: 'comunidade', en: 'community', re: /d[úu]vidas?\b|pergunta|\bqa\b|f[óo]rum|coment[áa]rio|comments?\b|avalia[çc]|reviews?\b|amigos?\b|friends?\b|grupos?\b|social|partilha|seguir|\bfollow\b|perfil p[úu]blico/i },
  { pt: 'equipa', en: 'team', re: /equipa|equipe|\bteam\b|membro|member|cargo|colaborador|\bstaff\b/i },
  { pt: 'pesquisa', en: 'search', re: /pesquisa|search|busca|filtros?\b|filter|filtrar/i },
  { pt: 'e-mails', en: 'email', re: /e-?mails?\b|smtp|resend/i },
  { pt: 'segurança', en: 'security', re: /segur|security|\brls\b|tokens?\b|csrf|spam|abuso|abuse|privacidade|privacy|gdpr|lgpd|vulner|hash|criptograf|encript|rate.?limit|\bguard\b/i },
  { pt: 'desempenho', en: 'performance', re: /desempenho|performance|bundle|lazy|caches?\b|memoiz|otimiza|optimiza|velocidade|\blcp\b|carregamento|hidrata/i },
  { pt: 'actualizações', en: 'updates', re: /downloads?\b|descarreg|\breleases?\b|assets?\b|atualiza|actualiza|\bupdate\b|upgrade|app_version/i },
  { pt: 'calendário', en: 'calendar', re: /calend[áa]rio|calendar|agenda|agend|lembrete|reminder/i },
  { pt: 'blog', en: 'blog', re: /blog|posts?\b|not[íi]cias?\b|\bnews\b|\brss\b|\bfeed\b/i },
  { pt: 'documentação e suporte', en: 'docs & support', re: /\bdocs\b|documenta[çc]|faq|suporte|support|ajuda|help|tutorial|manual|guia|onboarding/i },
  { pt: 'ia', en: 'AI', re: /\bia\b|\bai\b|chatbot|carsaibot|gpt|openai|gemini|legendas?\b|captions?\b|transcri[çc]/i },
  { pt: 'acessibilidade', en: 'accessibility', re: /acessibilidade|a11y|aria-|screen reader|contraste|leitor de ecr[ãa]/i },
  { pt: 'api/backend', en: 'api/backend', re: /\bapis?\b|endpoint|supabase|base de dados|database|\bbd\b|schemas?\b|migra|quota|backup|\bcron\b|webhook|servidor|\bserver\b|payload|route\.ts|\bjson\b|pglast|\bsql\b/i },
  { pt: 'navegação', en: 'navigation', re: /navega|\bnav\b|rotas?\b|routes?\b|deep.?link|breadcrumb|redirect|p[áa]ginas?\b|\bpages?\b|\bmenu\b/i },
  { pt: 'ui', en: 'ui', re: /footer|rodap[ée]|header|cabe[çc]alho|bot[ãa]o|bot[õo]es|button|modal|di[áa]logo|dialog|temas?\b|dark mode|modo escuro|\bcss\b|anima|animation|hero|log[óo]tipo|favicon|responsiv|layout|tabelas?\b|table|[íi]cones?\b|\bicon\b|toast|skeleton|spinner|tipografia|fontes?\b|ondas?\b|wave|scroll|pr[ée]via|preview|cart[õo]es?\b|\bcard\b|gradiente|sombra|espa[çc]amento|padding|margem|\bbanner\b|marquee|parallax/i },
]
const FALLBACK = { pt: 'geral', en: 'general' }

// ── subtítulos antigos → categoria canónica ──────────────────────────────────
const HEADER_MAP = {
  'added': 'Added', 'new features': 'Added', 'features': 'Added', 'novidades': 'Added', 'novidades & melhorias': 'Added',
  'added / improved': 'MIXED', 'correcções e novidades': 'MIXED',
  'changed': 'Changed', 'changes': 'Changed', 'improvements': 'Changed', 'melhorias': 'Changed', 'nota operacional': 'Changed',
  'removed': 'Removed',
  'fixed': 'Fixed', 'fixes': 'Fixed', 'correcções': 'Fixed', 'correcções & ajustes': 'Fixed', 'fixed / improved': 'Fixed',
  'security': 'Security',
  'quality': 'Quality', 'technical': 'Quality', 'tech': 'Quality', 'verificação': 'Quality', 'verificacao': 'Quality',
}
const CAT_ORDER = ['Added', 'Changed', 'Deprecated', 'Removed', 'Fixed', 'Security', 'Quality']

function classifyComponent(text) {
  for (const c of COMPONENTS) if (c.re.test(text)) return c
  return FALLBACK
}

function detectType(text) {
  if (/removed|removid|eliminad|retirad|tirad|deixou de|apagad|deleted|descontinuad/i.test(text)) return 'Removed'
  if (/\bfix|corrig|correc[çc]|bugs?\b|errad|quebrad|resolv|hotfix/i.test(text)) return 'Fixed'
  if (/tsc|eslint|i18n audit|\bbuild\b|test-|qa visual|pglast|verifica[çc][õe]s|regress|\bbump\b/i.test(text)) return 'Quality'
  if (/adicion|acresc|nov[ao]\s|gains|ganha|estreia|introduz|criad|lan[çc]|surge|\bnew\b|added|agora (tem|existe|h[áa]|pode)|passa a existir/i.test(text)) return 'Added'
  return 'Changed'
}

// transforma UMA entrada: tira o prefixo antigo e abre com o componente
function transformBullet(raw, lang) {
  let text = raw.replace(/^(feat|fix|chore|docs|add|refactor|perf|test|build|ci|security|remove|update)[:(]\s*/i, '')
  const comp = classifyComponent(text)[lang]
  const m = /^\*\*(.+?)\*\*\s*(—|–|-)?\s*/.exec(text)
  if (m) {
    const rest = text.slice(m[0].length)
    const dash = (m[2] || '—')
    return `**${comp}: ${m[1].trim()}** ${dash} ${rest}`.replace(/\s+$/, '')
  }
  return `**${comp}:** ${text}`
}

function processFile(path, lang, introMd, formatMd) {
  const md = readFileSync(path, 'utf8')
  const lines = md.split('\n')
  const sections = []
  let cur = null
  let mode = null // categoria canónica | 'MIXED' | null
  const pushSection = () => { if (cur) sections.push(cur) }

  for (const line of lines) {
    const sec = /^##\s*\[([^\]]+)\]\s*[—–-]\s*(.*)$/.exec(line.trim())
    if (sec) {
      // v2.30.0 vinha com o cabeçalho DUPLICADO na mesma linha — corta no 2.º «## [»
      let rest = sec[2]
      const dup = rest.indexOf('## [')
      if (dup >= 0) rest = rest.slice(0, dup).trim()
      pushSection()
      cur = { version: sec[1].trim(), date: rest, lote: null, groups: new Map(), order: [], notes: [] }
      mode = null
      continue
    }
    if (!cur) continue // cabeçalho do ficheiro (H1 + intro) — substituído no fim
    const sub = /^#{3,4}\s+(.+?)\s*$/.exec(line)
    if (sub) {
      const title = sub[1].replace(/\*\*/g, '').trim()
      if (/^lote\b/i.test(title)) { cur.lote = title; mode = null; continue }
      const mapped = HEADER_MAP[title.toLowerCase()]
      if (mapped && mapped !== 'MIXED') {
        mode = mapped
        if (!cur.groups.has(mapped)) { cur.groups.set(mapped, []); cur.order.push(mapped) }
        continue
      }
      mode = 'MIXED'
      if (!cur.groups.has('MIXED')) { cur.groups.set('MIXED', []); cur.order.push('MIXED') }
      continue
    }
    const bullet = /^- (.*)$/.exec(line)
    if (bullet && mode) {
      cur.groups.get(mode).push({ text: bullet[1], subs: [] })
      continue
    }
    const subBullet = /^\s+[-*] (.*)$/.exec(line)
    if (subBullet) {
      const lastOf = (cat) => { const a = cur.groups.get(cat); return a && a.length ? a[a.length - 1] : null }
      let parent = null
      for (const cat of [...cur.order].reverse()) { parent = lastOf(cat); if (parent) break }
      if (parent) parent.subs.push(subBullet[1])
      else cur.notes.push(line)
      continue
    }
    if (line.trim()) { cur.notes.push(line) }
  }
  pushSection()

  // ── reconstrução ───────────────────────────────────────────────────────────
  const out = [introMd, '', formatMd, '', '## [Unreleased]', '']
  for (const s of sections) {
    out.push(`## [${s.version}]${s.date ? ` — ${s.date}` : ''}`, '')
    if (s.lote) out.push(`*${s.lote}*`, '')
    for (const n of s.notes) out.push(n)
    if (s.notes.length) out.push('')
    // agrupa as MIXED por tipo detectado
    const groups = new Map()
    const order = []
    const addTo = (cat, b) => {
      if (!groups.has(cat)) { groups.set(cat, []); order.push(cat) }
      groups.get(cat).push(b)
    }
    for (const cat of s.order) {
      if (cat === 'MIXED') for (const b of s.groups.get('MIXED')) addTo(detectType(b.text), b)
      else for (const b of s.groups.get(cat)) addTo(cat, b)
    }
    const cats = CAT_ORDER.filter((c) => groups.has(c))
    for (const cat of cats) {
      out.push(`### ${cat}`, '')
      for (const b of groups.get(cat)) {
        out.push(`- ${transformBullet(b.text, lang)}`)
        for (const sub of b.subs) out.push(`  - ${sub}`)
      }
      out.push('')
    }
    if (!cats.length) out.push('')
  }
  // colapsa 3+ linhas vazias
  const final = out.join('\n').replace(/\n{3,}/g, '\n\n').replace(/\n+$/, '\n')
  writeFileSync(path, final)
  return sections.length
}

const FORMAT_EN = `## Format (since v2.156.0)

- **Commits** follow [Conventional Commits](https://www.conventionalcommits.org): \`type(scope): summary\` — the **scope is the COMPONENT touched**, never the version (\`feat(certificados): …\`, \`fix(ui): …\`, \`refactor(api): …\`); the version goes in the commit body. Types in use: **feat**, **fix**, **refactor**, **perf**, **docs**, **test**, **build**, **ci**, **chore**. Breaking changes append \`!\` before the colon.
- **Changelog entries** use the [Keep a Changelog](https://keepachangelog.com) categories — **Added / Changed / Removed / Fixed / Security**, plus the project-specific **Quality** (tests, QA, tooling) — and every entry opens with its **component in bold** (\`**certificados:** …\`), so a reader can scan one component across all versions. The canonical components: badges, certificates, payments, quizzes, live, courses, ads & partners, admin, i18n, accounts, gamification, notifications, messaging, community, team, search, email, security, performance, android, desktop, updates, calendar, blog, docs & support, AI, accessibility, api/backend, navigation, ui, general.
- Entries before v2.156.0 were retro-tagged with their component and normalized into these categories from the original narrative format (one bullet per work item, heterogeneous subtitles, \`feat:\`/\`fix:\`/\`chore:\` prefixes).`

const FORMAT_PT = `## Formato (desde a v2.156.0)

- **Commits** seguem [Conventional Commits](https://www.conventionalcommits.org): \`tipo(escopo): resumo\` — o **escopo é o COMPONENTE tocado**, nunca a versão (\`feat(certificados): …\`, \`fix(ui): …\`, \`refactor(api): …\`); a versão vai no corpo do commit. Tipos em uso: **feat**, **fix**, **refactor**, **perf**, **docs**, **test**, **build**, **ci**, **chore**. Mudanças incompatíveis acrescentam \`!\` antes dos dois pontos.
- **Entradas deste registo** usam as categorias do [Keep a Changelog](https://keepachangelog.com) — **Added / Changed / Removed / Fixed / Security**, mais a secção própria do projecto **Quality** (testes, QA, ferramentas) — e cada entrada abre com o **componente em negrito** (\`**certificados:** …\`), para se poder seguir um componente ao longo de todas as versões. Componentes canónicos: crachás, certificados, pagamentos, testes, ao vivo, cursos, anúncios e parcerias, administração, i18n, contas, gamificação, notificações, mensagens, comunidade, equipa, pesquisa, e-mails, segurança, desempenho, android, desktop, actualizações, calendário, blog, documentação e suporte, ia, acessibilidade, api/backend, navegação, ui, geral.
- Entradas anteriores à v2.156.0 foram retro-etiquetadas com o seu componente e normalizadas nestas categorias a partir do formato narrativo original (um ponto por trabalho, subtítulos heterogéneos, prefixos \`feat:\`/\`fix:\`/\`chore:\`).`

const INTRO_EN = `# Changelog — Carsai LMS

All notable changes to this project are documented here. The Portuguese mirror lives in [\`CHANGELOG.pt.md\`](CHANGELOG.pt.md).`
const INTRO_PT = `# Registo de alterações — Carsai LMS

Todas as alterações notáveis do projecto ficam aqui. O espelho inglês vive em [\`CHANGELOG.md\`](CHANGELOG.md).`

const nEn = processFile('CHANGELOG.md', 'en', INTRO_EN, FORMAT_EN)
const nPt = processFile('CHANGELOG.pt.md', 'pt', INTRO_PT, FORMAT_PT)
console.log(`EN sections: ${nEn} · PT sections: ${nPt}`)
