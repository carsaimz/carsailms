// Carsai Academy — v2.125.0: DOWNLOAD DIRECTO do PDF do certificado (GET público)
//
// PT: Na app ANDROID o WebView ignora downloads de data:/blob: URLs (o gerador
//     corria no navegador e devolvia uma data-URL — o clique na âncora não
//     fazia NADA). Esta rota devolve o MESMO PDF (mesmo gerador de
//     src/lib/certificate-pdf.ts) como resposta «attachment» sobre HTTPS:
//       · Android (shell ≥ 2.124.0): o DownloadListener NATIVO da MainActivity
//         entrega ao DownloadManager → progresso nas notificações e ficheiro
//         na pasta Downloads/Carsai Academy/Certificados (patch v2.125);
//       · Desktop (Electron): will-download guarda em ~/Downloads;
//       · shells antigas (≤ 2.123.0): o cliente abre este URL no BROWSER do
//         sistema (Chrome descarrega com progresso);
//       · navegador web: continua a gerar LOCALMENTE (custo zero no servidor).
//     Dados = os MESMOS da verificação pública (src/lib/verify-cert.ts).
// EN: Direct certificate PDF download (public GET). Same generator as the
//     in-browser path; returned as an HTTPS attachment so native shells
//     (Android DownloadListener / Electron will-download) can save it to the
//     system Downloads folder.
import { NextRequest, NextResponse } from 'next/server'
import { guard } from '@/lib/rate-limit'
import { fetchVerifyCertificate } from '@/lib/verify-cert'
import { buildCertificatePdfUrl } from '@/lib/certificate-pdf'
// v2.143 (AW): o DESENHO da moldura é escolhido pelo admin NA PLATAFORMA
// (site_settings.certificate_design) — lido aqui directamente da BD.
import { db } from '@/lib/server-db'
import { certDesignOf } from '@/lib/cert-designs'

export const dynamic = 'force-dynamic'

/** Desenho activo da plataforma (best-effort — falha = omissão «aurora»). */
async function platformCertDesign(): Promise<string | null> {
  try {
    const r = await db().from('site_settings').select('value').eq('key', 'certificate_design').maybeSingle()
    const v = (r.data as unknown as { value?: unknown } | null)?.value
    return v == null ? null : String(v)
  } catch { return null }
}

export async function GET(req: NextRequest) {
  const limited = guard(req, 'cert-pdf', 20, 60_000)
  if (limited) return limited
  const serial = (req.nextUrl.searchParams.get('serial') || '').trim()
  const kind = req.nextUrl.searchParams.get('kind') === 'path' ? 'path' : 'course'
  const lang = req.nextUrl.searchParams.get('lang') || 'pt'
  if (!serial) return NextResponse.json({ error: 'Indique o código do certificado' }, { status: 400 })

  const cert = await fetchVerifyCertificate(serial)
  if (!cert || cert.kind !== kind) {
    return NextResponse.json({ error: 'Certificado não encontrado' }, { status: 404 })
  }
  try {
    const origin = req.nextUrl.origin
    const dataUrl = await buildCertificatePdfUrl({
      kind: cert.kind,
      serial: cert.serial,
      issuedStr: new Date(cert.issued_at).toLocaleDateString('pt-PT', { day: '2-digit', month: 'short', year: 'numeric' }),
      student: cert.student,
      course: cert.course,
      category: cert.category ?? null,
      motifOverride: cert.certificate_motif ?? null,
      workload: cert.workload ?? null,
      finalGrade: cert.final_grade ?? null,
      instructor: cert.instructor ?? null,
      signatoryName: cert.signatory?.name ?? null,
      signatoryRole: cert.signatory?.role_title ?? null,
      verifyUrl: `${origin}/verify/${encodeURIComponent(cert.serial)}`,
      assetBase: origin,
      lang,
      design: certDesignOf(await platformCertDesign()),
    })
    const bytes = Buffer.from(dataUrl.slice(dataUrl.indexOf(',') + 1), 'base64')
    const safe = serial.replace(/[^A-Za-z0-9._-]/g, '_').slice(0, 60) || 'certificado'
    return new NextResponse(new Uint8Array(bytes), {
      headers: {
        'Content-Type': 'application/pdf',
        // attachment → o DownloadListener/DownloadManager apanha pelo nome
        'Content-Disposition': `attachment; filename="certificado-${safe}.pdf"`,
        'Cache-Control': 'no-store',
      },
    })
  } catch (e) {
    // v2.125.1: a falha fica nos LOGS do servidor (Vercel → Functions) — sem
    // isto um 500 genérico era indistinguível da causa real.
    console.error('[cert-pdf] geração falhou', e)
    return NextResponse.json({ error: 'Erro ao gerar o certificado' }, { status: 500 })
  }
}
