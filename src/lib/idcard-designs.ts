// Carsai Academy — v2.143.0 (AX): MODELOS de CRACHÁ (cartão de identificação de
// membros) num módulo PRÓPRIO, sem NENHUMA dependência — igual ao padrão do
// cert-designs.ts.
// PT: o admin escolhe NA PLATAFORMA (site_settings.idcard_design) qual o
//     modelo que TODOS os crachás usam; a área da instituição imprime os
//     cartões dos membros (diálogo imprimível, 60×85 mm — padrão crachá).
//       azul     — ondas azuis, foto circular ao centro, informação em grelha
//       teal     — cabeçalho teal com logótipo, nome em faixa diagonal
//       grafite  — cabeçalho grafite com foto, ondas laranja na base
//       noturno  — preto com acentos laranja e fitas de onda (verso incluído)
//       coral    — coral/azul-petróleo com composição editorial
// v2.146.0 (BG): dois modelos novos da «coleção clássica»:
//       vinho    — clássico institucional: faixa vinho com logótipo + filete
//                  dourado, foto circular ao centro com anel dourado
//       quartz   — moderno minimalista: barra lateral escura, foto no canto,
//                  tipografia à esquerda com acentos laranja
// EN: member ID-card (badge) templates in a tiny dependency-free module; the
//     admin picks one platform-wide in site_settings.idcard_design.
export type IdcardDesign = 'azul' | 'teal' | 'grafite' | 'noturno' | 'coral' | 'vinho' | 'quartz'

export const IDCARD_DESIGNS: readonly IdcardDesign[] = ['azul', 'teal', 'grafite', 'noturno', 'coral', 'vinho', 'quartz'] as const

export const DEFAULT_IDCARD_DESIGN: IdcardDesign = 'azul'

/** Valida o valor guardado (site_settings) — inválido/omisso = «azul». */
export function idcardDesignOf(v: string | null | undefined): IdcardDesign {
  return (IDCARD_DESIGNS as readonly string[]).includes(String(v || '')) ? (v as IdcardDesign) : DEFAULT_IDCARD_DESIGN
}

// ── v2.148.0 (BL): IDENTIDADE POR FUNÇÃO ─────────────────────────────────
// PT: o crachá DIFERE conforme a função do membro — estudante (azul),
//     formador (teal), proprietário de instituição (âmbar) e equipa do
//     projecto (violeta). Os tons vivem AQUI (módulo sem dependências) para
//     os componentes HTML (id-cards.tsx) e o gerador PDF (idcard-pdf.ts)
//     partilharem EXACTAMENTE as mesmas cores — a prévia é o que se imprime.
// EN: role identity — the badge differs by member role; the tones live here
//     so HTML components and the PDF generator share the exact colours.
export type BadgeRoleKey = 'student' | 'instructor' | 'owner' | 'admin'

/** Chave de função a partir do valor bruto (member_role / profiles.role). */
export function badgeRoleKey(role: string | null | undefined): BadgeRoleKey {
  const r = String(role || '')
  if (r === 'admin' || r === 'owner') return r
  if (r === 'instructor' || r === 'manager') return 'instructor'
  return 'student'
}

export const BADGE_ROLE_TONES: Record<BadgeRoleKey, { onLight: string; onDark: string }> = {
  student: { onLight: '#2563EB', onDark: '#93C5FD' },      // azul
  instructor: { onLight: '#0D9488', onDark: '#5EEAD4' },   // teal
  owner: { onLight: '#B45309', onDark: '#FCD34D' },        // âmbar (direcção)
  admin: { onLight: '#7C3AED', onDark: '#C4B5FD' },        // violeta (equipa do projecto)
}

/** Tom da função — `dark` = texto sobre fundo escuro (noturno, cabeçalhos). */
export function badgeRoleTone(role: string | null | undefined, dark = false): string {
  return BADGE_ROLE_TONES[badgeRoleKey(role)][dark ? 'onDark' : 'onLight']
}

// ── v2.149.0 (BM): INFORMAÇÃO POR CARGO ──────────────────────────────────
// PT: o crachá não muda só de COR — muda de CONTEÚDO. A «Turma» é um conceito
//     do ESTUDANTE (só faz sentido em instituições com cohorts); formadores,
//     direcção e equipa do projecto mostram «Membro desde» + contacto.
// v2.151.0 (BR): a VALIDADE saiu do crachá — o produto pediu «melhor sem
//     validade» e o valor antigo estava incompreensível («20261», ano+1
//     concatenado como texto). O crachá é vitalício enquanto a conta existir:
//     sem datas de validade, sem ambiguïdade. A função vive AQUI (sem
//     dependências) para os componentes HTML (id-cards.tsx) e o gerador PDF
//     (idcard-pdf.ts) partilharem EXACTAMENTE as mesmas linhas — a prévia é
//     o que se imprime.
// EN: role-driven info rows — the cohort line belongs to STUDENTS only;
//     instructors/direction/project team show «member since» + contact;
//     v2.151 drops the VALIDITY row entirely (lifetime while the account
//     exists — the old value was unreadable); shared by HTML and PDF so
//     preview == download.
export type BadgeRowKey = 'no' | 'cohort' | 'issued' | 'since' | 'contact'

/** Dados brutos do cartão (o chamador deriva do membro — HTML e PDF iguais). */
export interface BadgeRowData { no: string; cohort: string; email: string; dateStr: string }

/** Linhas do crachá POR CARGO, por ordem — valores vazios saem fora:
 *  · estudante  — N.º, Turma (se tiver), Emitido, Contacto
 *  · formador   — N.º, Membro desde, Contacto
 *  · direcção / equipa do projecto — N.º, Membro desde, Contacto */
export function badgeRowsFor(roleKey: BadgeRoleKey, d: BadgeRowData): BadgeRowKey[] {
  const rows: BadgeRowKey[] = roleKey === 'student'
    ? ['no', 'cohort', 'issued', 'contact']
    : ['no', 'since', 'contact']
  return rows.filter((k) => k !== 'cohort' || !!d.cohort)
}

/** [rótulo, valor] de uma linha — `labels` vem de badgePdfLabels() no PDF e
 *  do mesmo objecto construído com t() nos componentes HTML. */
export function badgeRowCell(k: BadgeRowKey, d: BadgeRowData, labels: BadgeLabels): [string, string] {
  switch (k) {
    case 'no': return [labels.no, d.no]
    case 'cohort': return [labels.cohort, d.cohort]
    case 'issued': return [labels.issued, d.dateStr]
    case 'since': return [labels.since, d.dateStr]
    case 'contact': return [labels.contact, d.email]
  }
}

/** Rótulos traduzidos do crachá (o chamador passa t() — iguais HTML e PDF). */
export interface BadgeLabels { no: string; cohort: string; issued: string; since: string; contact: string; member: string }
