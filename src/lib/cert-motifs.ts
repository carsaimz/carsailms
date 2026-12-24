// Carsai Academy — v2.128.1: lista de MOTIVOS do certificado num módulo PRÓPRIO.
// PT: admin/formador (componentes client) importavam CERT_MOTIFS directamente
//     de certificate-pdf.ts — e, com ela, arrastavam pdf-core + qrcode (que
//     puxa o polyfill next/dist/compiled/buffer) para o bundle INICIAL do
//     navegador. Em dispositivos lentos/old-service-worker isso fazia o
//     carregamento de chunks falhar («module factory is not available»).
//     A lista vive agora num ficheiro sem NENHUMA dependência; certificate-pdf
//     re-exporta para compatibilidade (rota /api/certificates/pdf, testes).
// v2.116.3 (roadmap): ESCOLHA MANUAL — o admin/formador pode fixar o motivo do
//     certificado POR CURSO (courses.certificate_motif); ''/inválido = automático.
// EN: the certificate-motif list lives in this tiny dependency-free module so
//     client editors don't drag the PDF generator (and the buffer polyfill)
//     into the initial browser bundle; certificate-pdf re-exports it.
export type CertMotif = 'code' | 'monitor' | 'megaphone' | 'briefcase' | 'palette' | 'route' | 'laurel'
  | 'sheet' | 'doc' | 'slides' | 'camera' | 'video' | 'mic' | 'globe' | 'mobile' | 'bot' | 'network' | 'money'

export const CERT_MOTIFS: readonly CertMotif[] = ['code', 'monitor', 'megaphone', 'briefcase', 'palette', 'route', 'laurel',
  'sheet', 'doc', 'slides', 'camera', 'video', 'mic', 'globe', 'mobile', 'bot', 'network', 'money'] as const
