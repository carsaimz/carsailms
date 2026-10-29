// Carsai LMS — v2.143.0 (AW): DESSENHOS (molduras) do certificado num módulo
// PRÓPRIO, sem NENHUMA dependência — igual ao padrão do cert-motifs.ts.
// PT: o admin escolhe NA PLATAFORMA (site_settings.certificate_design) qual a
//     moldura que todos os certificados usam (PDF do navegador e do servidor).
//     Cada id desenha uma moldura inspirada em modelos profissionais:
//       aurora     — o papel actual (anel laranja arredondado + filete dourado)
//       esmeralda  — faixas diagonais verdes nos cantos + barra azul-marinho
//       noite      — papel escuro com ondas e pontos dourados + medalha
//       ondas      — bandas de ondas azuis no topo e na base + medalha de louros
//       diagonal   — blocos geométricos diagonais à direita + emblema dentado
//       maputo     — editorial terracota/petróleo com assinatura moçambicana
// EN: certificate frame designs in a tiny dependency-free module; the admin
//     picks one platform-wide in site_settings.certificate_design.
export type CertDesign = 'aurora' | 'esmeralda' | 'noite' | 'ondas' | 'diagonal' | 'maputo'

export const CERT_DESIGNS: readonly CertDesign[] = ['aurora', 'esmeralda', 'noite', 'ondas', 'diagonal', 'maputo'] as const

export const DEFAULT_CERT_DESIGN: CertDesign = 'maputo'

/** Valida o valor guardado (site_settings) — inválido/omisso = «aurora». */
export function certDesignOf(v: string | null | undefined): CertDesign {
  return (CERT_DESIGNS as readonly string[]).includes(String(v || '')) ? (v as CertDesign) : DEFAULT_CERT_DESIGN
}
