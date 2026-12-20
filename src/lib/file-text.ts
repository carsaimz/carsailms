// Carsai LMS — extracção segura de texto de ficheiros partilhada (PDF / DOCX / TXT / MD)
// Usada pela base de conhecimento (/api/knowledge) e pela importação de
// programa com IA (/api/syllabus-import). DOCX lido com mammoth;
// PDF com unpdf.
import { extractText, getDocumentProxy } from 'unpdf'

export const MAX_FILE_BYTES = 8 * 1024 * 1024
const MAX_BASE64_CHARS = Math.ceil(MAX_FILE_BYTES / 3) * 4 + 16

function extension(name: string): string {
  const clean = name.split(/[?#]/, 1)[0].toLowerCase()
  const dot = clean.lastIndexOf('.')
  return dot >= 0 ? clean.slice(dot) : ''
}

export function isDocx(name: string, mime: string): boolean {
  return (
    mime.toLowerCase() === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
    extension(name) === '.docx'
  )
}

export function isPdf(name: string, mime: string): boolean {
  return mime.toLowerCase() === 'application/pdf' || extension(name) === '.pdf'
}

function isPlainText(name: string, mime: string): boolean {
  const type = mime.toLowerCase().split(';', 1)[0].trim()
  return type === 'text/plain' || type === 'text/markdown' || type === 'text/x-markdown' || extension(name) === '.txt' || extension(name) === '.md' || extension(name) === '.markdown'
}

function decodeBase64(value: string): Buffer | { error: string } {
  const raw = value.trim()
  const comma = raw.indexOf(',')
  const encoded = comma >= 0 ? raw.slice(comma + 1) : raw
  const compact = encoded.replace(/\s+/g, '')
  if (!compact || compact.length > MAX_BASE64_CHARS || compact.length % 4 === 1 || !/^[A-Za-z0-9+/]*={0,2}$/.test(compact)) {
    return { error: 'Base64 inválido ou demasiado grande' }
  }
  const buf = Buffer.from(compact, 'base64')
  if (!buf.length || buf.length > MAX_FILE_BYTES) return { error: 'Ficheiro demasiado grande ou vazio (máx. 8 MB)' }
  // Buffer.from aceita alguns conteúdos truncados; a recodificação fecha essa lacuna.
  const normalized = buf.toString('base64').replace(/=+$/, '')
  if (normalized !== compact.replace(/=+$/, '')) return { error: 'Base64 inválido' }
  return buf
}

function hasPdfSignature(buf: Buffer): boolean {
  return buf.subarray(0, 5).toString('ascii') === '%PDF-'
}

function hasZipSignature(buf: Buffer): boolean {
  return buf.length >= 4 && buf[0] === 0x50 && buf[1] === 0x4b && (buf[2] === 0x03 || buf[2] === 0x05 || buf[2] === 0x07) && (buf[3] === 0x04 || buf[3] === 0x06 || buf[3] === 0x08)
}

function decodeUtf8(buf: Buffer): string | null {
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(buf)
  } catch {
    return null
  }
}

export async function extractFileText(name: string, mime: string, dataB64: string): Promise<{ text: string; error?: string }> {
  const decoded = decodeBase64(dataB64)
  if ('error' in decoded) return { text: '', error: decoded.error }
  const buf = decoded
  const kind = isPdf(name, mime) ? 'pdf' : isDocx(name, mime) ? 'docx' : isPlainText(name, mime) ? 'text' : ''

  if (!kind) return { text: '', error: 'Formato não suportado. Use PDF, DOCX, TXT ou MD' }
  if (kind === 'pdf' && !hasPdfSignature(buf)) return { text: '', error: 'PDF inválido: assinatura do ficheiro não corresponde ao formato' }
  if (kind === 'docx' && !hasZipSignature(buf)) return { text: '', error: 'DOCX inválido: assinatura do ficheiro não corresponde ao formato' }

  if (kind === 'pdf') {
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

  if (kind === 'docx') {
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

  const plain = decodeUtf8(buf)
  if (plain === null || plain.includes('\u0000')) return { text: '', error: 'Ficheiro de texto inválido ou binário' }
  const text = plain.trim()
  if (!text) return { text: '', error: 'Ficheiro de texto vazio' }
  return { text }
}
