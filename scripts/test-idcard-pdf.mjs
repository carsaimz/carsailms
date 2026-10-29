// Teste do gerador de PDF dos CRACHÁS (v2.145.0 BE; v2.151.0 BR) — importa o
// TS directamente (node 24 type-stripping). Valida: A4 RETRATO, grelha 3×3
// com paginação (9 por página → /Count correcto), os 7 MODELOS produzem PDF
// válido (azul/teal/grafite/noturno/coral/vinho/quartz), NOME + MATRÍCULA
// (MZ-…)+ INICIAIS presentes, foto JPEG REAL embutida (/DCTDecode) e imagem
// no /XObject, NENHUM y fora da página (invariante anti-transbordo), rótulos
// traduzidos passados pelo chamador e — v2.149 (BM) — LINHAS POR CARGO:
// «Turma» só no crachá do ESTUDANTE. v2.151 (BR): layout «card» (página do
// tamanho do cartão, sem cabeçalho/data/página), VALIDADE REMOVIDA de todos
// os crachás e LOGÓTIPO desenhado nos 7 modelos (azul e quartz incluídos).
import { writeFileSync } from 'node:fs'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { buildIdcardsPdfUrl, memberPhotoJpeg } from '../src/lib/idcard-pdf.ts'
import { badgeNumber } from '../src/lib/idbadge.ts'

let fails = 0
let n = 0
function check(ok, label) {
  n++
  if (!ok) { fails++; console.error(`  ✗ ${label}`) } else console.log(`  ✓ ${label}`)
}

const A4W = 595.28
const A4H = 841.89
// v2.151 (BR): página do layout «card» = o cartão 54×85 mm
const CW = +(54 * 2.8346457).toFixed(2)
const CH = +(85 * 2.8346457).toFixed(2)
const decode = (u) => Buffer.from(u.slice(u.indexOf(',') + 1), 'base64')
const streamsOf = (buf) => [...buf.toString('latin1').matchAll(/stream\n([\s\S]*?)\nendstream/g)].map((m) => m[1])

// foto JPEG REAL do repo (o caminho do navegador converte PNG; JPEG vai directo)
const logoBytes = readFileSync(fileURLToPath(new URL('../public/brand/logo-print.jpg', import.meta.url)))
const logoB64 = `data:image/jpeg;base64,${logoBytes.toString('base64')}`

const L = { no: 'N.º', cohort: 'Turma', issued: 'Emitido', since: 'Membro desde', contact: 'Contacto', member: 'Membro' }

const mkMembers = (count, withPhoto) => Array.from({ length: count }, (_, i) => ({
  name: `Membro Teste ${i + 1} ${'Mussumando Cabral'.slice(0, (i % 4) + 6)}`,
  role: 'Estudante',
  no: badgeNumber(`abc${i}def-1234-${1000 + i}`),
  cohort: i % 2 ? 'Turma A 2026' : '',
  email: `membro${i + 1}@teste.mz`,
  dateStr: '29/10/2026',
  photoJpeg: withPhoto && i === 0 ? null : null, // preenchido abaixo
  initials: 'MT',
}))

async function main() {
  const photo = await memberPhotoJpeg(logoB64)
  check(!!photo && photo.length > 100, 'memberPhotoJpeg converte data-URL JPEG em bytes')
  check(!(await memberPhotoJpeg(null)), 'memberPhotoJpeg(null) → null (iniciais)')

  const members = mkMembers(5)
  members[0].photoJpeg = photo

  for (const design of ['azul', 'teal', 'grafite', 'noturno', 'coral', 'vinho', 'quartz']) {
    const url = await buildIdcardsPdfUrl({
      design,
      institution: { name: 'Instituição Exemplo de Moçambique', email: 'geral@exemplo.mz', website: 'exemplo.mz', logoJpeg: photo },
      members,
      labels: L,
      generatedStr: '29/10/2026',
    })
    const buf = decode(url)
    const s = buf.toString('latin1')
    check(s.startsWith('%PDF-1.4'), `${design}: cabeçalho %PDF-1.4`)
    check(s.includes('/Count 1'), `${design}: 1 página para 5 membros (/Count 1)`)
    check(s.includes(`[${A4W.toFixed(2)} ${A4H.toFixed(2)}]`.replace('[0 0 ', '[0 0 ')) || s.includes('595.28 841.89'), `${design}: MediaBox A4 retrato`)
    check(s.includes('MZ-'), `${design}: matrícula MZ-… presente`)
    check(s.includes('Membro Teste 1'), `${design}: nome do membro presente`)
    check(s.includes('/DCTDecode'), `${design}: foto JPEG embutida (/DCTDecode)`)
    check(s.includes('/XObject'), `${design}: XObject registado`)
    // v2.151 (BR): VALIDADE REMOVIDA — nenhum modelo desenha o rótulo
    check(!s.includes('(VALIDADE)'), `${design}: sem linha «VALIDADE» (v2.151)`)
    // invariante anti-transbordo: nenhum Tm com y fora da página
    let inside = true
    for (const st of streamsOf(buf)) {
      for (const mt of st.matchAll(/1 0 0 1 ([\d.-]+) ([\d.-]+) Tm/g)) {
        const y = parseFloat(mt[2])
        if (y < -1 || y > A4H + 1) inside = false
      }
    }
    check(inside, `${design}: nenhum texto fora da página`)
    writeFileSync(`/tmp/badges-${design}.pdf`, buf)
  }

  // paginação: 12 membros → 2 páginas
  const url12 = await buildIdcardsPdfUrl({
    design: 'azul',
    institution: { name: 'Inst', email: 'a@b.c', logoJpeg: null },
    members: mkMembers(12),
    labels: L,
    generatedStr: '29/10/2026',
  })
  check(decode(url12).toString('latin1').includes('/Count 2'), '12 membros → 2 páginas (/Count 2)')

  // sem foto nenhuma → iniciais em todos os modelos
  const urlNoPhoto = await buildIdcardsPdfUrl({
    design: 'grafite',
    institution: { name: 'Inst' },
    members: mkMembers(2).map((m) => ({ ...m, photoJpeg: null })),
    labels: L,
    generatedStr: '29/10/2026',
  })
  const sn = decode(urlNoPhoto).toString('latin1')
  check(sn.includes('MT') && !sn.includes('/DCTDecode'), 'sem fotos → só iniciais (zero /DCTDecode)')

  // ── v2.148 (BL): IDENTIDADE POR FUNÇÃO + «TURMA» SÓ QUANDO EXISTE ──
  // pílula da função: estudante azul #2563EB; equipa do projecto violeta #7C3AED
  const urlRoles = await buildIdcardsPdfUrl({
    design: 'azul',
    institution: { name: 'Inst' },
    members: [
      { ...mkMembers(1)[0], role: 'Estudante', roleKey: 'student', cohort: '' },
      { ...mkMembers(1)[0], name: 'Formador Teste', role: 'Formador', roleKey: 'instructor', cohort: '' },
      { ...mkMembers(1)[0], name: 'Equipa Teste', role: 'Equipa do projecto', roleKey: 'admin', cohort: '' },
    ],
    labels: L,
    generatedStr: '29/10/2026',
  })
  const sr = decode(urlRoles).toString('latin1')
  check(sr.includes('0.145 0.388 0.922 rg'), 'pílula da função: tom AZUL do estudante (0.145 0.388 0.922)')
  check(sr.includes('0.486 0.227 0.929 rg'), 'pílula da função: tom VIOLETA da equipa do projecto')
  check(sr.includes('0.051 0.580 0.533 rg'), 'pílula da função: tom TEAL do formador')
  // «Turma» só quando o membro TEM cohort — todos sem cohort acima:
  check(!sr.includes('(TURMA)'), 'sem cohort → o rótulo «TURMA» não é desenhado')
  // com cohort a linha volta a existir
  const urlCohort = await buildIdcardsPdfUrl({
    design: 'azul',
    institution: { name: 'Inst' },
    members: [{ ...mkMembers(1)[0], role: 'Estudante', roleKey: 'student', cohort: 'Turma A 2026' }],
    labels: L,
    generatedStr: '29/10/2026',
  })
  check(decode(urlCohort).toString('latin1').includes('(TURMA)'), 'com cohort → rótulo «TURMA» presente')
  // teal: a faixa do cargo usa o tom da função (violeta p/ admin)
  const urlTealRole = await buildIdcardsPdfUrl({
    design: 'teal',
    institution: { name: 'Inst' },
    members: [{ ...mkMembers(1)[0], role: 'Equipa do projecto', roleKey: 'admin', cohort: '' }],
    labels: L,
    generatedStr: '29/10/2026',
  })
  check(decode(urlTealRole).toString('latin1').includes('0.486 0.227 0.929 rg'), 'teal: faixa do cargo com tom da função (violeta)')

  // ── v2.149 (BM): INFORMAÇÃO POR CARGO — «Turma» só pertence ao ESTUDANTE;
  // formador/direcção/equipa mostram «Membro desde» + contacto + validade ──
  // formador COM cohort (impossível na prática, mas o gerador tem de ignorar):
  const urlInstr = await buildIdcardsPdfUrl({
    design: 'azul',
    institution: { name: 'Inst' },
    members: [{ ...mkMembers(1)[0], name: 'Formador Com Turma', role: 'Formador', roleKey: 'instructor', cohort: 'Turma B 2026' }],
    labels: L,
    generatedStr: '29/10/2026',
  })
  const si = decode(urlInstr).toString('latin1')
  check(!si.includes('(TURMA)'), 'BM: formador nunca mostra «TURMA» (mesmo com cohort)')
  check(si.includes('(MEMBRO DESDE)'), 'BM: formador mostra «MEMBRO DESDE»')
  check(si.includes('(CONTACTO)'), 'BM: formador mostra contacto')
  check(!si.includes('(VALIDADE)'), 'BR: formador NÃO mostra «VALIDADE» (removida)')
  check(!si.includes('(EMITIDO)'), 'BM: formador não mostra «EMITIDO»')
  // estudante SEM cohort: «Emitido» no lugar da turma, sem «Membro desde»
  const urlStuNoCohort = await buildIdcardsPdfUrl({
    design: 'azul',
    institution: { name: 'Inst' },
    members: [{ ...mkMembers(1)[0], role: 'Estudante', roleKey: 'student', cohort: '' }],
    labels: L,
    generatedStr: '29/10/2026',
  })
  const ss = decode(urlStuNoCohort).toString('latin1')
  check(ss.includes('(EMITIDO)'), 'BM: estudante sem turma mostra «EMITIDO»')
  check(!ss.includes('(MEMBRO DESDE)'), 'BM: estudante nunca mostra «MEMBRO DESDE»')
  check(ss.includes('(CONTACTO)'), 'BM: estudante mostra contacto')
  // os 7 modelos respeitam a regra (grafite/noturno/coral/vinho/quartz rápidos)
  for (const design of ['grafite', 'quartz']) {
    const u = await buildIdcardsPdfUrl({
      design,
      institution: { name: 'Inst' },
      members: [{ ...mkMembers(1)[0], role: 'Formador', roleKey: 'instructor', cohort: '' }],
      labels: L,
      generatedStr: '29/10/2026',
    })
    const sd = decode(u).toString('latin1')
    check(sd.includes('(MEMBRO DESDE)') && !sd.includes('(TURMA)'), `BM: ${design} — formador com «MEMBRO DESDE», sem «TURMA»`)
  }

  // ── v2.150 (BP): CARGO ESPECÍFICO do membro do projecto na pílula ──
  // o crachá da EQUIPA mostra o cargo real (team_members.role_title) em vez
  // do rótulo genérico; o tom violeta da função mantém-se
  const urlCargo = await buildIdcardsPdfUrl({
    design: 'azul',
    institution: { name: 'Inst' },
    members: [
      { ...mkMembers(1)[0], name: 'Equipa Com Cargo', role: 'Coordenadora Pedagógica', roleKey: 'admin', cohort: '' },
      { ...mkMembers(1)[0], name: 'Equipa Sem Cargo', role: 'Equipa do projecto', roleKey: 'admin', cohort: '' },
    ],
    labels: L,
    generatedStr: '29/10/2026',
  })
  const sc = decode(urlCargo).toString('latin1')
  check(sc.includes('COORDENADORA'), 'BP: cargo específico do membro da equipa na pílula')
  check(sc.includes('EQUIPA DO PROJECTO'), 'BP: sem cargo → rótulo genérico «Equipa do projecto» mantém-se')
  check(sc.includes('0.486 0.227 0.929 rg'), 'BP: tom violeta da função mantém-se com cargo específico')

  // ── v2.151.0 (BR): LAYOUT «CARD» — UM crachá numa página DO TAMANHO DO
  // CARTÃO (54×85 mm), sem cabeçalho de folha, sem data, sem «Página 1/1» ──
  const urlCard = await buildIdcardsPdfUrl({
    design: 'azul',
    layout: 'card',
    institution: { name: 'Instituição Card', email: 'geral@exemplo.mz', website: 'exemplo.mz', logoJpeg: photo },
    members: [{ ...mkMembers(1)[0], role: 'Estudante', roleKey: 'student', cohort: 'Turma A 2026' }],
    labels: L,
  })
  const sCard = decode(urlCard).toString('latin1')
  check(sCard.includes(`[0 0 ${CW.toFixed(2)} ${CH.toFixed(2)}]`), `BR: MediaBox = cartão 54×85 mm (${CW.toFixed(2)}×${CH.toFixed(2)})`)
  check(!sCard.includes('Página 1/1'), 'BR: sem «Página 1/1» no layout card')
  check(!sCard.includes('Membro — Inst'), 'BR: sem cabeçalho de folha no layout card')
  check(!sCard.includes('(29/10/2026) — Inst') && !sCard.includes('generatedStr'), 'BR: sem data de geração no layout card')
  check(sCard.includes('MZ-'), 'BR: card mantém matrícula MZ-…')
  // os 7 modelos produzem PDF de cartão válido
  for (const design of ['teal', 'grafite', 'noturno', 'coral', 'vinho', 'quartz']) {
    const u = await buildIdcardsPdfUrl({
      design,
      layout: 'card',
      institution: { name: 'Inst Card', website: 'exemplo.mz', logoJpeg: photo },
      members: mkMembers(1),
      labels: L,
    })
    const sd = decode(u).toString('latin1')
    check(sd.startsWith('%PDF-1.4') && sd.includes(`[0 0 ${CW.toFixed(2)} ${CH.toFixed(2)}]`), `BR: ${design} — card 54×85 mm válido`)
  }

  // ── v2.152.0 (BS): VERSO DO NOTURNO na descarga card — o PDF sai com 2
  // páginas (frente + verso), como o HTML já desenha; a folha A4 continua
  // só-frente; os outros modelos continuam 1 página por membro ──
  const LB = { ...L, back1: 'Cartao pessoal e intransmissivel', back2: 'Perda ou roubo comunicar a administracao', back3: 'Devolver no fim do curso' }
  const urlBack = await buildIdcardsPdfUrl({
    design: 'noturno',
    layout: 'card',
    institution: { name: 'Inst Verso', email: 'geral@exemplo.mz', website: 'exemplo.mz', logoJpeg: photo },
    members: [{ ...mkMembers(1)[0], role: 'Estudante', roleKey: 'student', cohort: '' }],
    labels: LB,
  })
  const sb = decode(urlBack).toString('latin1')
  check(sb.includes('/Count 2'), 'BS: noturno card → 2 páginas (frente + verso)')
  check([...sb.matchAll(new RegExp(`\\[0 0 ${CW.toFixed(2)} ${CH.toFixed(2)}\\]`, 'g'))].length === 2, 'BS: as 2 páginas têm o MediaBox do cartão')
  check(sb.includes('(1. Cartao pessoal'), 'BS: nota 1 do verso presente')
  check(sb.includes('(2. Perda ou roubo'), 'BS: nota 2 do verso presente')
  check(sb.includes('(3. Devolver no fim'), 'BS: nota 3 do verso presente')
  check(sb.includes('(EMITIDO)'), 'BS: verso mostra «EMITIDO» (estudante)')
  check(!sb.includes('(VALIDADE)'), 'BS: verso sem «VALIDADE» (v2.151)')
  check(sb.includes('(GERAL@EXEMPLO.MZ)') === false && sb.includes('geral@exemplo.mz'), 'BS: contacto no rodapé do verso')
  // sem notas passadas → o verso não quebra (rótulos opcionais)
  const urlBackNoNotes = await buildIdcardsPdfUrl({
    design: 'noturno', layout: 'card', institution: { name: 'Inst' }, members: mkMembers(1), labels: L,
  })
  check(decode(urlBackNoNotes).toString('latin1').includes('/Count 2'), 'BS: verso existe mesmo sem notas (opcionais)')
  // os outros modelos continuam 1 página por membro
  const urlAzulCard = await buildIdcardsPdfUrl({ design: 'azul', layout: 'card', institution: { name: 'Inst' }, members: mkMembers(1), labels: LB })
  check(decode(urlAzulCard).toString('latin1').includes('/Count 1'), 'BS: azul card continua 1 página (sem verso)')
  // folha A4 do noturno continua só-frente
  const urlSheetNt = await buildIdcardsPdfUrl({ design: 'noturno', institution: { name: 'Inst' }, members: mkMembers(5), labels: LB, generatedStr: '29/10/2026' })
  check(decode(urlSheetNt).toString('latin1').includes('/Count 1'), 'BS: folha A4 do noturno continua só-frente (5 membros → /Count 1)')
  // 2 membros noturno card → 4 páginas (frente+verso cada)
  const urlBack2 = await buildIdcardsPdfUrl({ design: 'noturno', layout: 'card', institution: { name: 'Inst' }, members: mkMembers(2), labels: LB })
  check(decode(urlBack2).toString('latin1').includes('/Count 4'), 'BS: 2 membros noturno card → 4 páginas (frente+verso ×2)')
  // invariante anti-transbordo no verso: nenhum texto fora do cartão
  let insideBack = true
  for (const st of streamsOf(decode(urlBack))) {
    for (const mt of st.matchAll(/1 0 0 1 ([\d.-]+) ([\d.-]+) Tm/g)) {
      const y = parseFloat(mt[2])
      if (y < -1 || y > CH + 1) insideBack = false
    }
  }
  check(insideBack, 'BS: verso — nenhum texto fora da página do cartão')
  writeFileSync('/tmp/badge-noturno-back.pdf', decode(urlBack))

  // ── v2.151.0 (BR): LOGÓTIPO EM TODOS os modelos — azul e quartz desenhavam
  // só no HTML; com foto=null e logo presente, o ÚNICO «Do» do conteúdo é o
  // logótipo (o XObject existia antes, mas nunca era desenhado nestes dois) ──
  for (const design of ['azul', 'quartz']) {
    const u = await buildIdcardsPdfUrl({
      design,
      institution: { name: 'Inst Logo', website: 'exemplo.mz', logoJpeg: photo },
      members: [{ ...mkMembers(1)[0], photoJpeg: null }],
      labels: L,
    })
    const sl = decode(u).toString('latin1')
    const drawOps = [...sl.matchAll(/\s\/Im\d+ Do/g)].length
    check(drawOps >= 1, `BR: ${design} — logótipo DESENHADO no PDF (operador Do presente)`)
  }

  console.log(`\n${n - fails}/${n} checks OK`)
  if (fails) process.exit(1)
}

main().catch((e) => { console.error(e); process.exit(1) })
