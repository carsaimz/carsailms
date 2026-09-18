// Carsai LMS — v2.14: CarsaiBrain — motor local de conversação do CarsaiBot
// Substitui o antigo fallback por regras (só português) por um motor que:
//  1) detecta o idioma de CADA mensagem (scripts + palavras funcionais),
//  2) classifica a intenção com correspondência difusa (tolera erros de escrita),
//  3) usa o contexto real da plataforma (catálogo, pontos, streak, inscrições) e
//     os trechos RAG das aulas,
//  4) responde no idioma detectado (pt, en, es, fr, de, ar, sw, zh).
// Zero dependências, zero download — corre na edge/serverless em <1ms.
// Com um provedor IA configurado (ou IA no dispositivo) o bot é ainda melhor;
// sem nada, o CarsaiBrain garante respostas úteis e no idioma do utilizador.

export const BRAIN_VERSION = '2.14'

export type Lang = 'pt' | 'en' | 'es' | 'fr' | 'de' | 'ar' | 'sw' | 'zh'
const BANK: Lang[] = ['pt', 'en', 'es', 'fr', 'de', 'ar', 'sw', 'zh']

export interface BrainInput {
  question: string
  history?: { role: string; content: string }[]
  dbContext: string
  ragText?: string
  uiLang?: string
  pageTitle?: string
}

// ─── normalização e detecção de idioma ───────────────────────

/** minúsculas + sem acentos + espaços limpos (mantém scripts não-latinos) */
function norm(s: string): string {
  return String(s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

function hasScript(s: string, re: RegExp): boolean {
  const m = s.match(re)
  return !!m && m.length >= Math.min(2, Math.ceil(s.length * 0.08))
}

/** palavras funcionais por idioma — vence o idioma com mais correspondências */
const DETECT: Partial<Record<Lang | 'it', string[]>> = {
  pt: ['ola', 'bom dia', 'boa tarde', 'boa noite', 'obrigado', 'obrigada', 'obg', 'nao', 'voce', 'vc', 'quero', 'posso', 'tenho', 'muito', 'sou', 'meu', 'minha', 'preco', 'esta', 'estou', 'favor', 'curso', 'aqui', 'vamos', 'certificado', 'consigo', 'quanto', 'qual', 'quais', 'onde'],
  en: ['the', 'hello', 'thanks', 'thank you', 'please', 'how', 'what', 'course', 'courses', 'price', 'want', 'have', 'this', 'that', 'with', 'about', 'certificate', 'does', 'much', 'can', 'you'],
  es: ['hola', 'gracias', 'buenos dias', 'buenas tardes', 'precio', 'quiero', 'puedo', 'tengo', 'estoy', 'cuanto', 'donde', 'curso', 'certificado', 'por favor', 'muy', 'está', 'esta', 'cuesta', 'cuando', 'como'],
  fr: ['bonjour', 'bonsoir', 'merci', 'combien', 'comment', 'cours', 'prix', 'certificat', 'je veux', 'puis-je', "j'ai", 'suis', 'pas', 'vous', 'avec', 'pour', 'tres', 'svp'],
  de: ['hallo', 'guten tag', 'danke', 'kurs', 'preis', 'ich will', 'ich kann', 'ich habe', 'zertifikat', 'nicht', 'sehr', 'gut', 'wie viel', 'warum', 'meine', 'mein'],
  sw: ['habari', 'asante', 'niaje', 'mambo', 'kozi', 'bei', 'ninaweza', 'ninataka', 'ninayo', 'cheti', 'jinsi', 'karibu', 'tafadhali', 'sana', 'ndiyo', 'hapana', 'kwa', 'hii', 'kuhusu'],
  it: ['ciao', 'grazie', 'come', 'corso', 'prezzo', 'voglio', 'posso', 'ho', 'sono', 'certificato', 'molto', 'quanto', 'per favore', 'non'],
}

export function detectLanguage(text: string, uiFallback = 'pt'): Lang {
  const raw = String(text || '')
  if (hasScript(raw, /[\u4e00-\u9fff\u3400-\u4dbf]/g)) return 'zh'
  if (hasScript(raw, /[\u0600-\u06ff\u0750-\u077f]/g)) return 'ar'
  if (hasScript(raw, /[\uac00-\ud7af]/g)) return 'zh' // hangul → sem respostas ko; cai para zh? melhor en
  if (hasScript(raw, /[\u0400-\u04ff]/g)) return 'en' // cirílico → sem banco ru; inglês como língua franca
  const q = ' ' + norm(raw) + ' '
  let best: Lang | 'it' | null = null
  let bestScore = 0
  for (const [lg, words] of Object.entries(DETECT)) {
    let s = 0
    for (const w of words) if (q.includes(` ${w} `) || q.includes(` ${w}?`) || q.includes(`${w} ?`)) s++
    if (s > bestScore) { bestScore = s; best = lg as Lang | 'it' }
  }
  if (best && bestScore >= 2) {
    if (best === 'it') return 'es' // italiano → responde em espanhol (próximo)
    return best
  }
  if (best && bestScore === 1) return best === 'it' ? 'es' : best
  const ui = (uiFallback || 'pt') as Lang
  return BANK.includes(ui) ? ui : 'en'
}

// ─── intenções ───────────────────────────────────────────────

type IntentId =
  | 'greeting' | 'thanks' | 'bye' | 'who' | 'help' | 'courses' | 'price' | 'enroll'
  | 'payments' | 'coupon' | 'certificate' | 'support' | 'instructor' | 'progress'
  | 'points' | 'streak' | 'login' | 'studytips' | 'langrequest' | 'donate'
  | 'partner' | 'testimonial' | 'about' | 'math' | 'unknown'

interface Intent { id: IntentId; words: string[] }

const INTENTS: Intent[] = [
  { id: 'greeting', words: ['ola', 'bom dia', 'boa tarde', 'boa noite', 'oi', 'e ai', 'hello', 'hi', 'hey', 'hola', 'buenos dias', 'buenas', 'bonjour', 'salut', 'bonsoir', 'hallo', 'guten tag', 'habari', 'jambo', 'mambo', 'niaje', '你好', '您好', 'مرحبا', 'اهلا', 'هلا', 'salam', 'ciao'] },
  { id: 'thanks', words: ['obrigado', 'obrigada', 'valeu', 'vlw', 'thanks', 'thank you', 'gracias', 'merci', 'danke', 'asante', 'shukran', '谢谢', 'شكرا'] },
  { id: 'bye', words: ['tchau', 'adeus', 'ate logo', 'ate amanha', 'bye', 'goodbye', 'see you', 'adios', 'hasta luego', 'au revoir', 'auf wiedersehen', 'tschuss', 'kwaheri', '再见', 'وداعا', 'الى اللقاء'] },
  { id: 'who', words: ['quem es tu', 'quem e voce', 'quem es', 'who are you', 'your name', 'qui es tu', 'wer bist du', 'wewe ni nani', '你是谁', 'من انت', 'que bot', 'which bot', 'que eres', 'tu es qui'] },
  { id: 'help', words: ['ajuda', 'me ajuda', 'help', 'ayuda', 'aide', 'hilfe', 'msaada', '帮助', 'مساعدة', 'o que podes fazer', 'o que voce faz', 'o que pode fazer', 'what can you do', 'que puedes hacer', 'que peux tu faire', 'was kannst du', 'uwezo wako', 'como funciona', 'how does it work', 'como usar', 'how to use', 'nao sei o que fazer', 'estou perdido'] },
  { id: 'courses', words: ['cursos', 'curso', 'courses', 'catalogo', 'catalog', 'kozi', 'formacao', 'formacoes', 'aprender', 'aprender', 'learn', 'estudar o que', 'que cursos', 'quais cursos', 'what courses', 'que cursos hay', 'quels cours', 'welche kurse', 'kozi zipi', 'tem cursos', 'listar cursos', 'ver cursos', '课程', 'الدورات', 'دورة', 'ver oferta', 'oferta formativa'] },
  { id: 'price', words: ['preco', 'custo', 'custa', 'quanto custa', 'quanto sai', 'price', 'cost', 'cuanto cuesta', 'precio', 'combien', 'prix', 'wie viel', 'preis', 'bei', 'gharama', '多少钱', 'السعر', 'كم ثمن', 'caro', 'barato', 'gratuito', 'gratis', 'free', 'سعر', 'ثمن', 'cuesta', 'كم', 'كم يبلغ'] },
  { id: 'enroll', words: ['inscrever', 'inscricao', 'matricula', 'matricular', 'enroll', 'sign up for', 'inscribir', 'inscripcion', 'inscrire', 'inscription', 'anmelden', 'kujiandikisha', 'andikisha', 'التسجيل', 'تسجيل في', '注册', '报名', 'entrar no curso', 'comecar um curso', 'start a course', 'quero me inscrever', 'me inscrever', 'quero inscrever', 'fazer inscrição', 'fazer inscricao'] },
  { id: 'payments', words: ['pagamento', 'pagar', 'mpesa', 'm-pesa', 'e-mola', 'emola', 'mkesh', 'm-kesh', 'transferencia', 'payment', 'pay', 'paiement', 'zahlung', 'bezahlen', 'malipo', '付款', 'دفع', 'paypal', 'visa', 'cartao', 'comprovativo', 'recibo', 'factura'] },
  { id: 'coupon', words: ['cupom', 'cupao', 'coupon', 'desconto', 'discount', 'promo', 'promocional', 'codigo promocional', 'rabais', 'rabatt', 'punguzo', '优惠券', 'كوبون', 'خصم', 'voucher'] },
  { id: 'certificate', words: ['certificado', 'certificate', 'certificat', 'zertifikat', 'cheti', '证书', 'شهادة', 'diploma', 'diploma'] },
  { id: 'support', words: ['contacto', 'contato', 'suporte', 'apoio', 'support', 'email', 'e-mail', 'telefone', 'whatsapp', 'contact', 'telefono', 'telefon', 'kontakt', 'mawasiliano', '联系', 'اتصل', 'تواصل', 'falar com alguem', 'atendimento', 'reclamacao', 'problema'] },
  { id: 'instructor', words: ['formador', 'formadora', 'instrutor', 'professor', 'professora', 'ensinar', 'leccionar', 'ministrar', 'instructor', 'teacher', 'enseigner', 'profesor', 'ensenar', 'enseignant', 'lehrer', 'unterrichten', 'mwalimu', 'kufundisha', '老师', '教师', 'مدرس', 'virar formador', 'become instructor', 'ser formador'] },
  { id: 'progress', words: ['progresso', 'meu progresso', 'como vou', 'andamento', 'my progress', 'avance', 'progreso', 'fortschritt', 'maendeleo', '进度', 'تقدمي', 'onde parei', 'continuar aula', 'continue learning', 'minhas aulas'] },
  { id: 'points', words: ['pontos', 'points', 'ranking', 'leaderboard', 'classificacao', 'medalha', 'medalhas', 'badge', 'badges', 'puntuacion', 'punkte', 'alama', '积分', '勋章', 'نقاط', 'gamificacao', 'gamification', 'top alunos'] },
  { id: 'streak', words: ['streak', 'sequencia', 'dias seguidos', 'seguidos', 'racha', 'serie de dias', 'mfululizo', '连续', 'سلسلة'] },
  { id: 'login', words: ['palavra-passe', 'senha', 'password', 'esqueci', 'recuperar', 'reset password', 'entrar na conta', 'logar', 'login', 'log in', 'sign in', 'no puedo entrar', 'nao consigo entrar', 'cannot log in', "can't login", 'mot de passe', 'contrasena', 'passwort', 'nywila', '密码', '登录', 'كلمة السر', 'conta bloqueada', 'verificar email', 'confirmar email'] },
  { id: 'studytips', words: ['dica', 'dicas', 'estudar melhor', 'como estudar', 'study tips', 'consejos', 'estudiar', 'apprendre', 'lerntipps', 'lernen', 'vidzo', 'kusoma', '学习', 'نصائح', 'concentracao', 'foco', 'motivacao', 'procrastinacao'] },
  { id: 'donate', words: ['doacao', 'doar', 'donate', 'donation', 'don', 'spende', 'mchango', '捐赠', 'تبرع', 'apoio financeiro'] },
  { id: 'partner', words: ['parceria', 'parcerias', 'partner', 'partnership', 'sociedade', 'partenaire', 'ushirikiano', '合作', 'شراكة', 'colaborar', 'collaborate'] },
  { id: 'testimonial', words: ['depoimento', 'depoimentos', 'testimonial', 'testimonials', 'opiniao', 'opinioes', 'temoignage', 'erfahrungen', 'maoni', '评价', 'آراء', 'review', 'experiencia'] },
  { id: 'about', words: ['sobre', 'quem somos', 'about', 'about us', 'acerca', 'qui sommes nous', 'uber uns', 'kuhusu', '关于', 'عنا', 'plataforma', 'platform', 'carsai'] },
]

// ─── correspondência (exacta + difusa) ───────────────────────

function bigrams(s: string): Set<string> {
  const out = new Set<string>()
  for (let i = 0; i < s.length - 1; i++) out.add(s.slice(i, i + 2))
  return out
}

/** coeficiente de Dice entre duas strings (0..1) — tolera pequenos erros de escrita */
function dice(a: string, b: string): number {
  const A = bigrams(a), B = bigrams(b)
  if (!A.size || !B.size) return 0
  let inter = 0
  for (const g of A) if (B.has(g)) inter++
  return (2 * inter) / (A.size + B.size)
}

function matchIntent(qNorm: string, tokens: string[]): { id: IntentId; score: number } {
  let best: IntentId = 'unknown'
  let bestScore = 0
  for (const intent of INTENTS) {
    let score = 0
    for (const w of intent.words) {
      const wn = norm(w)
      if (!wn) continue
      const latin = /^[a-z0-9' -]+$/.test(wn)
      let hit = false
      if (latin) {
        // correspondência por limites de palavra — evita falsos positivos
        // (ex.: "oi" dentro de "points")
        hit = qNorm === wn || new RegExp(`(^|[^a-z0-9])${wn.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}([^a-z0-9]|$)`).test(qNorm)
      } else {
        hit = qNorm.includes(wn) // CJK/árabe: sub-string
      }
      if (hit) {
        score += wn.includes(' ') ? 3 : wn.length >= 7 ? 3 : 2
        continue
      }
      // difusa: palavras longas vs tokens da pergunta (erros de digitação, plural)
      if (wn.length >= 5) {
        for (const tk of tokens) {
          if (tk.length >= 4 && Math.abs(tk.length - wn.length) <= 3 && dice(tk, wn) >= 0.84) {
            score += 1.5
            break
          }
        }
      }
    }
    // saudações só dominam em mensagens curtas ("olá" vs "olá, quanto custa o curso?")
    if (intent.id === 'greeting' && tokens.length > 4) score = Math.min(score, 1)
    if (score > bestScore) { bestScore = score; best = intent.id }
  }
  return { id: best, score: bestScore }
}

// ─── matemática segura (sem eval) ────────────────────────────

function evalExpr(src: string): number | null {
  const s = src.replace(/,/g, '.')
  let i = 0
  const peek = () => s[i]
  const skip = () => { while (i < s.length && s[i] === ' ') i++ }
  function parseExpr(): number | null {
    let left = parseTerm()
    if (left === null) return null
    while (true) {
      skip()
      const c = peek()
      if (c === '+' || c === '-') { i++; const r = parseTerm(); if (r === null) return null; left += c === '+' ? r : -r }
      else return left
    }
  }
  function parseTerm(): number | null {
    let left = parseFactor()
    if (left === null) return null
    while (true) {
      skip()
      const c = peek()
      if (c === '*' || c === '/') { i++; const r = parseFactor(); if (r === null) return null; if (c === '/' && r === 0) return null; left = c === '*' ? left * r : left / r }
      else return left
    }
  }
  function parseFactor(): number | null {
    skip()
    if (peek() === '-') { i++; const v = parseFactor(); return v === null ? null : -v }
    if (peek() === '+') { i++; return parseFactor() }
    if (peek() === '(') {
      i++
      const v = parseExpr()
      skip()
      if (peek() !== ')' || v === null) return null
      i++
      return v
    }
    const start = i
    while (i < s.length && /[0-9.]/.test(s[i])) i++
    if (i === start) return null
    const n = parseFloat(s.slice(start, i))
    return Number.isFinite(n) ? n : null
  }
  const v = parseExpr()
  skip()
  if (v === null || i < s.length) return null
  return v
}

function tryMath(qRaw: string): string | null {
  const q = qRaw
    .replace(/×/g, '*').replace(/·/g, '*').replace(/[x](?=\s*\d)/gi, '*')
    .replace(/÷/g, '/').replace(/−/g, '-').replace(/\^/g, '**')
    .replace(/\bquanto (e|é|sao|são|faz|vale)\b/gi, ' ')
    .replace(/\b(quanto|how much|cuanto|combien|wie viel|hesabu|计算|احسب|calcula|calculer|calculate|berechne|resulta|resultado|result)\b/gi, ' ')
    .replace(/[?！!]/g, ' ')
  // percentagem: "20% de 150"
  const pct = q.match(/(\d+(?:[.,]\d+)?)\s*%\s*(?:de|of|del|von)\s*(\d+(?:[.,]\d+)?)/i)
  if (pct) {
    const v = (parseFloat(pct[1].replace(',', '.')) / 100) * parseFloat(pct[2].replace(',', '.'))
    return fmtNum(v)
  }
  const m = q.match(/[0-9(][0-9+\-*/() .]*[0-9)]|[0-9]+[+\-*/][0-9]+/)
  if (!m) return null
  const expr = m[0].trim()
  if (!/[+\-*/]/.test(expr) || (expr.match(/[0-9]/g) || []).length < 2) return null
  const v = evalExpr(expr)
  return v === null ? null : fmtNum(Math.round(v * 10000) / 10000)
}
function fmtNum(v: number): string {
  return String(Number.isInteger(v) ? v : parseFloat(v.toFixed(4)))
}

// ─── contexto do banco (parse das linhas geradas em /api/chat) ──

interface CatalogItem { title: string; level: string; price: string; students: string; category: string }

function parseCatalog(dbContext: string): { items: CatalogItem[]; total: number } {
  const lines = dbContext.split('\n').filter((l) => l.startsWith('- ') && l.includes(' | Nível: '))
  const catLine = dbContext.match(/## Catálogo de cursos \((\d+) publicados\)/)
  const items = lines.map((l) => {
    const parts = l.replace(/^- /, '').split(' | ')
    const get = (k: string) => { const f = parts.find((p) => p.startsWith(k)); return f ? f.slice(k.length).trim() : '' }
    return { title: parts[0].trim(), level: get('Nível:'), price: get('Preço:'), students: get('Alunos:'), category: get('Categoria:') }
  })
  return { items, total: catLine ? parseInt(catLine[1], 10) : items.length }
}

function parseUser(dbContext: string): { points: number; rank: number; streak: number; badges: number; milestone: string; enrollments: string } | null {
  const gm = dbContext.match(/Gamificação: (\d+) pontos \(posição ~#(\d+)[^)]*\), sequência de estudo: (\d+) dia\(s\), medalhas conquistadas: ([^.]*)\.?/)
  const ms = dbContext.match(/Próximo marco de pontos: (\d+) \(faltam (\d+)\)/)
  const en = dbContext.match(/- Inscrições: (.+)/)
  if (!gm && !en) return null
  return {
    points: gm ? parseInt(gm[1], 10) : 0,
    rank: gm ? parseInt(gm[2], 10) : 0,
    streak: gm ? parseInt(gm[3], 10) : 0,
    badges: gm && gm[4] && !/nenhuma/i.test(gm[4]) ? gm[4].split(', ').length : 0,
    milestone: ms ? `${ms[2]}` : '',
    enrollments: en ? en[1].trim() : '',
  }
}

function isGuest(dbContext: string): boolean {
  return !dbContext.includes('## Dados do utilizador actual')
}

// ─── banco de respostas ──────────────────────────────────────

type Replies = Partial<Record<Lang, string>> & Record<'pt' | 'en', string>
const R = (pt: string, en: string, es: string, fr: string, de: string, ar: string, sw: string, zh: string): Replies => ({ pt, en, es, fr, de, ar, sw, zh })

const REPLIES: Record<string, Replies> = {
  greeting: R(
    'Olá! 👋 Sou o **CarsaiBot**, o assistente da Carsai LMS. Posso ajudar com cursos, inscrições, pagamentos, certificados, pontos e suporte. O que procura?',
    'Hello! 👋 I am **CarsaiBot**, the Carsai LMS assistant. I can help with courses, enrolment, payments, certificates, points and support. What are you looking for?',
    '¡Hola! 👋 Soy **CarsaiBot**, el asistente de Carsai LMS. Puedo ayudar con cursos, inscripciones, pagos, certificados, puntos y soporte. ¿Qué buscas?',
    'Bonjour ! 👋 Je suis **CarsaiBot**, l’assistant de Carsai LMS. Je peux aider pour les cours, inscriptions, paiements, certificats, points et le support. Que cherchez-vous ?',
    'Hallo! 👋 Ich bin **CarsaiBot**, der Assistent von Carsai LMS. Ich helfe bei Kursen, Anmeldungen, Zahlungen, Zertifikaten, Punkten und Support. Was suchen Sie?',
    'مرحباً! 👋 أنا **CarsaiBot**، مساعد منصة Carsai LMS. يمكنني المساعدة في الدورات والتسجيل والمدفوعات والشهادات والنقاط والدعم. كيف أساعدك؟',
    'Habari! 👋 Mimi ni **CarsaiBot**, msaidizi wa Carsai LMS. Naweza kusaidia na kozi, usajili, malipo, cheti, alama na msaada. Unatafuta nini?',
    '你好！👋 我是 **CarsaiBot**，Carsai LMS 的助手。可以帮你了解课程、报名、付款、证书、积分和支持。有什么需要？',
  ),
  thanks: R(
    'Por nada! 😊 Se precisar de mais alguma coisa, estou aqui — cursos, pagamentos, certificados ou suporte.',
    'You are welcome! 😊 If you need anything else — courses, payments, certificates or support — I am here.',
    '¡De nada! 😊 Si necesitas algo más — cursos, pagos, certificados o soporte — aquí estoy.',
    'Je vous en prie ! 😊 Si vous avez besoin d’autre chose — cours, paiements, certificats ou support — je suis là.',
    'Gern geschehen! 😊 Bei allem weiteren — Kurse, Zahlungen, Zertifikate oder Support — bin ich hier.',
    'على الرحب والسعة! 😊 إذا احتجت أي شيء آخر — دورات أو مدفوعات أو شهادات أو دعم — أنا هنا.',
    'Karibu! 😊 Ukihitaji kitu kingine — kozi, malipo, cheti au msaada — niko hapa.',
    '不客气！😊 如果还需要了解课程、付款、证书或支持，随时问我。',
  ),
  bye: R(
    'Até já! 👋 Bom estudo — e lembre-se: cada aula concluída vale pontos. Volte quando quiser!',
    'See you! 👋 Happy studying — remember, every completed lesson earns points. Come back anytime!',
    '¡Hasta pronto! 👋 Buen estudio — y recuerda: cada lección completada da puntos. ¡Vuelve cuando quieras!',
    'À bientôt ! 👋 Bon apprentissage — et rappelez-vous : chaque leçon terminée rapporte des points. Revenez quand vous voulez !',
    'Bis bald! 👋 Viel Erfolg beim Lernen — jede abgeschlossene Lektion bringt Punkte. Komm jederzeit zurück!',
    'إلى اللقاء! 👋 بالتوفيق في دراستك — وتذكّر أن كل درس تكمله يمنحك نقاطاً. عد متى شئت!',
    'Kwaheri! 👋 Soma kwa amani — na kumbuka: kila somo unamiliza hupa alama. Rudi wakati wowote!',
    '再见！👋 学习愉快——每完成一课都能获得积分。随时回来！',
  ),
  who: R(
    'Sou o **CarsaiBot**, o assistente oficial da Carsai LMS 🤖 Conheço a plataforma de ponta a ponta: catálogo de cursos, inscrições, pagamentos (M-Pesa, e-Mola, M-Kesh), certificados, gamificação e suporte. Também consigo procurar no conteúdo das aulas publicadas.',
    'I am **CarsaiBot**, the official assistant of Carsai LMS 🤖 I know the platform end to end: course catalogue, enrolments, payments (M-Pesa, e-Mola, M-Kesh), certificates, gamification and support. I can also search the published lesson content.',
    'Soy **CarsaiBot**, el asistente oficial de Carsai LMS 🤖 Conozco la plataforma de principio a fin: catálogo, inscripciones, pagos (M-Pesa, e-Mola, M-Kesh), certificados, gamificación y soporte. También busco en el contenido de las lecciones publicadas.',
    'Je suis **CarsaiBot**, l’assistant officiel de Carsai LMS 🤖 Je connais la plateforme de bout en bout : catalogue, inscriptions, paiements (M-Pesa, e-Mola, M-Kesh), certificats, gamification et support. Je peux aussi chercher dans le contenu des leçons.',
    'Ich bin **CarsaiBot**, der offizielle Assistent von Carsai LMS 🤖 Ich kenne die Plattform genau: Katalog, Anmeldungen, Zahlungen (M-Pesa, e-Mola, M-Kesh), Zertifikate, Gamification und Support. Ich kann auch in den Lektionsinhalten suchen.',
    'أنا **CarsaiBot**، المساعد الرسمي لمنصة Carsai LMS 🤖 أعرف المنصة بالكامل: الدورات والتسجيل والمدفوعات (M-Pesa وe-Mola وM-Kesh) والشهادات والنقاط والدعم، ويمكنني البحث في محتوى الدروس المنشورة.',
    'Mimi ni **CarsaiBot**, msaidizi rasmi wa Carsai LMS 🤖 Nayafaa platforma yote: kozi, usajili, malipo (M-Pesa, e-Mola, M-Kesh), cheti, alama na msaada. Ninaweza pia kutafuta maudhui ya masomo.',
    '我是 **CarsaiBot**，Carsai LMS 的官方助手 🤖 熟悉平台的一切：课程目录、报名、付款（M-Pesa、e-Mola、M-Kesh）、证书、积分和支持，还能搜索已发布的课程内容。',
  ),
  help: R(
    'Consigo ajudar com:\n- 📚 **Cursos** — catálogo, níveis e preços\n- ✍️ **Inscrições** — como começar\n- 💳 **Pagamentos** — M-Pesa, e-Mola, M-Kesh, transferência, cupons\n- 🎓 **Certificados** — emissão e verificação\n- ⭐ **Gamificação** — pontos, ranking, medalhas, streak\n- 🔑 **Conta** — palavra-passe, acesso, e-mail\n- 🧮 **Contas** — pergunte-me cálculos simples\nFale comigo no seu idioma — entendo português, inglês, espanhol, francês, alemão, árabe, suaile e chinês.',
    'I can help with:\n- 📚 **Courses** — catalogue, levels and prices\n- ✍️ **Enrolment** — how to start\n- 💳 **Payments** — M-Pesa, e-Mola, M-Kesh, transfer, coupons\n- 🎓 **Certificates** — issuing and verification\n- ⭐ **Gamification** — points, ranking, badges, streak\n- 🔑 **Account** — password, access, e-mail\n- 🧮 **Math** — ask me simple calculations\nTalk to me in your language — I understand Portuguese, English, Spanish, French, German, Arabic, Swahili and Chinese.',
    'Puedo ayudar con:\n- 📚 **Cursos** — catálogo, niveles y precios\n- ✍️ **Inscripción** — cómo empezar\n- 💳 **Pagos** — M-Pesa, e-Mola, M-Kesh, transferencia, cupones\n- 🎓 **Certificados** — emisión y verificación\n- ⭐ **Gamificación** — puntos, ranking, medallas, racha\n- 🔑 **Cuenta** — contraseña, acceso, e-mail\n- 🧮 **Cálculos** — pregúntame operaciones simples\nHáblame en tu idioma — entiendo portugués, inglés, español, francés, alemán, árabe, suajili y chino.',
    'Je peux aider avec :\n- 📚 **Cours** — catalogue, niveaux et prix\n- ✍️ **Inscription** — comment commencer\n- 💳 **Paiements** — M-Pesa, e-Mola, M-Kesh, virement, coupons\n- 🎓 **Certificats** — émission et vérification\n- ⭐ **Gamification** — points, classement, badges, série\n- 🔑 **Compte** — mot de passe, accès, e-mail\n- 🧮 **Calculs** — demandez-moi des calculs simples\nParlez-moi dans votre langue — je comprends le portugais, l’anglais, l’espagnol, le français, l’allemand, l’arabe, le swahili et le chinois.',
    'Ich kann helfen bei:\n- 📚 **Kursen** — Katalog, Niveaus, Preise\n- ✍️ **Anmeldung** — so beginnt man\n- 💳 **Zahlungen** — M-Pesa, e-Mola, M-Kesh, Überweisung, Coupons\n- 🎓 **Zertifikaten** — Ausstellung und Prüfung\n- ⭐ **Gamification** — Punkte, Rang, Abzeichen, Serie\n- 🔑 **Konto** — Passwort, Zugang, E-Mail\n- 🧮 **Rechnen** — fragen Sie mich einfache Berechnungen\nSchreiben Sie mir in Ihrer Sprache — ich verstehe Portugiesisch, Englisch, Spanisch, Französisch, Deutsch, Arabisch, Swahili und Chinesisch.',
    'يمكنني المساعدة في:\n- 📚 **الدورات** — الدليل والمستويات والأسعار\n- ✍️ **التسجيل** — كيف تبدأ\n- 💳 **المدفوعات** — M-Pesa وe-Mola وM-Kesh والتحويل والكوبونات\n- 🎓 **الشهادات** — الإصدار والتحقق\n- ⭐ **النقاط** — النقاط والترتيب والشارات\n- 🔑 **الحساب** — كلمة السر والدخول والبريد\n- 🧮 **الحساب الرياضي** — اسألني عمليات بسيطة\nتحدّث معي بلغتك — أفهم البرتغالية والإنجليزية والإسبانية والفرنسية والألمانية والعربية والسواحيلية والصينية.',
    'Naweza kusaidia na:\n- 📚 **Kozi** — orodha, viwango na bei\n- ✍️ **Usajili** — jinsi ya kuanza\n- 💳 **Malipo** — M-Pesa, e-Mola, M-Kesh, uhamisho, kuponi\n- 🎓 **Cheti** — kutoa na kuhakiki\n- ⭐ **Alama** — pointi, daraja, beji, mfululizo\n- 🔑 **Akaunti** — nywila, kuingia, barua pepe\n- 🧮 **Hesabu** — niulize mahesabu rahisi\nZungumza nami kwa lugha yako — naelewa Kireno, Kiingereza, Kihispania, Kifaransa, Kijerumani, Kiarabu, Kiswahili na Kichina.',
    '我可以帮你：\n- 📚 **课程** — 目录、级别和价格\n- ✍️ **报名** — 如何开始\n- 💳 **付款** — M-Pesa、e-Mola、M-Kesh、转账、优惠券\n- 🎓 **证书** — 发放与验证\n- ⭐ **积分** — 积分、排名、徽章、连续学习\n- 🔑 **账户** — 密码、登录、邮箱\n- 🧮 **算术** — 可以问我简单计算\n请用你的语言交流——我懂葡萄牙语、英语、西班牙语、法语、德语、阿拉伯语、斯瓦希里语和中文。',
  ),
  courses: R(
    'Estes são os cursos disponíveis agora:\n{list}\nAbra **/courses** para ver o catálogo completo, filtros por categoria e detalhes de cada curso.',
    'Here are the courses available right now:\n{list}\nOpen **/courses** to see the full catalogue with category filters and details.',
    'Estos son los cursos disponibles ahora:\n{list}\nAbre **/courses** para ver el catálogo completo con filtros y detalles.',
    'Voici les cours disponibles actuellement :\n{list}\nOuvrez **/courses** pour voir le catalogue complet avec filtres et détails.',
    'Das sind die aktuell verfügbaren Kurse:\n{list}\nÖffnen Sie **/courses** für den ganzen Katalog mit Filtern und Details.',
    'هذه الدورات المتاحة الآن:\n{list}\nافتح **/courses** لرؤية الدليل الكامل مع التصفية والتفاصيل.',
    'Hizi ni kozi zinazopatikana sasa:\n{list}\nFungua **/courses** kuona orodha kamili na maelezo.',
    '以下是目前的课程：\n{list}\n打开 **/courses** 查看完整目录和详情。',
  ),
  coursesEmpty: R(
    'Nenhum curso publicado nesta altura — novos cursos são publicados regularmente. Enquanto isso, pode criar conta para ser avisado quando chegarem novidades!',
    'No published courses right now — new courses are published regularly. In the meantime, create an account to be notified when new ones arrive!',
    'No hay cursos publicados ahora mismo — se publican nuevos regularmente. ¡Mientras tanto, crea una cuenta para enterarte!',
    'Aucun cours publié pour le moment — de nouveaux cours arrivent régulièrement. En attendant, créez un compte pour être averti !',
    'Zurzeit sind keine Kurse veröffentlicht — neue erscheinen regelmäßig. Erstellen Sie ein Konto, um informiert zu werden!',
    'لا توجد دورات منشورة حالياً — تُنشر دورات جديدة بانتظام. أنشئ حساباً ليصلك إشعار عند التوفر!',
    'Hakuna kozi zilizochapishwa kwa sasa — kozi mpya huchapishwa mara kwa mara. Fungua akaunti upate taarifa!',
    '目前没有已发布的课程——会定期更新。可以先注册账户以便及时获知。',
  ),
  price: R(
    'Preços actuais:\n{list}\nCursos gratuitos estão marcados como GRATUITO. Os pagamentos aceitam M-Pesa, e-Mola, M-Kesh e transferência, e pode usar um **cupom de desconto** no checkout.',
    'Current prices:\n{list}\nFree courses are marked FREE. Payments accept M-Pesa, e-Mola, M-Kesh and bank transfer, and you can apply a **discount coupon** at checkout.',
    'Precios actuales:\n{list}\nLos cursos gratuitos figuran como GRATIS. Los pagos aceptan M-Pesa, e-Mola, M-Kesh y transferencia, y puedes usar un **cupón de descuento**.',
    'Prix actuels :\n{list}\nLes cours gratuits sont marqués GRATUIT. Les paiements acceptent M-Pesa, e-Mola, M-Kesh et virement, et vous pouvez utiliser un **coupon de réduction**.',
    'Aktuelle Preise:\n{list}\nKostenlose Kurse sind als GRATIS markiert. Zahlungen per M-Pesa, e-Mola, M-Kesh und Überweisung; ein **Rabattcoupon** kann angewendet werden.',
    'الأسعار الحالية:\n{list}\nالدورات المجانية مكتوب عليها مجاني. الدفع عبر M-Pesa وe-Mola وM-Kesh والتحويل، ويمكن استخدام **كوبون خصم**.',
    'Bei sasa:\n{list}\nKozi za bure zimeandikwa BURE. Malipo kwa M-Pesa, e-Mola, M-Kesh na uhamisho, na unaweza kutumia **kuponi ya punguzo**.',
    '当前价格：\n{list}\n免费课程标注为免费。支持 M-Pesa、e-Mola、M-Kesh 和转账付款，结账时可使用**优惠券**。',
  ),
  enroll: R(
    'Inscrever-se é simples:\n1. Crie a sua conta (ou entre)\n2. Abra a página do curso\n3. Clique em **Inscrever-se**\nEm cursos pagos, escolha o método (M-Pesa, e-Mola, M-Kesh, transferência), envie o comprovativo e o acesso é activado após confirmação — normalmente em poucas horas.',
    'Enrolling is simple:\n1. Create your account (or sign in)\n2. Open the course page\n3. Click **Enrol**\nFor paid courses, choose the method (M-Pesa, e-Mola, M-Kesh, transfer), send the receipt and access is activated after confirmation — usually within hours.',
    'Inscribirse es sencillo:\n1. Crea tu cuenta (o inicia sesión)\n2. Abre la página del curso\n3. Pulsa **Inscribirse**\nEn cursos de pago, elige el método (M-Pesa, e-Mola, M-Kesh, transferencia), envía el comprobante y el acceso se activa tras la confirmación — normalmente en horas.',
    'S’inscrire est simple :\n1. Créez votre compte (ou connectez-vous)\n2. Ouvrez la page du cours\n3. Cliquez sur **S’inscrire**\nPour les cours payants, choisissez le moyen (M-Pesa, e-Mola, M-Kesh, virement), envoyez le reçu — l’accès est activé après confirmation, généralement en quelques heures.',
    'Die Anmeldung ist einfach:\n1. Konto erstellen (oder anmelden)\n2. Kursseite öffnen\n3. Auf **Einschreiben** klicken\nBei bezahlten Kursen: Methode wählen (M-Pesa, e-Mola, M-Kesh, Überweisung), Beleg senden — der Zugang wird nach Bestätigung freigeschaltet, meist innerhalb weniger Stunden.',
    'التسجيل بسيط:\n1. أنشئ حسابك (أو ادخل)\n2. افتح صفحة الدورة\n3. اضغط **التسجيل**\nفي الدورات المدفوعة اختر الطريقة (M-Pesa أو e-Mola أو M-Kesh أو تحويل) وأرسل الإيصال، ويُفعَّل الوصول بعد التأكيد — عادة خلال ساعات.',
    'Kujiandikisha ni rahisi:\n1. Fungua akaunti (au ingia)\n2. Fungua ukurasa wa kozi\n3. Bofya **Jiandikishe**\nKwa kozi za kulipa, chagua njia (M-Pesa, e-Mola, M-Kesh, uhamisho), tuma uthibitisho na ufikiaji unafunguliwa baada ya uthibitisho — kwa kawaida ndani ya masaa.',
    '报名很简单：\n1. 创建账户（或登录）\n2. 打开课程页面\n3. 点击**报名**\n付费课程可选择 M-Pesa、e-Mola、M-Kesh 或转账并发送凭证，确认后即可开通访问——通常数小时内。',
  ),
  payments: R(
    'Métodos de pagamento aceites: **M-Pesa**, **e-Mola**, **M-Kesh** e **transferência bancária**.\nDepois de pagar, envie o comprovativo na página de inscrição; a equipa confirma e o curso é activado de imediato. Também pode aplicar um cupom de desconto antes de enviar.',
    'Accepted payment methods: **M-Pesa**, **e-Mola**, **M-Kesh** and **bank transfer**.\nAfter paying, send the receipt on the enrolment page; the team confirms and the course is activated immediately. You can also apply a discount coupon before submitting.',
    'Métodos de pago aceptados: **M-Pesa**, **e-Mola**, **M-Kesh** y **transferencia bancaria**.\nTras pagar, envía el comprobante en la página de inscripción; el equipo confirma y el curso se activa de inmediato. También puedes aplicar un cupón antes de enviar.',
    'Moyens de paiement acceptés : **M-Pesa**, **e-Mola**, **M-Kesh** et **virement bancaire**.\nAprès le paiement, envoyez le reçu sur la page d’inscription ; l’équipe confirme et le cours est activé immédiatement. Vous pouvez aussi appliquer un coupon avant l’envoi.',
    'Akzeptierte Zahlungsmittel: **M-Pesa**, **e-Mola**, **M-Kesh** und **Banküberweisung**.\nNach der Zahlung den Beleg auf der Anmeldeseite senden; nach Bestätigung wird der Kurs sofort freigeschaltet. Vorher kann auch ein Rabattcoupon eingegeben werden.',
    'طرق الدفع المقبولة: **M-Pesa** و**e-Mola** و**M-Kesh** و**التحويل البنكي**.\nبعد الدفع أرسل الإيصال في صفحة التسجيل؛ يؤكد الفريق ويُفعَّل الدورة فوراً. يمكنك أيضاً استخدام كوبون خصم.',
    'Njia za malipo: **M-Pesa**, **e-Mola**, **M-Kesh** na **uhamisho wa benki**.\nBaada ya kulipa, tuma uthibitisho kwenye ukurasa wa usajili; timu inathibitisha na kozi inafunguliwa mara moja. Unaweza pia kutumia kuponi.',
    '支持的付款方式：**M-Pesa**、**e-Mola**、**M-Kesh** 和**银行转账**。\n付款后在报名页面发送凭证，团队确认后课程立即开通。提交前也可使用优惠券。',
  ),
  coupon: R(
    'Tem cupom de desconto? 🎟️ Na página de pagamento do curso, escreva o código no campo **Cupom** e clique em *Aplicar* — o desconto aparece no valor final antes de enviar o comprovativo. Os cupons podem estar limitados a um curso ou categoria e têm número de usos e validade.',
    'Have a discount coupon? 🎟️ On the course payment page, type the code in the **Coupon** field and click *Apply* — the discount shows in the final amount before you submit the receipt. Coupons may be limited to a course or category, with usage limits and expiry.',
    '¿Tienes un cupón? 🎟️ En la página de pago del curso, escribe el código en el campo **Cupón** y pulsa *Aplicar* — el descuento aparece en el total antes de enviar el comprobante. Los cupones pueden estar limitados a un curso o categoría y tienen usos y validez.',
    'Vous avez un coupon ? 🎟️ Sur la page de paiement du cours, tapez le code dans le champ **Coupon** et cliquez sur *Appliquer* — la réduction apparaît sur le montant final. Les coupons peuvent être limités à un cours ou une catégorie, avec nombre d’usages et validité.',
    'Haben Sie einen Coupon? 🎟️ Geben Sie auf der Zahlungsseite den Code im Feld **Coupon** ein und klicken Sie auf *Anwenden* — der Rabatt erscheint im Endbetrag. Coupons können auf einen Kurs/eine Kategorie beschränkt sein und haben Gültigkeit und Nutzungslimit.',
    'لديك كوبون؟ 🎟️ في صفحة الدفع، اكتب الرمز في حقل **الكوبون** واضغط *تطبيق* — يظهر الخصم في المبلغ النهائي قبل الإرسال. قد تكون الكوبونات مخصصة لدورة أو فئة، ولها حد للاستخدام وتاريخ انتهاء.',
    'Una kuponi? 🎟️ Kwenye ukurasa wa malipo, andika msimbo kwenye **Kuponi** ubofye *Tumia* — punguzo linaonekana kwenye jumla kabla ya kutuma uthibitisho. Kuponi zinaweza kuwa na vikwazo vya kozi/fundi na muda wa kuisha.',
    '有优惠券吗？🎟️ 在课程支付页的**优惠券**栏输入代码并点击*应用*——提交凭证前即可看到折后金额。优惠券可能限指定课程或类别，并有使用次数和有效期限制。',
  ),
  certificate: R(
    '🎓 Ao concluir todas as aulas e atingir a pontuação mínima nos testes, o certificado é emitido **automaticamente** com código único de verificação. Descarregue em PDF na área do estudante (Certificados). Qualquer pessoa pode validar a autenticidade em **/tools** com o número de série ou o QR code.',
    '🎓 When you complete all lessons and reach the minimum quiz score, the certificate is issued **automatically** with a unique verification code. Download the PDF in the student area (Certificates). Anyone can verify authenticity at **/tools** using the serial number or QR code.',
    '🎓 Al completar todas las lecciones y alcanzar la nota mínima en los tests, el certificado se emite **automáticamente** con código único de verificación. Descarga el PDF en el área del estudiante (Certificados). Cualquiera puede verificarlo en **/tools** con el número de serie o el QR.',
    '🎓 Après avoir terminé toutes les leçons et atteint la note minimale des quiz, le certificat est émis **automatiquement** avec un code de vérification unique. Téléchargez le PDF dans l’espace étudiant (Certificats). N’importe qui peut le vérifier sur **/tools** avec le numéro de série ou le QR code.',
    '🎓 Nach allen Lektionen und der Mindestpunktzahl in den Tests wird das Zertifikat **automatisch** mit eindeutigem Prüfcode ausgestellt. PDF im Studienbereich herunterladen (Zertifikate). Jeder kann es unter **/tools** über Seriennummer oder QR-Code prüfen.',
    '🎓 بعد إكمال كل الدروس وتحقيق الحد الأدنى في الاختبارات، تُصدر الشهادة **تلقائياً** برمز تحقق فريد. حمّل PDF من منطقة الطالب (الشهادات)، ويمكن لأي أحد التحقق منها عبر **/tools** بالرقم التسلسلي أو رمز QR.',
    '🎓 Ukimaliza somo zote na kupata alama ya chini kwenye majaribio, cheti kinatolewa **moja kwa moja** kwa msimbo wa kipekee. Pakua PDF kwenye eneo la mwanafunzi (Vyeti). Yeyote anaweza kuhakiki **/tools** kwa namba au QR.',
    '🎓 完成全部课程并达到测验最低分后，证书会**自动**发放，附唯一验证码。可在学生区（证书）下载 PDF，任何人都能在 **/tools** 用序列号或二维码验证真伪。',
  ),
  support: R(
    'Precisa de falar com a equipa? 🤝 Use a página de **Contacto** — cria um ticket directamente para a equipa — ou escreva para **suporte.carsaimz@gmail.com** (suporte) / **carsaimozambique@gmail.com** (geral). Respondemos em até 24 horas úteis.',
    'Need to reach the team? 🤝 Use the **Contact** page — it creates a ticket straight to the team — or write to **suporte.carsaimz@gmail.com** (support) / **carsaimozambique@gmail.com** (general). We reply within 24 business hours.',
    '¿Necesitas hablar con el equipo? 🤝 Usa la página de **Contacto** — crea un ticket directo al equipo — o escribe a **suporte.carsaimz@gmail.com** (soporte) / **carsaimozambique@gmail.com** (general). Respondemos en 24 horas laborables.',
    'Besoin de parler à l’équipe ? 🤝 Utilisez la page **Contact** — elle crée un ticket directement pour l’équipe — ou écrivez à **suporte.carsaimz@gmail.com** (support) / **carsaimozambique@gmail.com** (général). Réponse sous 24 h ouvrées.',
    'Möchten Sie das Team erreichen? 🤝 Nutzen Sie die **Kontakt**-Seite — sie erstellt ein Ticket direkt für das Team — oder schreiben Sie an **suporte.carsaimz@gmail.com** (Support) / **carsaimozambique@gmail.com** (allgemein). Antwort innerhalb von 24 Werkstunden.',
    'تحتاج التحدث إلى الفريق؟ 🤝 استخدم صفحة **Contacto** — تُنشئ تذكرة مباشرة للفريق — أو اكتب إلى **suporte.carsaimz@gmail.com** (الدعم) / **carsaimozambique@gmail.com** (عام). نرد خلال 24 ساعة عمل.',
    'Unahitaji kuzungumza na timu? 🤝 Tumia ukurasa wa **Mawasiliano** — unafungua tikati moja kwa moja kwa timu — auandikie **suporte.carsaimz@gmail.com** (msaada) / **carsaimozambique@gmail.com** (jumla). Tunajibu ndani ya masaa 24 ya kazi.',
    '需要联系团队吗？🤝 使用**联系**页面——直接为团队创建工单——或写信至 **suporte.carsaimz@gmail.com**（支持）/ **carsaimozambique@gmail.com**（一般）。我们会在 24 个工作小时内回复。',
  ),
  instructor: R(
    'Quer ensinar na Carsai? 🍎 Crie a sua conta e submeta a candidatura pela página **Virar Formador** com o seu currículo/áreas de especialidade. Após aprovação, publica cursos, acompanha alunos e ganha com cada inscrição paga. A criação de cursos inclui aulas em vídeo/PDF e testes — com ajuda de IA para descrições e perguntas.',
    'Want to teach on Carsai? 🍎 Create an account and apply via the **Become an Instructor** page with your CV/areas of expertise. Once approved, you publish courses, follow your students and earn on every paid enrolment. Course creation includes video/PDF lessons and quizzes — with AI help for descriptions and questions.',
    '¿Quieres enseñar en Carsai? 🍎 Crea tu cuenta y postula desde la página **Virar Formador** con tu CV/áreas. Tras la aprobación, publicas cursos, sigues a tus alumnos y ganas por cada inscripción paga. La creación incluye lecciones en vídeo/PDF y tests, con ayuda de IA.',
    'Vous voulez enseigner sur Carsai ? 🍎 Créez un compte et candidatez via la page **Devenir formateur** avec votre CV/domaines. Une fois approuvé, publiez des cours, suivez vos élèves et gagnez sur chaque inscription payante. La création de cours comprend vidéos/PDF et quiz, avec aide de l’IA.',
    'Möchten Sie bei Carsai unterrichten? 🍎 Konto erstellen und über die Seite **Formator werden** mit CV/Fachgebieten bewerben. Nach Freigabe veröffentlichen Sie Kurse, betreuen Schüler und verdienen an jeder bezahlten Anmeldung. Kurse umfassen Video/PDF-Lektionen und Quiz — mit KI-Unterstützung.',
    'تريد التدريس على Carsai؟ 🍎 أنشئ حساباً وقدّم طلبك من صفحة **كن مدرساً** مع سيرتك ومجالاتك. بعد القبول تنشر الدورات وتتابع طلاباً وتربح من كل تسجيل مدفوع. تتضمن الدروس فيديو/PDF واختبارات، مع مساعدة من الذكاء الاصطناعي.',
    'Unataka kufundisha Carsai? 🍎 Fungua akaunti na omba kupitia ukurasa **Kuwa Mwalimu** na CV yako. Ukikubaliwa, unachapisha kozi, kufuatilia wanafunzi na kupata kila usajili wa kulipa. Kozi ni pamoja na video/PDF na majaribio, kwa msaada wa AI.',
    '想在 Carsai 授课吗？🍎 创建账户并通过**成为讲师**页面提交申请（附简历/专长）。通过后即可发布课程、跟踪学员并从每次付费报名中获得收益。课程支持视频/PDF 和测验，并有 AI 辅助。',
  ),
  progress: R(
    'O seu progresso:\n{detail}\nContinue de onde parou em **/student/dashboard** — cada aula concluída vale +10 pontos!',
    'Your progress:\n{detail}\nContinue where you left off in **/student/dashboard** — every completed lesson earns +10 points!',
    'Tu progreso:\n{detail}\nContinúa donde lo dejaste en **/student/dashboard** — ¡cada lección completada da +10 puntos!',
    'Votre progression :\n{detail}\nReprenez où vous vous êtes arrêté sur **/student/dashboard** — chaque leçon terminée rapporte +10 points !',
    'Ihr Fortschritt:\n{detail}\nMachen Sie in **/student/dashboard** weiter — jede abgeschlossene Lektion bringt +10 Punkte!',
    'تقدمك:\n{detail}\nتابع من حيث توقفت في **/student/dashboard** — كل درس يكمله يمنحك +10 نقاط!',
    'Maendeleo yako:\n{detail}\nEndelea ulipofika **/student/dashboard** — kila somo unamiliza hupa alama 10!',
    '你的进度：\n{detail}\n在 **/student/dashboard** 继续学习——每完成一课可得 +10 积分！',
  ),
  progressGuest: R(
    'Para ver o seu progresso, entre na sua conta. Ainda não está inscrito? Explore o catálogo em **/courses** e comece hoje — a primeira lição pode ser o início de um certificado!',
    'Sign in to see your progress. Not enrolled yet? Browse the catalogue at **/courses** and start today — the first lesson can be the beginning of a certificate!',
    'Inicia sesión para ver tu progreso. ¿Aún no estás inscrito? Explora el catálogo en **/courses** y empieza hoy — ¡la primera lección puede ser el inicio de un certificado!',
    'Connectez-vous pour voir votre progression. Pas encore inscrit ? Parcourez le catalogue sur **/courses** et commencez aujourd’hui — la première leçon peut être le début d’un certificat !',
    'Melden Sie sich an, um Ihren Fortschritt zu sehen. Noch nicht eingeschrieben? Stöbern Sie unter **/courses** und starten Sie heute — die erste Lektion kann der Anfang eines Zertifikats sein!',
    'سجّل الدخول لعرض تقدمك. لم تُسجَّل بعد؟ تصفح الدورات في **/courses** وابدأ اليوم — أول درس قد يكون بداية شهادتك!',
    'Ingia kwenye akaunti kuona maendeleo yako. Hujaandikishwa? Tazama kozi **/courses** uanze leo — somo la kwanza linaweza kuwa mwanzo wa cheti!',
    '登录后即可查看进度。还没报名？去 **/courses** 浏览课程并今天开始——第一课可能就是证书的起点！',
  ),
  points: R(
    '⭐ A sua gamificação:\n- **{pts} pontos** — posição ~#{rank} no ranking\n- 🔥 Sequência de estudo: **{streak} dia(s)**\n- 🏅 Medalhas conquistadas: **{badges}**\n{milestone}\nVeja o ranking completo em **/student/leaderboard**.',
    '⭐ Your gamification:\n- **{pts} points** — rank ~#{rank}\n- 🔥 Study streak: **{streak} day(s)**\n- 🏅 Badges earned: **{badges}**\n{milestone}\nSee the full ranking at **/student/leaderboard**.',
    '⭐ Tu gamificación:\n- **{pts} puntos** — puesto ~#{rank}\n- 🔥 Racha de estudio: **{streak} día(s)**\n- 🏅 Medallas: **{badges}**\n{milestone}\nMira el ranking completo en **/student/leaderboard**.',
    '⭐ Votre gamification :\n- **{pts} points** — rang ~#{rank}\n- 🔥 Série d’étude : **{streak} jour(s)**\n- 🏅 Badges obtenus : **{badges}**\n{milestone}\nVoir le classement complet sur **/student/leaderboard**.',
    '⭐ Ihre Gamification:\n- **{pts} Punkte** — Rang ~#{rank}\n- 🔥 Ler serie: **{streak} Tag(e)**\n- 🏅 Abzeichen: **{badges}**\n{milestone}\nGesamtrangliste unter **/student/leaderboard**.',
    '⭐ نقاطك:\n- **{pts} نقطة** — الترتيب ~#{rank}\n- 🔥 أيام متتابعة: **{streak}**\n- 🏅 الشارات: **{badges}**\n{milestone}\nاطلع على الترتيب الكامل في **/student/leaderboard**.',
    '⭐ Alama zako:\n- **Pointi {pts}** — daraja ~#{rank}\n- 🔥 Mfululizo: **siku {streak}**\n- 🏅 Beji: **{badges}**\n{milestone}\nOna orodha kamili **/student/leaderboard**.',
    '⭐ 你的积分情况：\n- **{pts} 积分** — 排名约第 {rank} 名\n- 🔥 连续学习：**{streak} 天**\n- 🏅 已获徽章：**{badges}**\n{milestone}\n完整排名见 **/student/leaderboard**。',
  ),
  pointsGuest: R(
    '⭐ A Carsai LMS tem gamificação completa: ganha **pontos** por lições (+10), testes (+25), cursos concluídos (+100) e certificados (+50), sobe no **ranking**, conquista **medalhas** e mantém o **streak** diário. Entre na conta e veja o seu painel em /student/leaderboard!',
    '⭐ Carsai LMS has full gamification: earn **points** for lessons (+10), quizzes (+25), completed courses (+100) and certificates (+50), climb the **ranking**, earn **badges** and keep your daily **streak**. Sign in and check your panel at /student/leaderboard!',
    '⭐ Carsai LMS tiene gamificación completa: ganas **puntos** por lecciones (+10), tests (+25), cursos completados (+100) y certificados (+50), subes en el **ranking**, consigues **medallas** y mantienes la **racha** diaria. ¡Entra y mira tu panel en /student/leaderboard!',
    '⭐ Carsai LMS propose une gamification complète : gagnez des **points** (leçons +10, quiz +25, cours terminés +100, certificats +50), grimpez au **classement**, obtenez des **badges** et gardez votre **série** quotidienne. Connectez-vous et voyez votre panneau sur /student/leaderboard !',
    '⭐ Carsai LMS hat volle Gamification: **Punkte** für Lektionen (+10), Quiz (+25), abgeschlossene Kurse (+100) und Zertifikate (+50), Aufstieg im **Rang**, **Abzeichen** und tägliche **Serie**. Melden Sie sich an und sehen Sie /student/leaderboard!',
    '⭐ منصة Carsai LMS فيها نظام نقاط كامل: اكسب **نقاطاً** من الدروس (+10) والاختبارات (+25) وإتمام الدورات (+100) والشهادات (+50)، وارتقِ في **الترتيب** واحصل على **شارات** وحافظ على **التتابع** اليومي. سجّل الدخول وشاهد لوحتك في /student/leaderboard!',
    '⭐ Carsai LMS ina mchezo kamili: pata **pointi** kwa masomo (+10), majaribio (+25), kozi zilizokamilika (+100) na vyeti (+50), panda **daraja**, pata **beji** na dumisha **mfululizo** wa kila siku. Ingia uone **/student/leaderboard**!',
    '⭐ Carsai LMS 有完整的积分系统：完成课程 (+10)、测验 (+25)、结业 (+100)、证书 (+50) 都能获得**积分**，提升**排名**、赢得**徽章**并保持每日**连续学习**。登录后在 /student/leaderboard 查看面板！',
  ),
  streak: R(
    '🔥 O **streak** conta os dias seguidos a estudar: complete pelo menos uma lição ou teste por dia. Bónus automáticos nos marcos de 3, 7, 14 e 30 dias (+10/+30/+50/+100 pontos). {detail}',
    '🔥 The **streak** counts consecutive study days: complete at least one lesson or quiz per day. Automatic bonuses at 3, 7, 14 and 30 days (+10/+30/+50/+100 points). {detail}',
    '🔥 La **racha** cuenta los días seguidos estudiando: completa al menos una lección o test al día. Bonos automáticos en los hitos de 3, 7, 14 y 30 días (+10/+30/+50/+100). {detail}',
    '🔥 La **série** compte les jours consécutifs d’étude : terminez au moins une leçon ou un quiz par jour. Bonus automatiques aux paliers 3, 7, 14 et 30 jours (+10/+30/+50/+100 points). {detail}',
    '🔥 Die **Serie** zählt aufeinanderfolgende Lerntage: mindestens eine Lektion oder ein Quiz pro Tag. Automatische Boni bei 3, 7, 14 und 30 Tagen (+10/+30/+50/+100 Punkte). {detail}',
    '🔥 **التتابع** يحسب أيام الدراسة المتتالية: أكمل درساً أو اختباراً واحداً على الأقل يومياً. مكافآت تلقائية عند 3 و7 و14 و30 يوماً (+10/+30/+50/+100 نقطة). {detail}',
    '🔥 **Mfululizo** unahesibu siku mfululizo wa kusoma: kamilisha angalau somo au jaribio kwa siku. Bonasi za moja kwa moja siku za 3, 7, 14 na 30 (+10/+30/+50/+100). {detail}',
    '🔥 **连续学习**统计连续学习天数：每天至少完成一课或测验，在 3、7、14、30 天节点自动奖励（+10/+30/+50/+100 积分）。{detail}',
  ),
  login: R(
    'Problemas de acesso? 🔑\n- **Esqueceu a palavra-passe**: na página de entrada, clique em “Esqueceu a palavra-passe?” e siga o e-mail recebido (valido 1 hora)\n- **E-mail não confirmado**: procure o e-mail de verificação e confirme a conta\n- **Outro problema**: contacte **suporte.carsaimz@gmail.com** com o e-mail da conta',
    'Access problems? 🔑\n- **Forgot password**: on the sign-in page, click “Forgot your password?” and follow the e-mail (valid for 1 hour)\n- **E-mail not confirmed**: look for the verification e-mail and confirm your account\n- **Other issues**: contact **suporte.carsaimz@gmail.com** with your account e-mail',
    '¿Problemas de acceso? 🔑\n- **Olvidaste la contraseña**: en la página de entrada pulsa “¿Olvidaste tu contraseña?” y sigue el e-mail (válido 1 hora)\n- **E-mail sin confirmar**: busca el correo de verificación y confirma tu cuenta\n- **Otros problemas**: escribe a **suporte.carsaimz@gmail.com** con el e-mail de tu cuenta',
    'Problèmes d’accès ? 🔑\n- **Mot de passe oublié** : sur la page de connexion, cliquez « Mot de passe oublié ? » et suivez l’e-mail reçu (valable 1 h)\n- **E-mail non confirmé** : cherchez l’e-mail de vérification et confirmez votre compte\n- **Autres problèmes** : contactez **suporte.carsaimz@gmail.com** avec l’e-mail du compte',
    'Zugangsprobleme? 🔑\n- **Passwort vergessen**: auf der Anmeldeseite „Passwort vergessen?“ klicken und der E-Mail folgen (1 Stunde gültig)\n- **E-Mail nicht bestätigt**: Bestätigungs-E-Mail suchen und Konto bestätigen\n- **Sonstiges**: **suporte.carsaimz@gmail.com** mit der Konto-E-Mail kontaktieren',
    'مشاكل في الدخول؟ 🔑\n- **نسيت كلمة السر**: في صفحة الدخول اضغط «نسيت كلمة السر؟» واتبع البريد الوارد (صالح ساعة واحدة)\n- **البريد غير مؤكد**: ابحث عن بريد التأكيد وأكّد حسابك\n- **مشاكل أخرى**: راسل **suporte.carsaimz@gmail.com** مع بريد حسابك',
    'Tatizo la kuingia? 🔑\n- **Umesahau nywila**: kwenye ukurasa wa kuingia bofya “Umesahau nywila?” na fuata barua pepe (inatumika saa 1)\n- **Barua haijahakikiwa**: tafuta barua ya uthibitisho uthibitishe akaunti\n- **Tatizo lingine**: wasiliana **suporte.carsaimz@gmail.com** kwa barua ya akaunti',
    '登录遇到问题？🔑\n- **忘记密码**：在登录页点击“忘记密码？”并按收到的邮件操作（1 小时内有效）\n- **邮箱未确认**：查收验证邮件并确认账户\n- **其他问题**：发送账户邮箱至 **suporte.carsaimz@gmail.com**',
  ),
  studytips: R(
    'Dicas de estudo 📖\n1. **Pomodoro**: 25 min de foco + 5 de pausa (temos um na página Ferramentas!)\n2. **Flashcards**: revise o essencial activamente (também em Ferramentas)\n3. **Constância**: 20 min por dia > 3 horas uma vez por semana — e mantém o streak 🔥\n4. **Teste-se**: faça os quizzes sem olhar as aulas antes\n5. **Notas**: anote com as suas palavras após cada aula',
    'Study tips 📖\n1. **Pomodoro**: 25 min focus + 5 min break (we have one on the Tools page!)\n2. **Flashcards**: review actively (also on Tools)\n3. **Consistency**: 20 min/day beats 3 hours once a week — and keeps your streak 🔥\n4. **Test yourself**: take quizzes before re-reading lessons\n5. **Notes**: write in your own words after each lesson',
    'Consejos de estudio 📖\n1. **Pomodoro**: 25 min de foco + 5 de pausa (¡lo tenemos en Herramientas!)\n2. **Flashcards**: repasa activamente (también en Herramientas)\n3. **Constancia**: 20 min/día > 3 horas una vez por semana — y mantiene tu racha 🔥\n4. **Autoexamen**: haz los tests sin releer antes las lecciones\n5. **Notas**: escribe con tus palabras tras cada lección',
    'Conseils d’étude 📖\n1. **Pomodoro** : 25 min de concentration + 5 de pause (disponible dans Outils !)\n2. **Flashcards** : révisez activement (aussi dans Outils)\n3. **Régularité** : 20 min/jour > 3 h une fois par semaine — et cela garde votre série 🔥\n4. **Auto-évaluation** : faites les quiz avant de relire\n5. **Notes** : rédigez avec vos mots après chaque leçon',
    'Lerntipps 📖\n1. **Pomodoro**: 25 Min. Fokus + 5 Pause (gibt es auf der Werkzeuge-Seite!)\n2. **Lernkarten**: aktiv wiederholen (auch unter Werkzeuge)\n3. **Konstanz**: 20 Min./Tag > 3 Std. einmal pro Woche — und hält Ihre Serie 🔥\n4. **Selbst testen**: Quiz zuerst ohne Nachlesen versuchen\n5. **Notizen**: nach jeder Lektion in eigenen Worten festhalten',
    'نصائح للدراسة 📖\n1. **بومودورو**: 25 دقيقة تركيز + 5 راحة (متوفرة في صفحة الأدوات!)\n2. **البطاقات**: راجع بنشاط (أيضاً في الأدوات)\n3. **الاستمرارية**: 20 دقيقة يومياً أفضل من 3 ساعات مرة أسبوعياً — وتحفظ تتابعك 🔥\n4. **اختبر نفسك**: أجرِ الاختبارات قبل إعادة قراءة الدروس\n5. **الملاحظات**: دوّن بكلماتك بعد كل درس',
    'Vidzo za kusoma 📖\n1. **Pomodoro**: dakika 25 focus + 5 mapumziko (ipo kwenye Zana!)\n2. **Flashcards**: rudia kwa kupanua (Zana pia)\n3. **Ufuasi**: dakika 20/siku > masaa 3 mara moja kwa wiki — na hudumisha mfululizo 🔥\n4. **Jipime**: fanya majaribio kabla ya kusoma tena\n5. **Madoadoa**: andika kwa maneno yako baada ya kila somo',
    '学习技巧 📖\n1. **番茄钟**：25 分钟专注 + 5 分钟休息（工具页就有！）\n2. **闪卡**：主动复习（工具页也有）\n3. **坚持**：每天 20 分钟胜过每周一次 3 小时——还能保持连续学习 🔥\n4. **自测**：先做测验再回看课程\n5. **笔记**：每课后用自己的话写下来',
  ),
  donate: R(
    '💜 Gostou da plataforma? As doações ajudam a manter cursos gratuitos e a criar novos conteúdos. Veja o total angariado e como contribuir em **/donate** — cada contribuição é confirmada pela equipa.',
    '💜 Enjoying the platform? Donations help keep free courses running and create new content. See the total raised and how to contribute at **/donate** — every contribution is confirmed by the team.',
    '💜 ¿Te gusta la plataforma? Las donaciones ayudan a mantener cursos gratuitos y crear contenido nuevo. Mira el total recaudado y cómo contribuir en **/donate** — cada aporte es confirmado por el equipo.',
    '💜 Vous appréciez la plateforme ? Les dons aident à maintenir les cours gratuits et créer du contenu. Voyez le total collecté et comment contribuer sur **/donate** — chaque don est confirmé par l’équipe.',
    '💜 Freude an der Plattform? Spenden helfen, kostenlose Kurse zu erhalten und neue Inhalte zu schaffen. Gesamtbetrag und Beitragsoptionen unter **/donate** — jede Spende wird vom Team bestätigt.',
    '💜 أعجبتك المنصة؟ التبرعات تساعد على إبقاء الدورات مجانية وإنشاء محتوى جديد. اطّلع على المجموع وطرق المساهمة في **/donate** — كل تبرع يؤكده الفريق.',
    '💜 Unapenda platforma? Michango husaidia kozi za bure na maudhui mapya. Angalia jumla **/donate** — kila mchango unathibitishwa na timu.',
    '💜 喜欢这个平台？捐赠可以帮助维护免费课程并创建新内容。在 **/donate** 查看累计金额和参与方式——每笔捐赠都由团队确认。',
  ),
  partner: R(
    '🤝 Quer ser parceiro da Carsai LMS? Escolas, empresas e organizações podem candidatar-se na página **Parcerias** — contas institucionais, formação em lote e colaborações. Submeta a candidatura e a equipa responde rapidamente.',
    '🤝 Want to partner with Carsai LMS? Schools, companies and organisations can apply on the **Partners** page — institutional accounts, bulk training and collaborations. Submit your application and the team will reply shortly.',
    '🤝 ¿Quieres ser socio de Carsai LMS? Escuelas, empresas y organizaciones pueden postularse en la página **Socios** — cuentas institucionales, formación masiva y colaboraciones. Envía tu candidatura y el equipo responde pronto.',
    '🤝 Vous voulez devenir partenaire de Carsai LMS ? Écoles, entreprises et organisations peuvent candidater sur la page **Partenaires** — comptes institutionnels, formation en masse et collaborations. Envoyez votre candidature, l’équipe répondra vite.',
    '🤝 Möchten Sie Partner von Carsai LMS werden? Schulen, Unternehmen und Organisationen können sich auf der Seite **Partner** bewerben — institutionelle Konten, Sammelschulungen und Kooperationen. Bewerbung absenden, das Team antwortet schnell.',
    '🤝 تريد أن تكون شريكاً في Carsai LMS؟ يمكن للمدارس والشركات والمؤسسات التقدم من صفحة **الشراكات** — حسابات مؤسسية وتدريب جماعي وتعاونات. قدّم طلبك وسيرد الفريق سريعاً.',
    '🤝 Unataka kuwa mshirika wa Carsai LMS? Shule, kampuni na mashirika yanaweza kuomba kwenye ukurasa **Washirika** — akaunti za taasisi, mafunzo ya pamoja na ushirikiano. Tuma maombi, timu itajibu hivi karibuni.',
    '🤝 想成为 Carsai LMS 的合作伙伴？学校、企业和组织可在**合作伙伴**页面申请——机构账户、批量培训与合作。提交申请后团队会尽快回复。',
  ),
  testimonial: R(
    '💬 Quer partilhar a sua experiência? A página **Depoimentos** recolhe opiniões reais dos alunos — submeta a sua e, após aprovação, aparece publicada na plataforma.',
    '💬 Want to share your experience? The **Testimonials** page collects real student opinions — submit yours and, after approval, it appears on the platform.',
    '💬 ¿Quieres compartir tu experiencia? La página **Testimonios** recoge opiniones reales de estudiantes — envía la tuya y, tras la aprobación, se publica.',
    '💬 Vous voulez partager votre expérience ? La page **Témoignages** recueille les avis réels des étudiants — soumettez le vôtre ; après validation, il est publié.',
    '💬 Möchten Sie Ihre Erfahrung teilen? Die Seite **Testimonials** sammelt echte Schülerstimmen — senden Sie Ihre; nach Freigabe wird sie veröffentlicht.',
    '💬 تريد مشاركة تجربتك؟ صفحة **الشهادات** تجمع آراء الطلاب الحقيقية — أرسل رأيك وبعد الموافقة يُنشر.',
    '💬 Unataka kushiriki uzoefu wako? Ukurasa wa **Maoni** unakusanya maoni halisi ya wanafunzi — tuma yako, ukikubaliwa yatachapishwa.',
    '💬 想分享你的体验？**用户评价**页面收集学员的真实反馈——提交后经审核即可展示。',
  ),
  about: R(
    'A **Carsai LMS** é uma plataforma moçambicana de aprendizagem online: cursos com certificado, pagamentos locais (M-Pesa, e-Mola, M-Kesh), gamificação, assistente IA (eu! 🤖) e app Android. Mais detalhes em **/about**.',
    '**Carsai LMS** is a Mozambican online learning platform: certificate courses, local payments (M-Pesa, e-Mola, M-Kesh), gamification, an AI assistant (me! 🤖) and an Android app. More at **/about**.',
    '**Carsai LMS** es una plataforma mozambiqueña de aprendizaje online: cursos con certificado, pagos locales (M-Pesa, e-Mola, M-Kesh), gamificación, asistente IA (¡yo! 🤖) y app Android. Más en **/about**.',
    '**Carsai LMS** est une plateforme mozambicaine d’apprentissage en ligne : cours certifiés, paiements locaux (M-Pesa, e-Mola, M-Kesh), gamification, assistant IA (moi ! 🤖) et app Android. Plus sur **/about**.',
    '**Carsai LMS** ist eine mosambikanische Lernplattform: Kurse mit Zertifikat, lokale Zahlungen (M-Pesa, e-Mola, M-Kesh), Gamification, KI-Assistent (ich! 🤖) und Android-App. Mehr unter **/about**.',
    '**Carsai LMS** منصة موزمبيقية للتعلم عبر الإنترنت: دورات بشهادات ومدفوعات محلية (M-Pesa وe-Mola وM-Kesh) ونظام نقاط ومساعد ذكي (أنا! 🤖) وتطبيق أندرويد. المزيد في **/about**.',
    '**Carsai LMS** ni platforma ya Kimoçambike ya kujifunza mtandaoni: kozi zenye cheti, malipo ya ndani (M-Pesa, e-Mola, M-Kesh), alama, msaidizi wa AI (mimi! 🤖) na app ya Android. Zaidi **/about**.',
    '**Carsai LMS** 是一个莫桑比克在线学习平台：带证书的课程、本地支付（M-Pesa、e-Mola、M-Kesh）、积分系统、AI 助手（就是我！🤖）和安卓应用。详情见 **/about**。',
  ),
}

const MILESTONE_LINE: Record<Lang, (n: string) => string> = {
  pt: (n) => `🎯 Faltam **${n} pontos** para a próxima medalha!`,
  en: (n) => `🎯 Only **${n} points** to the next badge!`,
  es: (n) => `🎯 ¡Te faltan **${n} puntos** para la próxima medalla!`,
  fr: (n) => `🎯 Encore **${n} points** avant le prochain badge !`,
  de: (n) => `🎯 Nur noch **${n} Punkte** bis zum nächsten Abzeichen!`,
  ar: (n) => `🎯 يتبقى **${n} نقطة** للشارة التالية!`,
  sw: (n) => `🎯 Baki **pointi ${n}** kufika beji lijalo!`,
  zh: (n) => `🎯 距离下一枚徽章还差 **${n} 积分**！`,
}

const STREAK_LINE: Record<Lang, (n: number) => string> = {
  pt: (n) => n > 0 ? `A sua sequência actual: **${n} dia(s)** 🔥` : 'Ainda sem sequência — estude hoje para começar! 🔥',
  en: (n) => n > 0 ? `Your current streak: **${n} day(s)** 🔥` : 'No streak yet — study today to start one! 🔥',
  es: (n) => n > 0 ? `Tu racha actual: **${n} día(s)** 🔥` : 'Aún sin racha — ¡estudia hoy para empezar! 🔥',
  fr: (n) => n > 0 ? `Votre série actuelle : **${n} jour(s)** 🔥` : 'Pas encore de série — étudiez aujourd’hui pour commencer ! 🔥',
  de: (n) => n > 0 ? `Ihre aktuelle Serie: **${n} Tag(e)** 🔥` : 'Noch keine Serie — lernen Sie heute los! 🔥',
  ar: (n) => n > 0 ? `تتابعك الحالي: **${n} يوم** 🔥` : 'لا تتابع بعد — ابدأ اليوم! 🔥',
  sw: (n) => n > 0 ? `Mfululizo wako: **siku ${n}** 🔥` : 'Hakuna mfululizo — anza leo! 🔥',
  zh: (n) => n > 0 ? `当前连续学习：**${n} 天** 🔥` : '还没有连续记录——今天开始学习吧！🔥',
}

function fill(tpl: string, vars: Record<string, string>): string {
  return tpl.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? '')
}

function pick(lang: Lang, r: Replies): string {
  return r[lang] || r.en
}

/** lista de cursos formatada (com preços quando pedido) */
function catalogList(items: CatalogItem[], withPrice: boolean): string {
  return items.slice(0, 5).map((c) => {
    const p = withPrice ? ` — ${c.price}` : ''
    const extra = withPrice ? '' : ` (${c.level})`
    return `- **${c.title}**${p}${extra}`
  }).join('\n')
}

// pedido explícito de idioma: "responde em inglês", "reply in english", …
function handleLangRequest(qNormRaw: string): { lang: Lang; text: string } | null {
  const names: Record<string, Lang> = {
    portugues: 'pt', portuguese: 'pt', 'portuguesa': 'pt',
    ingles: 'en', english: 'en',
    espanhol: 'es', spanish: 'es', castellano: 'es',
    frances: 'fr', french: 'fr', francais: 'fr',
    alemao: 'de', german: 'de', deutsch: 'de',
    arabico: 'ar', arabic: 'ar', arabe: 'ar',
    suaile: 'sw', swahili: 'sw', kiswahili: 'sw',
    chines: 'zh', chinese: 'zh', mandarim: 'zh', mandarin: 'zh',
  }
  const m = qNormRaw.match(/(?:responder|responde|responda|falar|fala|fale|reply|answer|respond|repondre|reponds|antworte|jibu)\s+(?:me\s+)?(?:em|in|en|auf|kwa|用|ب)?\s*([a-zçãáéíóúêôàüü]+)/)
  if (!m) return null
  const target = names[norm(m[1])]
  if (!target) return null
  const confirm: Record<Lang, string> = {
    pt: 'Perfeito! A partir de agora respondo em **português**. Pode perguntar o que quiser. 😊',
    en: 'Perfect! From now on I reply in **English**. Ask me anything. 😊',
    es: '¡Perfecto! A partir de ahora respondo en **español**. Pregúntame lo que quieras. 😊',
    fr: 'Parfait ! À partir de maintenant je réponds en **français**. Posez-moi vos questions. 😊',
    de: 'Perfekt! Ab jetzt antworte ich auf **Deutsch**. Fragen Sie mich alles. 😊',
    ar: 'ممتاز! من الآن سأرد بال**العربية**. اسألني ما تريد. 😊',
    sw: 'Sawa! Kuanzia sasa najibu kwa **Kiswahili**. Niulize chochote. 😊',
    zh: '好的！从现在开始我用**中文**回答。有什么问题尽管问。😊',
  }
  return { lang: target, text: confirm[target] }
}

// ─── motor principal ─────────────────────────────────────────

export function localBrainReply(input: BrainInput): string {
  const { question, dbContext, ragText = '', uiLang = 'pt', pageTitle = '' } = input
  const qRaw = String(question || '').trim()
  const qNorm = norm(qRaw)
  const tokens = qNorm.split(/[^a-z0-9\u4e00-\u9fff\u0600-\u06ff]+/).filter(Boolean)
  const lang = detectLanguage(qRaw, uiLang)

  // histórico: mensagens curtas ("e o preço?", "sim") herdam a intenção anterior
  const history = input.history || []
  const lastUser = [...history].reverse().find((m) => m.role === 'user' && norm(m.content) !== qNorm)?.content || ''
  const followUp = tokens.length <= 3 && !!lastUser

  const langReq = handleLangRequest(qNorm)
  if (langReq) return langReq.text

  // matemática primeiro (evita confundir "2+2" com cursos)
  const math = tryMath(qRaw)
  if (math) {
    const mathOk: Record<Lang, string> = {
      pt: `🧮 O resultado é **${math}**.`, en: `🧮 The result is **${math}**.`,
      es: `🧮 El resultado es **${math}**.`, fr: `🧮 Le résultat est **${math}**.`,
      de: `🧮 Das Ergebnis ist **${math}**.`, ar: `🧮 النتيجة هي **${math}**.`,
      sw: `🧮 Jibu ni **${math}**.`, zh: `🧮 结果是 **${math}**。`,
    }
    return pick(lang, mathOk)
  }

  let match = matchIntent(qNorm, tokens)
  if (match.id === 'unknown' && followUp) {
    const prev = matchIntent(norm(lastUser), norm(lastUser).split(/[^a-z0-9]+/).filter(Boolean))
    if (prev.id !== 'unknown') match = prev
  }

  const user = parseUser(dbContext)
  const catalog = parseCatalog(dbContext)
  const guest = isGuest(dbContext)

  // RAG: trechos das aulas respondem directamente
  if (ragText && (match.id === 'unknown' || match.score < 2)) {
    const intro: Record<Lang, string> = {
      pt: 'Encontrei isto no conteúdo dos cursos da plataforma:',
      en: 'I found this in the platform’s course content:',
      es: 'Encontré esto en el contenido de los cursos:',
      fr: 'J’ai trouvé ceci dans le contenu des cours :',
      de: 'Ich habe dies in den Kursinhalten gefunden:',
      ar: 'وجدت هذا في محتوى الدورات:',
      sw: 'Nimepata hii kwenye maudhui ya kozi:',
      zh: '我在课程内容中找到了这些：',
    }
    const outro: Record<Lang, string> = {
      pt: '\n\nAbra a aula correspondente para o contexto completo. Posso ajudar com mais alguma dúvida?',
      en: '\n\nOpen the corresponding lesson for the full context. Anything else I can help with?',
      es: '\n\nAbre la lección correspondiente para el contexto completo. ¿Algo más en lo que pueda ayudar?',
      fr: '\n\nOuvrez la leçon correspondante pour le contexte complet. Puis-je aider autrement ?',
      de: '\n\nÖffnen Sie die passende Lektion für den vollen Kontext. Kann ich sonst noch helfen?',
      ar: '\n\nافتح الدرس المقابل للسياق الكامل. هل يمكنني المساعدة بشيء آخر؟',
      sw: '\n\nFungua somo husika kwa muktadha kamili. Naweza kusaidia kitu kingine?',
      zh: '\n\n请打开对应课程查看完整内容。还有什么可以帮您？',
    }
    return pick(lang, intro) + `\n\n${ragText}` + pick(lang, outro)
  }

  switch (match.id) {
    case 'courses': {
      if (!catalog.items.length) return pick(lang, REPLIES.coursesEmpty)
      return fill(pick(lang, REPLIES.courses), {
        list: catalogList(catalog.items, false),
        total: String(catalog.total),
      })
    }
    case 'price': {
      if (!catalog.items.length) return pick(lang, REPLIES.coursesEmpty)
      return fill(pick(lang, REPLIES.price), { list: catalogList(catalog.items, true), total: String(catalog.total) })
    }
    case 'progress':
      if (guest || !user?.enrollments) return pick(lang, REPLIES.progressGuest)
      return fill(pick(lang, REPLIES.progress), { detail: `- ${user.enrollments}` })
    case 'points':
      if (guest || !user) return pick(lang, REPLIES.pointsGuest)
      return fill(pick(lang, REPLIES.points), {
        pts: String(user.points), rank: String(user.rank), streak: String(user.streak), badges: String(user.badges),
        milestone: user.milestone ? (MILESTONE_LINE[lang] || MILESTONE_LINE.pt)(user.milestone) : '',
      })
    case 'streak':
      if (guest || !user) return pick(lang, REPLIES.pointsGuest)
      return fill(pick(lang, REPLIES.streak), { detail: STREAK_LINE[lang](user.streak) })
    default: {
      const reply = REPLIES[match.id as keyof typeof REPLIES]
      if (reply && match.score >= 1.5) return pick(lang, reply)
      break
    }
  }

  // ── resposta desconhecida: honesta, útil e localizada ──
  const pageBit = pageTitle ? ` (— ${pageTitle})` : ''
  const unknownReplies: Record<Lang, string> = {
    pt: `Hmm, essa não tenho a certeza${pageBit}. 🤔 O que posso fazer com confiança: **cursos**, **preços**, **inscrições**, **pagamentos**, **cupons**, **certificados**, **pontos/ranking**, **conta/senha** e **suporte**.\n${catalog.items.length ? `Temos **${catalog.total} cursos** publicados — pergunte “que cursos existem?” para ver.` : 'Em breve teremos novos cursos publicados.'}`,
    en: `Hmm, I am not sure about that one${pageBit}. 🤔 What I can do confidently: **courses**, **prices**, **enrolment**, **payments**, **coupons**, **certificates**, **points/ranking**, **account/password** and **support**.\n${catalog.items.length ? `We have **${catalog.total} courses** published — ask “what courses are there?” to see them.` : 'New courses are coming soon.'}`,
    es: `Mmm, de eso no estoy seguro${pageBit}. 🤔 Con confianza puedo ayudarte con: **cursos**, **precios**, **inscripciones**, **pagos**, **cupones**, **certificados**, **puntos/ranking**, **cuenta/contraseña** y **soporte**.\n${catalog.items.length ? `Tenemos **${catalog.total} cursos** publicados — pregunta “¿qué cursos hay?” para verlos.` : 'Pronto habrá nuevos cursos.'}`,
    fr: `Hmm, je ne suis pas sûr pour ça${pageBit}. 🤔 En toute confiance : **cours**, **prix**, **inscription**, **paiements**, **coupons**, **certificats**, **points/classement**, **compte/mot de passe** et **support**.\n${catalog.items.length ? `Nous avons **${catalog.total} cours** publiés — demandez « quels cours ? » pour les voir.` : 'De nouveaux cours arrivent bientôt.'}`,
    de: `Hmm, da bin ich mir nicht sicher${pageBit}. 🤔 Sicher kann ich helfen bei: **Kurse**, **Preise**, **Anmeldung**, **Zahlungen**, **Coupons**, **Zertifikate**, **Punkte/Rang**, **Konto/Passwort** und **Support**.\n${catalog.items.length ? `Wir haben **${catalog.total} Kurse** veröffentlicht — fragen Sie „welche Kurse?“` : 'Neue Kurse kommen bald.'}`,
    ar: `همم، لست متأكداً من ذلك${pageBit}. 🤔 أجيد المساعدة في: **الدورات**، **الأسعار**، **التسجيل**، **المدفوعات**، **الكوبونات**، **الشهادات**، **النقاط/الترتيب**، **الحساب/كلمة السر** و**الدعم**.\n${catalog.items.length ? `لدينا **${catalog.total} دورة** منشورة — اسأل «ما الدورات المتاحة؟».` : 'قريباً دورات جديدة.'}`,
    sw: `Hmm, sihakikishi hilo${pageBit}. 🤔 Ninayoweza vizuri: **kozi**, **bei**, **usajili**, **malipo**, **kuponi**, **cheti**, **alama/daraja**, **akaunti/nywila** na **msaada**.\n${catalog.items.length ? `Tuna **kozi ${catalog.total}** zilizochapishwa — uliza “kozi zipi?”.` : 'Kozi mpya zinakuja hivi karibuni.'}`,
    zh: `这个问题我不太确定${pageBit}。🤔 我擅长的领域：**课程**、**价格**、**报名**、**付款**、**优惠券**、**证书**、**积分/排名**、**账户/密码**和**支持**。\n${catalog.items.length ? `目前有 **${catalog.total} 门课程**——可以问我“有哪些课程？”。` : '新课程即将上线。'}`,
  }
  return unknownReplies[lang] || unknownReplies.en
}
