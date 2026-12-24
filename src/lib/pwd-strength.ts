// Carsai Academy — v2.153 (BV): estimativa de força da palavra-passe, sem dependências.
// Inspirado no zxcvbn do Dropbox (MIT, github.com/dropbox/zxcvbn) — «low-budget
// password strength estimation» — com a MESMA ideia (penalizar padrões que os
// atacantes tentam primeiro: palavras comuns, sequências, repetições, datas)
// mas reduzido a ~120 linhas para não embutir os 3 MB de dicionários do
// original. Devolve um score 0–4 (como o zxcvbn) para o medidor do registo.
export interface PwdVerdict {
  score: 0 | 1 | 2 | 3 | 4
  /** pistas de melhoria, em chaves estáveis (a UI traduz) */
  hints: string[]
}

// amostra das senhas mais usadas em fugas de dados (top real de rockyou/SecLists)
const COMMON = new Set([
  '123456', 'password', '123456789', '12345678', '12345', 'qwerty', '1234567890', '1234567',
  '111111', '123123', 'abc123', 'password1', '1234', 'qwerty123', '000000', 'iloveyou',
  '1q2w3e4r', 'qwertyuiop', 'monkey', 'dragon', '654321', '123321', '666666', '123qwe',
  'admin', 'letmein', 'welcome', 'login', 'princess', 'sunshine', 'master', 'football',
  'baseball', 'superman', 'batman', 'trustno1', 'asdfgh', 'zxcvbnm', 'qazwsx', 'mynoob',
  'senha', 'senha123', 'mozambique', 'maputo', 'carsai', 'c arsai', '12345678910', 'a1b2c3d4',
])

const SEQ = 'abcdefghijklmnopqrstuvwxyz'
const ROWS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm', '0123456789']

function hasSequence(s: string): boolean {
  const t = s.toLowerCase()
  for (const src of [SEQ, ...ROWS]) {
    for (let i = 0; i + 3 <= t.length; i++) {
      const win = t.slice(i, i + 3)
      const idx = src.indexOf(win)
      if (idx >= 0) return true // asc
      const rev = src.split('').reverse().join('').indexOf(win)
      if (rev >= 0) return true // desc
    }
  }
  return false
}

function hasRepeat(s: string): boolean {
  return /(.)\1{2,}/.test(s) || /(.{3,})\1{1,}/.test(s) // aaa ou abcabcabc
}

function looksLikeDate(s: string): boolean {
  return /^(19|20)\d{2}$/.test(s) || /(19|20)\d{2}/.test(s.replace(/\D/g, '').slice(0, 4)) && s.replace(/\D/g, '').length <= 8
}

export function pwdStrength(pw: string): PwdVerdict {
  const hints: string[] = []
  if (!pw) return { score: 0, hints: [] }

  const lower = pw.toLowerCase()
  let score = 0
  // comprimento (o factor nº 1 — NIST SP 800-63B)
  if (pw.length >= 8) score++
  if (pw.length >= 12) score++
  // variedade de classes
  const classes = [/[a-z]/, /[A-Z]/, /[0-9]/, /[^A-Za-z0-9]/].filter((r) => r.test(pw)).length
  if (classes >= 3) score++
  // penalizações (padrões que os atacantes tentam primeiro)
  const common = COMMON.has(lower) || /^(carsai|admin|escola|aluno|estudante)[0-9]*$/.test(lower)
  const seq = hasSequence(pw)
  const rep = hasRepeat(pw)
  const dateish = looksLikeDate(pw)
  if (common) score -= 3
  if (seq) score -= 1
  if (rep) score -= 1
  if (dateish && classes < 3) score -= 1

  const final = Math.max(0, Math.min(4, score)) as PwdVerdict['score']

  // pistas só quando úteis
  if (pw.length < 12) hints.push(pw.length < 8 ? 'length8' : 'length12')
  if (classes < 3) {
    if (!/[A-Z]/.test(pw) || !/[a-z]/.test(pw)) hints.push('case')
    if (!/[0-9]/.test(pw)) hints.push('digit')
    if (!/[^A-Za-z0-9]/.test(pw)) hints.push('symbol')
  }
  if (common) hints.unshift('common')
  else if (seq) hints.unshift('sequence')
  else if (rep) hints.unshift('repeat')

  return { score: final, hints: [...new Set(hints)].slice(0, 2) }
}
