// Carsai LMS — v2.143.0 (AX): MODELOS de CRACHÁ (cartão de identificação de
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
