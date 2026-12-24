// Carsai Academy — v2.90: extracção de texto de ficheiros partilhada (PDF / DOCX / TXT / MD)
// Usada pela base de conhecimento (/api/knowledge, v2.18) e pela importação de
// programa com IA (/api/syllabus-import, v2.90). DOCX lido com mammoth
// (word/document.xml → texto); PDF com unpdf como antes.
import { extractText, getDocumentProxy } from 'unpdf'

export const MAX_FILE_BYTES = 8 * 1024 * 1024

export function isDocx(name: string, mime: string): boolean {
  return (
    mime === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
    name.toLowerCase().endsWith('.docx')
  )
}

export function isPdf(name: string, mime: string): boolean {
  return mime === 'application/pdf' || name.toLowerCase().endsWith('.pdf')
}

export async function extractFileText(name: string, mime: string, dataB64: string): Promise<{ text: string; error?: string }> {
  const clean = dataB64.includes(',') ? dataB64.split(',')[1] : dataB64
  const buf = Buffer.from(clean, 'base64')
  if (buf.length > MAX_FILE_BYTES) return { text: '', error: 'Ficheiro demasiado grande (máx. 8 MB)' }
  if (isPdf(name, mime)) {
    try {
      const pdf = await getDocumentProxy(new Uint8Array(buf))
      const { text } = await extractText(pdf, { mergePages: true })
      const stripped = String(text || '').replace(/\s+\n/g, '\n').trim()
      if (!stripped || stripped.length < 40) return { text: '', error: 'PDF sem texto extraível (provavelmente digitalizado)' }
      return { text: stripped }
    } catch (e) {
      return { text: '', error: e instanceof Error ? `Falha ao ler PDF: ${e.message}` : 'Falha ao ler PDF' }
    }
  }
  if (isDocx(name, mime)) {
    try {
      const mammoth = await import('mammoth')
      const res = await mammoth.extractRawText({ buffer: buf })
      const stripped = String(res.value || '').replace(/\s+\n/g, '\n').trim()
      if (!stripped || stripped.length < 40) return { text: '', error: 'DOCX sem texto extraível' }
      return { text: stripped }
    } catch (e) {
      return { text: '', error: e instanceof Error ? `Falha ao ler DOCX: ${e.message}` : 'Falha ao ler DOCX' }
    }
  }
  // txt / md / outros texto-plano
  return { text: buf.toString('utf-8').trim() }
}
