'use client'
// Carsai Academy — v2.143.0 (AX): CRACHÁS de membros (cartões de identificação).
// PT: a área da instituição gera os crachás dos membros activos num diálogo
//     imprimível (60×85 mm no papel — padrão de crachá vertical). O MODELO é
//     escolhido na PÁGINA DE GESTÃO (Equipa) e lido das configurações já em
//     memória — 7 modelos inspirados em cartões profissionais. Impressão
//     dedicada via classe print-idcards.
// v2.145 (BE): ESCOLHA DO MODELO no próprio diálogo (miniaturas) +
//     DESCARREGAMENTO em PDF REAL (A4, grelha 3×3, src/lib/idcard-pdf.ts) —
//     no admin a escolha GRAVA na plataforma; na instituição fica local.
// v2.151.0 (BR): a descarga de UM crachá passa ao layout «card» — o PDF tem
//     O TAMANHO DO CARTÃO (54×85 mm) e contém SÓ o crachá (sem cabeçalho de
//     folha, sem data, sem «Página 1/1»). A VALIDADE saiu dos crachás (o
//     valor era incompreensível — «20261»); o verso do noturno mostra a data
//     de emissão/«membro desde» no lugar. TODOS os modelos desenham o
//     logótipo (azul, coral e quartz não desenhavam).
// v2.152.0 (BS+BT): o VERSO do noturno entra na descarga card (PDF de 2
//     páginas, frente+verso — o HTML já o desenhava) e a folha A4 do diálogo
//     ganha SELECÇÃO DE MEMBROS (quadrados de escolha por cartão, todos/nenhum,
//     contagem) — o PDF e a impressão respeitam a escolha.
// v2.148.0 (BL): IDENTIDADE POR FUNÇÃO — o crachá DIFERE conforme a função:
//     pílula do cargo com tom próprio (estudante azul, formador teal,
//     direcção âmbar, equipa do projecto violeta) — as MESMAS cores no PDF;
//     a linha «Turma» SÓ aparece quando o membro tem turma (cohort);
//     rótulos dos cartões traduzidos (eram português fixo).
// EN: member ID cards (badges) — printable dialog with in-dialog template
//     picker and real PDF sheet download (A4, 3×3 grid); v2.148 adds role
//     pills (blue/teal/amber/violet), translated labels and cohort only when
//     the member actually has one.
import { useEffect, useMemo, useState } from 'react'
import { Printer, IdCard, Loader2, Download, Check } from 'lucide-react'
import { toast } from 'sonner'
import { useI18n } from '@/lib/i18n'
import { fmtDate } from '@/lib/client'
import { useApp } from '@/store/app'
import { api } from '@/lib/client'
import { idcardDesignOf, IDCARD_DESIGNS, badgeRoleKey, badgeRoleTone, badgeRowsFor, badgeRowCell, type IdcardDesign } from '@/lib/idcard-designs'
// v2.144: implementação do número de membro (partilhada com o servidor)
import { badgeNumber } from '@/lib/idbadge'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { B64Image } from '@/components/lms/shared'
import { IdcardDesignThumb } from '@/components/lms/design-previews'
import { transparentLogoDataUrl } from '@/lib/logo-alpha'

export interface BadgeMember {
  id: string
  full_name: string
  email: string
  member_role: string
  cohort?: string | null
  avatar_base64?: string | null
  joined_at?: string | null
  // v2.150 (BP): CARGO ESPECÍFICO do membro do projecto (team_members.role_title)
  // — quando existe, a pílula do crachá mostra o cargo real (ex. «Coordenador
  // Pedagógico») em vez do rótulo genérico da função («Equipa do projecto»);
  // o TOM violeta mantém-se (a função continua identificada pela cor).
  cargo?: string | null
}

export interface BadgeInstitution {
  id: string
  name: string
  logo_base64?: string | null
  website?: string | null
  contact_email?: string | null
}

const W = 300
const H = 426 // proporção 54×85 mm (crachá vertical) ×5.56

function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  return ((parts[0]?.[0] || '') + (parts[1]?.[0] || '')).toUpperCase() || '·'
}

/** Número de matrícula do crachá — derivado do id do membro (estável).
 *  v2.144: a implementação vive em src/lib/idbadge.ts (o servidor também a
 *  usa no histórico escolar); aqui fica a RE-EXPORTAÇÃO por compatibilidade. */
export { badgeNumber } from '@/lib/idbadge'

// ── v2.147 (BJ): CRACHÁ AO ALCANCE — helpers partilhados por TODAS as
//    entradas de descarga (diálogo da instituição, linha dos Utilizadores do
//    admin, linha dos membros da instituição e a carteirinha do próprio). ──

/** Função traduzida do membro no cartão — v2.147 corrige o admin (era
 *  «Estudante» por omissão no crachá de administradores); v2.148 dá às
 *  equipas do projecto o seu próprio rótulo («Equipa do projecto»). */
export function memberRoleLabel(role: string | null | undefined, t: (k: string) => string): string {
  if (role === 'owner') return t('ins.owner')
  if (role === 'admin') return t('orgAcc.roleTeam')
  if (role === 'instructor' || role === 'manager') return t('ins.roleInstructor')
  return t('orgAcc.roleStudent')
}

/** Contexto do cartão de um membro (data/número/função).
 *  v2.150 (BP): o membro do projecto com CARGO específico (role_title) vê o
 *  cargo real na pílula — «Coordenador Pedagógico» — em vez do rótulo
 *  genérico «Equipa do projecto»; sem cargo, tudo fica como estava.
 *  v2.151 (BR): sem «validade» — o crachá é vitalício enquanto a conta existir. */
export function memberCardCtx(m: BadgeMember, inst: BadgeInstitution, t: (k: string) => string): CardCtx {
  const year = new Date().getFullYear()
  return {
    inst,
    role: (m.cargo && m.cargo.trim()) || memberRoleLabel(m.member_role, t),
    dateStr: m.joined_at ? fmtDate(m.joined_at) : `${year}`,
    no: badgeNumber(m.id),
  }
}

/** Rótulos traduzidos do PDF (o chamador só passa t()). */
export function badgePdfLabels(t: (k: string) => string) {
  // v2.152 (BS): + notas do VERSO do noturno (entram na descarga card)
  return { no: t('orgAcc.bNo'), cohort: t('orgAcc.cohort'), issued: t('orgAcc.bIssued'), since: t('orgAcc.bSince'), contact: t('orgAcc.bContact'), member: t('orgAcc.bMember'), back1: t('orgAcc.badgeBack1'), back2: t('orgAcc.badgeBack2'), back3: t('orgAcc.badgeBack3') }
}

/** v2.149 (BM): LINHAS DE DADOS POR CARGO — a «Turma» só existe no crachá do
 *  ESTUDANTE; formadores, direcção e equipa do projecto mostram «Membro
 *  desde». v2.151 (BR): a VALIDADE saiu — crachá vitalício enquanto a conta
 *  existir. `max` corta ao número de linhas do modelo; o PDF usa
 *  badgeRowsFor() directamente com os MESMOS rótulos (prévia = descarga). */
export function roleRows(m: BadgeMember, c: CardCtx, t: (k: string) => string, max?: number): [string, string][] {
  const labels = badgePdfLabels(t)
  const data = { no: c.no, cohort: m.cohort || '', email: m.email || '', dateStr: c.dateStr }
  const rows = badgeRowsFor(badgeRoleKey(m.member_role), data).map((k) => badgeRowCell(k, data, labels))
  return max && rows.length > max ? rows.slice(0, max) : rows
}

/** O membro TEM turma — só ESTUDANTES de instituições com cohorts (v2.149). */
export function memberHasCohort(m: BadgeMember): boolean {
  return badgeRoleKey(m.member_role) === 'student' && !!m.cohort
}

/** DESCARREGAR UM crachá — v2.151 (BR): PDF do TAMANHO DO CARTÃO (54×85 mm)
 *  com SÓ o crachá dentro (layout «card»: sem cabeçalho de folha, sem data,
 *  sem «Página 1/1» — antes o cartão ficava no cantinho de uma folha A4).
 *  Usado pelo botão de cada cartão do diálogo, pela linha de cada utilizador
 *  (admin), da lista de membros (instituição) e pela carteirinha do próprio. */
export async function downloadBadgePdfOne(opts: { m: BadgeMember; c: CardCtx; institution: BadgeInstitution; design: IdcardDesign; t: (k: string) => string }): Promise<void> {
  const { buildIdcardsPdfUrl, memberPhotoJpeg } = await import('@/lib/idcard-pdf')
  const { downloadAttachment } = await import('@/lib/download-file')
  const { logoAlphaImage } = await import('@/lib/logo-alpha')
  const photo = await memberPhotoJpeg(opts.m.avatar_base64).catch(() => null)
  const logoA = await logoAlphaImage(opts.institution.logo_base64 || null).catch(() => null)
  const logo = logoA ? null : await memberPhotoJpeg(opts.institution.logo_base64 || null).catch(() => null)
  const url = await buildIdcardsPdfUrl({
    design: opts.design,
    layout: 'card',
    institution: { name: opts.institution.name, email: opts.institution.contact_email || undefined, website: opts.institution.website || undefined, logoJpeg: logo, logoAlpha: logoA },
    members: [{ name: opts.m.full_name, role: opts.c.role, roleKey: badgeRoleKey(opts.m.member_role), no: opts.c.no, cohort: opts.m.cohort || '', email: opts.m.email || '', dateStr: opts.c.dateStr, photoJpeg: photo, initials: initialsOf(opts.m.full_name) }],
    labels: badgePdfLabels(opts.t),
  })
  await downloadAttachment(`cracha-${opts.m.full_name.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 30)}.pdf`, url)
}

/** v2.148 (BL): PÍLULA DA FUNÇÃO — o elemento que DIFERE os crachás por
 *  função: estudante azul, formador teal, direcção âmbar, equipa violeta.
 *  `dark` mantém o fundo vivo (legível sobre cartões escuros também). */
function RolePill({ m, c, dark }: { m: BadgeMember; c: CardCtx; dark?: boolean }) {
  return (
    <span className="inline-flex items-center rounded-full px-2.5 py-[3px] text-[8.5px] font-bold uppercase tracking-wider text-white"
      style={{ background: badgeRoleTone(m.member_role, dark) }} data-role={m.member_role || 'student'}>
      {c.role}
    </span>
  )
}

/** Onda dupla decorativa (SVG) — topo ou base do cartão. */
function Wave({ flip, a, b, className }: { flip?: boolean; a: string; b: string; className?: string }) {
  return (
    <svg viewBox="0 0 300 74" preserveAspectRatio="none" className={className}
      style={{ transform: flip ? 'scaleY(-1)' : undefined }} aria-hidden>
      <path d="M0 34 C 45 10, 95 52, 150 34 C 205 16, 255 50, 300 30 L 300 0 L 0 0 Z" fill={a} />
      <path d="M0 52 C 55 28, 105 66, 160 48 C 215 32, 260 62, 300 46 L 300 0 L 0 0 Z" fill={b} opacity="0.55" />
    </svg>
  )
}

export interface CardCtx {
  inst: BadgeInstitution
  role: string
  dateStr: string
  no: string
}

/** v2.144 (AY): dispatcher público do cartão — a carteirinha digital do
 *  membro (my-card.tsx) e a pré-visualização «em grande» (design-previews)
 *  reutilizam os MESMOS modelos sem duplicar a arte.
 *  v2.146 (BG): + «vinho» (clássico institucional) e «quartz» (minimalista).
 *  v2.148 (BL): TODOS os modelos recebem t() — rótulos traduzidos. */
export function IdcardCard({ design, m, c, t }: { design: IdcardDesign; m: BadgeMember; c: CardCtx; t: (k: string) => string }) {
  return (
    <>
      {design === 'azul' && <CardAzul m={m} c={c} t={t} />}
      {design === 'teal' && <CardTeal m={m} c={c} t={t} />}
      {design === 'grafite' && <CardGrafite m={m} c={c} t={t} />}
      {design === 'noturno' && <CardNoturno m={m} c={c} t={t} />}
      {design === 'coral' && <CardCoral m={m} c={c} t={t} />}
      {design === 'vinho' && <CardVinho m={m} c={c} t={t} />}
      {design === 'quartz' && <CardQuartz m={m} c={c} t={t} />}
    </>
  )
}

function Photo({ m, size, ring }: { m: BadgeMember; size: number; ring?: string }) {
  return (
    <div className="rounded-full overflow-hidden shrink-0 flex items-center justify-center bg-stone-200"
      style={{ width: size, height: size, border: ring ? `3px solid ${ring}` : undefined }}>
      {m.avatar_base64
        ? <B64Image src={m.avatar_base64} alt={m.full_name} className="w-full h-full object-cover" seed={m.id} />
        : <span className="font-bold text-stone-500" style={{ fontSize: size * 0.34 }}>{initialsOf(m.full_name)}</span>}
    </div>
  )
}

function InstLogo({ inst, dark }: { inst: BadgeInstitution; dark?: boolean }) {
  // v2.147: o logótipo ganha tratamento DE TRANSPARÊNCIA (pixels brancos →
  // alfa) — a caixa «bg-white/90» do fundo desaparece: em cabeçalhos de cor
  // (teal, grafite, noturno, vinho…) o logo assenta SEM rectângulo branco.
  const [logoSrc, setLogoSrc] = useState<string | null>(null)
  useEffect(() => {
    let alive = true
    transparentLogoDataUrl(inst.logo_base64 || null).then((u) => { if (alive) setLogoSrc(u) })
    return () => { alive = false }
  }, [inst.logo_base64])
  if (logoSrc) {
    return <div className="w-8 h-8 rounded-lg overflow-hidden shrink-0"><img src={logoSrc} alt={inst.name} className="w-full h-full object-contain" /></div>
  }
  if (inst.logo_base64) {
    // socorro (processamento indisponível): mantém a caixa clara para o JPG
    return <div className="w-8 h-8 rounded-lg overflow-hidden bg-white/90 shrink-0"><B64Image src={inst.logo_base64} alt={inst.name} className="w-full h-full object-contain" seed={inst.id} /></div>
  }
  const ini = inst.name.trim().split(/\s+/).slice(0, 2).map((p) => p[0]?.toUpperCase() || '').join('')
  return <div className="w-8 h-8 rounded-lg shrink-0 flex items-center justify-center text-[11px] font-extrabold"
    style={{ background: dark ? 'rgba(255,255,255,0.14)' : '#F1F5F9', color: dark ? '#fff' : '#334155' }}>{ini || 'C'}</div>
}

// ─── modelo «azul» — ondas azuis, foto circular central, dados em grelha ──
function CardAzul({ m, c, t }: { m: BadgeMember; c: CardCtx; t: (k: string) => string }) {
  // v2.149 (BM): linhas POR CARGO — turma só do estudante; grelha 2×2 completa
  const rows = roleRows(m, c, t, 4)
  return (
    <div className="idcard-face relative bg-white overflow-hidden" style={{ width: W, height: H, borderRadius: 14, border: '1px solid #E2E8F0' }}>
      <div className="absolute top-0 left-0 right-0" style={{ height: 96 }}>
        <Wave a="#2563EB" b="#60A5FA" className="absolute inset-0 w-full h-full" />
        {/* v2.151 (BR): LOGÓTIPO da instituição no topo (troca a pílula
            decorativa — todos os modelos mostram o logo, prévia == descarga) */}
        <div className="absolute top-2.5 left-0 right-0 flex justify-center">
          <InstLogo inst={c.inst} />
        </div>
      </div>
      <div className="absolute left-1/2 -translate-x-1/2 flex flex-col items-center" style={{ top: 62 }}>
        <Photo m={m} size={92} ring="#fff" />
      </div>
      <div className="absolute left-0 right-0 text-center px-4 flex flex-col items-center" style={{ top: 164 }}>
        <p className="font-extrabold text-[15px] leading-tight text-slate-900 break-words line-clamp-2">{m.full_name}</p>
        <span className="mt-1"><RolePill m={m} c={c} /></span>
      </div>
      <div className="absolute left-4 right-4 grid grid-cols-2 gap-x-3 gap-y-2 text-[10px]" style={{ top: 226 }}>
        {rows.map(([k, v]) => (
          <div key={k} className="min-w-0">
            <p className="text-slate-400 uppercase tracking-wide text-[8px] font-semibold">{k}</p>
            <p className="text-slate-700 font-semibold truncate" dir="auto">{v}</p>
          </div>
        ))}
      </div>
      <div className="absolute bottom-0 left-0 right-0 px-4 py-2.5 flex items-center justify-between bg-blue-600">
        <p className="text-white text-[10px] font-bold truncate flex-1">{c.inst.name}</p>
        <p className="text-blue-100 text-[8.5px] truncate ml-2 max-w-36" dir="ltr">{c.inst.website || c.inst.contact_email || 'carsailms.vercel.app'}</p>
      </div>
    </div>
  )
}

// ─── modelo «teal» — cabeçalho com logótipo + faixas diagonais no nome ──
function CardTeal({ m, c, t }: { m: BadgeMember; c: CardCtx; t: (k: string) => string }) {
  const TEAL = '#0D9488', TEAL_D = '#0F766E'
  // v2.148 (BL): a faixa do cargo fica com o TOM DA FUNÇÃO (a identidade do
  // modelo mantém-se — a COR é que distingue estudante/formador/equipa)
  const roleTone = badgeRoleTone(m.member_role)
  return (
    <div className="idcard-face relative bg-white overflow-hidden" style={{ width: W, height: H, borderRadius: 14, border: '1px solid #CCFBF1' }}>
      <div className="px-4 pt-4 pb-8 relative" style={{ background: TEAL, borderRadius: '0 0 46% 34% / 0 0 26% 20%' }}>
        <div className="flex items-center gap-2">
          <InstLogo inst={c.inst} />
          <div className="min-w-0">
            <p className="text-white text-[11px] font-bold truncate">{c.inst.name}</p>
            <p className="text-teal-100 text-[8px] uppercase tracking-widest">{c.inst.website || 'crachá de membro'}</p>
          </div>
        </div>
      </div>
      <div className="absolute left-1/2 -translate-x-1/2" style={{ top: 78 }}>
        <Photo m={m} size={90} ring="#fff" />
      </div>
      <div className="absolute left-0 right-0" style={{ top: 186 }}>
        <div className="px-5 py-2 text-white font-extrabold text-[15px] leading-tight truncate" style={{ background: TEAL, transform: 'skewX(-12deg) translateX(-6px)' }}>
          <span style={{ display: 'inline-block', transform: 'skewX(12deg)' }}>{m.full_name}</span>
        </div>
        <div className="px-5 py-1.5 text-white text-[10px] font-bold uppercase tracking-wider mt-1.5" style={{ background: roleTone, transform: 'skewX(-12deg) translateX(-6px)', width: '72%' }}>
          <span style={{ display: 'inline-block', transform: 'skewX(12deg)' }}>{c.role}</span>
        </div>
      </div>
      <div className="absolute left-5 right-4 text-[10px] space-y-1.5" style={{ top: 288 }}>
        {roleRows(m, c, t, 3).map(([k, v]) => (
          <p key={k} className="flex justify-between gap-2"><span className="text-slate-400 font-semibold uppercase text-[8px] tracking-wide pt-0.5">{k}</span><span className={`text-slate-700 font-semibold truncate max-w-40 ${v === c.no ? 'font-mono text-[9.5px] font-bold' : ''}`} dir="auto">{v}</span></p>
        ))}
      </div>
      <div className="absolute bottom-0 left-0 right-0 px-4 py-2.5 flex items-center justify-between" style={{ background: '#F0FDFA', borderTop: '1.5px solid #99F6E4' }}>
        <p className="text-[9px] font-bold truncate" style={{ color: TEAL_D }}>{c.inst.contact_email || c.inst.name}</p>
        <p className="text-[8.5px] text-teal-700/70 shrink-0 ml-2" dir="ltr">Carsai Academy</p>
      </div>
    </div>
  )
}

// ─── modelo «grafite» — foto no cabeçalho escuro + ondas laranja na base ──
function CardGrafite({ m, c, t }: { m: BadgeMember; c: CardCtx; t: (k: string) => string }) {
  const ORG = '#F97316'
  return (
    <div className="idcard-face relative bg-white overflow-hidden" style={{ width: W, height: H, borderRadius: 14, border: '1px solid #E4E4E7' }}>
      <div className="relative" style={{ height: 118, background: '#27272A' }}>
        <div className="absolute left-1/2 -translate-x-1/2" style={{ top: 20 }}>
          <Photo m={m} size={86} ring={ORG} />
        </div>
        <div className="absolute top-3 left-3"><InstLogo inst={c.inst} dark /></div>
        <div className="absolute top-3 right-3 text-right">
          <p className="text-white/90 text-[10px] font-bold truncate max-w-32">{c.inst.name}</p>
        </div>
      </div>
      <div className="text-center px-4 flex flex-col items-center" style={{ paddingTop: 12 }}>
        <p className="font-extrabold text-[15px] text-zinc-900 leading-tight line-clamp-2">{m.full_name}</p>
        <span className="mt-1"><RolePill m={m} c={c} /></span>
      </div>
      <div className="px-5 text-[10px] space-y-1.5" style={{ marginTop: 14 }}>
        {roleRows(m, c, t, 4).map(([k, v]) => (
          <p key={k} className="flex justify-between gap-2 border-b border-zinc-100 pb-1"><span className="text-zinc-400 font-semibold uppercase text-[8px] tracking-wide pt-0.5">{k}</span><span className={`text-zinc-700 font-semibold truncate max-w-40 ${v === c.no ? 'font-mono text-[9.5px] font-bold' : ''}`} dir="auto">{v}</span></p>
        ))}
      </div>
      <div className="absolute bottom-0 left-0 right-0" style={{ height: 64 }}>
        <svg viewBox="0 0 300 64" preserveAspectRatio="none" className="absolute inset-0 w-full h-full" aria-hidden>
          <path d="M0 40 C 50 18, 100 52, 150 36 C 205 22, 255 48, 300 30 L 300 64 L 0 64 Z" fill={ORG} opacity="0.9" />
          <path d="M0 54 C 60 34, 110 62, 170 48 C 220 38, 265 56, 300 44 L 300 64 L 0 64 Z" fill="#27272A" />
        </svg>
        <p className="absolute bottom-2 left-0 right-0 text-center text-[8.5px] text-zinc-400 font-semibold" dir="ltr">{c.inst.website || 'Carsai Academy'}</p>
      </div>
    </div>
  )
}

// ─── modelo «noturno» — preto/laranja com ondas; VERSO com validade + notas ──
function CardNoturno({ m, c, t }: { m: BadgeMember; c: CardCtx; t: (k: string) => string }) {
  const ORG = '#F97316'
  return (
    <div className="flex gap-3">
      <div className="idcard-face relative overflow-hidden" style={{ width: W, height: H, borderRadius: 14, background: '#0C0A09', border: '1px solid #292524' }}>
        <div className="absolute top-0 left-0 right-0" style={{ height: 80 }}>
          <Wave a={ORG} b="#7C2D12" className="absolute inset-0 w-full h-full" />
        </div>
        <div className="absolute top-3.5 left-4"><InstLogo inst={c.inst} dark /></div>
        <div className="absolute top-3.5 right-4 text-right">
          <p className="text-white text-[10px] font-bold truncate max-w-32">{c.inst.name}</p>
          <p className="text-orange-300/80 text-[7.5px] uppercase tracking-[0.2em]">{t('orgAcc.bMember')}</p>
        </div>
        <div className="absolute left-1/2 -translate-x-1/2 flex flex-col items-center" style={{ top: 96 }}>
          <Photo m={m} size={96} ring={ORG} />
        </div>
        <div className="absolute left-0 right-0 text-center px-4 flex flex-col items-center" style={{ top: 204 }}>
          <p className="font-extrabold text-[16px] text-white leading-tight line-clamp-2">{m.full_name}</p>
          <span className="mt-1.5"><RolePill m={m} c={c} /></span>
          {memberHasCohort(m) && <p className="text-[9px] text-zinc-400 mt-0.5 truncate">{m.cohort}</p>}
        </div>
        {(() => {
          // v2.149 (BM): N.º + (Emitido do estudante / Membro desde dos demais)
          const noLbl = t('orgAcc.bNo')
          const rows = roleRows(m, c, t)
          const lines: [string, string][] = []
          const noRow = rows.find(([k]) => k === noLbl)
          const dateRow = rows.find(([k]) => k === t('orgAcc.bIssued') || k === t('orgAcc.bSince')) || rows[1]
          if (noRow) lines.push(noRow)
          if (dateRow && dateRow !== noRow) lines.push(dateRow)
          return lines.map(([k, v], i) => (
            <div key={k} className="absolute left-6 right-6 flex items-center justify-between text-[9.5px]" style={{ top: 286 + i * 20 }}>
              <span className="text-zinc-500 font-semibold uppercase text-[8px] tracking-wide">{k}</span>
              <span className={`text-zinc-200 ${v === c.no ? 'font-bold font-mono' : 'font-semibold'}`} dir={v === c.no ? 'ltr' : 'auto'}>{v}</span>
            </div>
          ))
        })()}
        <div className="absolute bottom-0 left-0 right-0" style={{ height: 52 }}>
          <Wave flip a={ORG} b="#7C2D12" className="absolute inset-0 w-full h-full" />
          <p className="absolute bottom-2 left-0 right-0 text-center text-[8.5px] text-orange-200/90 font-semibold" dir="ltr">{c.inst.website || 'Carsai Academy'}</p>
        </div>
      </div>
      {/* verso */}
      <div className="idcard-face relative overflow-hidden" style={{ width: W, height: H, borderRadius: 14, background: '#0C0A09', border: '1px solid #292524' }}>
        <div className="px-4 py-3" style={{ background: ORG }}>
          <p className="text-black text-[11px] font-extrabold uppercase tracking-widest">{c.inst.name}</p>
        </div>
        <div className="px-5 pt-4 space-y-3">
          {/* v2.151 (BR): a VALIDADE saiu do crachá — o verso mostra a data de
              emissão (estudante) ou «membro desde» (restantes cargos) */}
          <p className="flex justify-between items-baseline text-[10.5px]">
            <span className="text-zinc-500 font-semibold uppercase text-[8px] tracking-wide">{badgeRoleKey(m.member_role) === 'student' ? t('orgAcc.bIssued') : t('orgAcc.bSince')}</span>
            <span className="text-orange-400 font-extrabold">{c.dateStr}</span>
          </p>
          <p className="flex justify-between items-baseline text-[10.5px] border-b border-zinc-800 pb-2">
            <span className="text-zinc-500 font-semibold uppercase text-[8px] tracking-wide">{t('orgAcc.bNo')}</span>
            <span className="text-zinc-200 font-bold font-mono" dir="ltr">{c.no}</span>
          </p>
          <p className="text-zinc-300 text-[9px] leading-relaxed">1. {t('orgAcc.badgeBack1')}</p>
          <p className="text-zinc-300 text-[9px] leading-relaxed">2. {t('orgAcc.badgeBack2')}</p>
          <p className="text-zinc-300 text-[9px] leading-relaxed">3. {t('orgAcc.badgeBack3')}</p>
        </div>
        <div className="absolute bottom-4 left-5 right-5">
          <div className="h-px bg-zinc-800 mb-2" />
          <p className="text-zinc-500 text-[8px] text-center" dir="ltr">{c.inst.contact_email || 'Carsai Academy · carsailms.vercel.app'}</p>
        </div>
      </div>
    </div>
  )
}

// ─── modelo «coral» (v2.146, contribuição própria) — editorial coral +
// ─── azul-petróleo, leitura rápida ──
function CardCoral({ m, c, t }: { m: BadgeMember; c: CardCtx; t: (k: string) => string }) {
  const CORAL = '#FB7185', PETROL = '#0F4C5C'
  const rows = roleRows(m, c, t, 4)
  return (
    <div className="idcard-face relative bg-white overflow-hidden" style={{ width: W, height: H, borderRadius: 14, border: `1px solid ${CORAL}55` }}>
      <div className="relative px-4 pt-4 pb-8" style={{ background: PETROL }}>
        <div className="flex items-start justify-between gap-2"><div><p className="text-white text-[11px] font-extrabold tracking-wide truncate">{c.inst.name}</p><p className="text-cyan-100/70 text-[8px] uppercase tracking-[0.18em]">member identity</p></div>{/* v2.151 (BR): LOGÓTIPO real no lugar da caixa «C» fixa */}<InstLogo inst={c.inst} dark /></div>
      </div>
      <div className="absolute left-1/2 -translate-x-1/2" style={{ top: 64 }}><Photo m={m} size={88} ring={CORAL} /></div>
      <div className="absolute top-[168px] left-5 right-5"><p className="font-extrabold text-[15px] leading-tight text-slate-900 line-clamp-2">{m.full_name}</p><span className="mt-1 inline-block"><RolePill m={m} c={c} /></span></div>
      <div className="absolute top-[238px] left-5 right-5 space-y-2 text-[10px]">{rows.map(([k, v]) => <p key={k} className="flex justify-between gap-2 border-b border-slate-100 pb-1"><span className="text-slate-400 uppercase text-[8px] font-semibold tracking-wide">{k}</span><span className="text-slate-700 font-semibold truncate max-w-40" dir="auto">{v}</span></p>)}</div>
      <div className="absolute bottom-0 left-0 right-0 h-9 px-4 flex items-center justify-between" style={{ background: CORAL }}><span className="text-white text-[9px] font-bold truncate">{c.inst.name}</span><span className="text-rose-100 text-[8px]" dir="ltr">Carsai Academy</span></div>
    </div>
  )
}

// ─── modelo «vinho» (v2.146 BG) — clássico institucional: faixa vinho com
// ─── logótipo + filete dourado, foto circular ao centro com anel dourado ──
function CardVinho({ m, c, t }: { m: BadgeMember; c: CardCtx; t: (k: string) => string }) {
  const WINE = '#7F1D1D', GOLD = '#C9962E'
  return (
    <div className="idcard-face relative bg-white overflow-hidden" style={{ width: W, height: H, borderRadius: 14, border: '1px solid #E7C9C9' }}>
      <div className="absolute top-0 left-0 right-0 px-4 pt-4 pb-3 flex items-center gap-2" style={{ background: WINE }}>
        <InstLogo inst={c.inst} dark />
        <div className="min-w-0">
          <p className="text-white text-[11px] font-bold truncate">{c.inst.name}</p>
          <p className="text-[8px] uppercase tracking-widest truncate" style={{ color: '#E7C9C9' }}>{c.inst.website || 'crachá de membro'}</p>
        </div>
      </div>
      <div className="absolute left-0 right-0" style={{ top: 76, height: 3, background: `linear-gradient(90deg, ${GOLD}, #EDD9A3, ${GOLD})` }} />
      <div className="absolute left-1/2 -translate-x-1/2" style={{ top: 96 }}>
        <Photo m={m} size={88} ring={GOLD} />
      </div>
      <div className="absolute left-0 right-0 text-center px-4 flex flex-col items-center" style={{ top: 192 }}>
        <p className="font-extrabold text-[15px] leading-tight text-slate-900 break-words line-clamp-2">{m.full_name}</p>
        <span className="mt-1"><RolePill m={m} c={c} /></span>
      </div>
      <div className="absolute left-5 right-5 text-[10px] space-y-1.5" style={{ top: 252 }}>
        {(() => {
          const rows = roleRows(m, c, t, 4)
          return rows.map(([k, v], ri) => (
            <p key={k} className="flex justify-between gap-2" style={ri < rows.length - 1 ? { borderBottom: '1px dotted #D6B2B2', paddingBottom: 4 } : undefined}>
              <span className="font-semibold uppercase text-[8px] tracking-wide pt-0.5" style={{ color: '#B98F8F' }}>{k}</span>
              <span className={`font-semibold truncate max-w-40 text-slate-700 ${v === c.no ? 'font-mono text-[9.5px] font-bold' : ''}`} dir="auto">{v}</span>
            </p>
          ))
        })()}
      </div>
      <div className="absolute bottom-0 left-0 right-0 px-4 py-2.5 flex items-center justify-between bg-white" style={{ borderTop: `2px solid ${WINE}` }}>
        <p className="text-[9px] font-bold truncate" style={{ color: WINE }}>{c.inst.contact_email || c.inst.name}</p>
        <p className="text-[8.5px] text-stone-400 shrink-0 ml-2" dir="ltr">Carsai Academy</p>
      </div>
    </div>
  )
}

// ─── modelo «quartz» (v2.146 BG) — moderno minimalista: barra lateral escura
// ─── com ponta laranja, foto no canto superior direito, tipografia à esquerda ──
function CardQuartz({ m, c, t }: { m: BadgeMember; c: CardCtx; t: (k: string) => string }) {
  return (
    <div className="idcard-face relative bg-white overflow-hidden" style={{ width: W, height: H, borderRadius: 14, border: '1px solid #E2E8F0' }}>
      <div className="absolute left-0 top-0 bottom-0" style={{ width: 12, background: '#0F172A' }} />
      <div className="absolute left-0 bottom-0" style={{ width: 12, height: 44, background: '#F97316' }} />
      <div className="absolute text-right" style={{ top: 22, right: 18 }}>
        <Photo m={m} size={66} ring="#E2E8F0" />
      </div>
      <div className="absolute flex items-start gap-2" style={{ top: 20, left: 26, width: 186 }}>
        {/* v2.151 (BR): LOGÓTIPO ao lado do nome (o quartz era um dos modelos
            sem logo — agora todos mostram, igual ao PDF) */}
        <InstLogo inst={c.inst} />
        <div className="min-w-0 flex-1">
          <p className="font-extrabold text-[12px] leading-tight text-slate-900 break-words line-clamp-2">{c.inst.name}</p>
          <p className="text-[8px] font-semibold text-slate-400 truncate mt-0.5" dir="ltr">{c.inst.website || 'carsailms.vercel.app'}</p>
        </div>
      </div>
      <div className="absolute" style={{ top: 116, left: 26, right: 22 }}>
        <div className="w-8 h-1 rounded-full" style={{ background: '#F97316' }} />
        <p className="font-extrabold text-[16px] leading-tight text-zinc-900 break-words line-clamp-2 mt-2">{m.full_name}</p>
        <span className="mt-1.5 inline-block"><RolePill m={m} c={c} /></span>
      </div>
      <div className="absolute text-[10px]" style={{ top: 208, left: 26, right: 22 }}>
        {(() => {
          const rows = roleRows(m, c, t, 4)
          return rows.map(([k, v], ri) => (
            <p key={k} className={`flex justify-between gap-2 ${ri < rows.length - 1 ? 'border-b border-slate-100 pb-1.5 mt-1.5' : 'mt-1.5'}`}>
              <span className="text-slate-400 font-semibold uppercase text-[8px] tracking-wide pt-0.5">{k}</span>
              <span className={`text-slate-700 font-semibold truncate max-w-40 ${v === c.no ? 'font-mono text-[9.5px] font-bold' : ''}`} dir="auto">{v}</span>
            </p>
          ))
        })()}
      </div>
      <div className="absolute left-6 right-4 text-center" style={{ bottom: 12 }}>
        <p className="text-[8.5px] font-semibold text-zinc-400 truncate" dir="ltr">{c.inst.website || 'Carsai Academy'}</p>
      </div>
    </div>
  )
}

/** Diálogo dos crachás — grelha imprimível dos membros activos.
 *  v2.145 (BE): seletor de modelo + DESCARREGAR PDF; `persist` grava a
 *  escolha na plataforma (contexto admin) — por omissão é só local. */
export function MemberIdCardsDialog({ open, onOpenChange, institution, members, persist }: {
  open: boolean
  onOpenChange: (v: boolean) => void
  institution: BadgeInstitution
  members: BadgeMember[]
  persist?: boolean
}) {
  const { t } = useI18n()
  const settings = useApp((s) => s.settings)
  const [design, setDesign] = useState<IdcardDesign | null>(null)
  const active: IdcardDesign = design ?? idcardDesignOf(String(settings?.idcard_design ?? ''))
  const [printing, setPrinting] = useState(false)
  const [pdfBusy, setPdfBusy] = useState(false)
  const cards = useMemo(() => members.map((m) => ({
    m,
    ctx: memberCardCtx(m, institution, t),
  })), [members, institution, t])
  // v2.152 (BT): SELECÇÃO DE MEMBROS para a folha A4 — por omissão TODOS;
  // a descarga da folha e a impressão levam SÓ os escolhidos (a descarga
  // individual de cada cartão continua sempre disponível)
  const [sel, setSel] = useState<Set<string>>(new Set())
  useEffect(() => {
    if (open) setSel(new Set(members.map((m) => m.id)))
  }, [open, members])
  const toggleSel = (id: string) => setSel((prev) => {
    const nx = new Set(prev)
    if (nx.has(id)) nx.delete(id)
    else nx.add(id)
    return nx
  })
  const selectedCards = cards.filter(({ m }) => sel.has(m.id))

  // v2.145 (BE): escolher o modelo — admin grava na plataforma (na hora)
  const pickDesign = async (d: IdcardDesign) => {
    setDesign(d)
    if (!persist) return
    try {
      await api.data({ op: 'upsert', table: 'site_settings', payload: { key: 'idcard_design', value: d } })
      useApp.setState((st) => ({ settings: { ...st.settings, idcard_design: d } }))
      toast.success(`${t('set.id_' + d)} — ${t('set.inUse')}`)
    } catch { /* gravação falhou — a escolha fica para esta sessão */ }
  }

  // v2.145 (BE): PDF REAL — A4 com grelha 3×3 dos cartões no modelo escolhido
  // v2.147: o logótipo entra COM transparência (logoAlphaImage — o JPEG
  // achatado desenhava caixa branca sobre cabeçalhos de cor)
  // v2.152 (BT): leva SÓ os membros SELECCIONADOS (por omissão são todos)
  const downloadPdf = async () => {
    setPdfBusy(true)
    try {
      const { buildIdcardsPdfUrl, memberPhotoJpeg } = await import('@/lib/idcard-pdf')
      const { downloadAttachment } = await import('@/lib/download-file')
      const { logoAlphaImage } = await import('@/lib/logo-alpha')
      const photos = await Promise.all(selectedCards.map(({ m }) => memberPhotoJpeg(m.avatar_base64).catch(() => null)))
      const logoA = await logoAlphaImage(institution.logo_base64 || null).catch(() => null)
      const logo = logoA ? null : await memberPhotoJpeg(institution.logo_base64 || null).catch(() => null)
      const url = await buildIdcardsPdfUrl({
        design: active,
        institution: { name: institution.name, email: institution.contact_email || undefined, website: institution.website || undefined, logoJpeg: logo, logoAlpha: logoA },
        members: selectedCards.map(({ m, ctx }, i) => ({
          name: m.full_name,
          role: ctx.role,
          roleKey: badgeRoleKey(m.member_role),
          no: ctx.no,
          cohort: m.cohort || '',
          email: m.email || '',
          dateStr: ctx.dateStr,
          photoJpeg: photos[i],
          initials: initialsOf(m.full_name),
        })),
        labels: badgePdfLabels(t),
        generatedStr: fmtDate(new Date().toISOString()),
      })
      const where = await downloadAttachment(`crachas-${(institution.name || 'membros').toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 30)}.pdf`, url)
      toast.success(where === 'device' ? t('orgAcc.badgesPdfDevice') : t('orgAcc.badgesPdfOk'))
    } catch { toast.error(t('c.error')) } finally { setPdfBusy(false) }
  }

  // v2.146: descarga de UM crachá — v2.147 delega no helper partilhado
  // (o mesmo que a linha de cada utilizador/membro e a carteirinha usam)
  const downloadOne = async (m: BadgeMember, ctx: CardCtx) => {
    setPdfBusy(true)
    try {
      await downloadBadgePdfOne({ m, c: ctx, institution, design: active, t })
      toast.success(t('orgAcc.badgeDownloadOk'))
    } catch { toast.error(t('c.error')) } finally { setPdfBusy(false) }
  }

  const print = () => {
    setPrinting(true)
    document.documentElement.classList.add('print-idcards')
    window.setTimeout(() => {
      window.print()
      window.setTimeout(() => {
        document.documentElement.classList.remove('print-idcards')
        setPrinting(false)
      }, 120)
    }, 60)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[88vh] overflow-y-auto" data-testid="org-badges-dialog">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-lg">
            <IdCard className="w-5 h-5 text-orange-500" /> {t('orgAcc.badges')}
          </DialogTitle>
        </DialogHeader>
        {/* v2.145 (BE): seletor de modelo — miniaturas reais; admin grava na plataforma */}
        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-muted-foreground">{t('orgAcc.badgesPick')}{persist ? ` — ${t('orgAcc.badgesPickHint')}` : ''}</p>
          <div className="grid grid-cols-4 sm:grid-cols-7 gap-2" data-testid="org-badges-designs">
            {IDCARD_DESIGNS.map((d) => {
              const isActive = d === active
              return (
                <button key={d} type="button" onClick={() => void pickDesign(d)}
                  className={`rounded-xl border p-1.5 text-center transition-[border-color,box-shadow,background-color] ${isActive ? 'border-orange-500 ring-2 ring-orange-500/30 bg-orange-500/5' : 'border-border hover:bg-secondary'}`}
                  data-testid={`org-badges-design-${d}`}>
                  <div className="flex justify-center"><IdcardDesignThumb design={d} /></div>
                  <p className={`text-[10px] font-semibold mt-1 ${isActive ? 'text-orange-600' : 'text-muted-foreground'}`}>{t(`set.id_${d}`)}</p>
                </button>
              )
            })}
          </div>
        </div>
        {/* v2.152 (BT): SELECÇÃO — a folha A4 e a impressão levam só os escolhidos;
            botões EMPILHADOS (regra: botão abaixo do botão) */}
        <div className="space-y-1.5" data-testid="org-badges-selection">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold text-muted-foreground">{t('orgAcc.badgesPick2')}</p>
            <p className="text-xs tabular-nums text-muted-foreground shrink-0">{selectedCards.length} / {cards.length} · {t('orgAcc.badgesSelected')}</p>
          </div>
          <Button className="w-full" size="sm" variant="outline" onClick={() => setSel(new Set(members.map((m) => m.id)))} disabled={selectedCards.length === cards.length} data-testid="org-badges-sel-all">
            {t('orgAcc.badgesSelAll')}
          </Button>
          <Button className="w-full" size="sm" variant="ghost" onClick={() => setSel(new Set())} disabled={selectedCards.length === 0} data-testid="org-badges-sel-none">
            {t('orgAcc.badgesSelNone')}
          </Button>
        </div>
        {/* v2.149 (BN): botões EMPILHADOS (um abaixo do outro, nunca em linha) */}
        <div className="space-y-2">
          <p className="text-xs text-muted-foreground">{t('orgAcc.badgesSub')}</p>
          <Button className="w-full" size="sm" variant="outline" onClick={() => void downloadPdf()} disabled={selectedCards.length === 0 || pdfBusy} data-testid="org-badges-pdf">
            {pdfBusy ? <Loader2 className="w-4 h-4 mr-1.5 animate-spin" /> : <Download className="w-4 h-4 mr-1.5" />} {t('orgAcc.badgesPdf')}
          </Button>
          <Button className="w-full" size="sm" onClick={print} disabled={selectedCards.length === 0 || printing} data-testid="org-badges-print">
            {printing ? <Loader2 className="w-4 h-4 mr-1.5 animate-spin" /> : <Printer className="w-4 h-4 mr-1.5" />} {t('orgAcc.badgesPrint')}
          </Button>
        </div>
        {cards.length === 0 ? (
          <p className="text-sm text-muted-foreground py-8 text-center">{t('orgAcc.badgesEmpty')}</p>
        ) : (
          <div className="idcards-print flex flex-wrap gap-4 justify-center py-2">
            {cards.map(({ m, ctx }) => (
              <div key={m.id} className={`flex flex-col items-center gap-1.5 ${sel.has(m.id) ? '' : 'print-hide opacity-40'}`} data-testid={`org-badge-${m.id}`}>
                <div className="idcard shadow-lg rounded-[14px] relative">
                  {/* v2.152 (BT): quadrado de escolha — entra/sai da folha A4;
                      some na impressão (CSS .badge-select) */}
                  <button type="button" onClick={() => toggleSel(m.id)} aria-pressed={sel.has(m.id)}
                    aria-label={`${t('orgAcc.badgesPick2')} — ${m.full_name}`}
                    className={`badge-select absolute top-1.5 left-1.5 z-10 w-6 h-6 rounded-md border flex items-center justify-center transition-colors ${sel.has(m.id) ? 'bg-orange-500 border-orange-500 text-white' : 'bg-white/90 border-stone-300 text-transparent hover:text-stone-400'}`}
                    data-testid={`org-badge-select-${m.id}`}>
                    <Check className="w-4 h-4" />
                  </button>
                  <IdcardCard design={active} m={m} c={ctx} t={t} />
                </div>
                <Button size="sm" variant="ghost" className="text-xs" onClick={() => void downloadOne(m, ctx)} disabled={pdfBusy} data-testid={`org-badge-download-${m.id}`}><Download className="w-3.5 h-3.5 mr-1" />{t('orgAcc.badgeDownload')}</Button>
              </div>
            ))}
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
