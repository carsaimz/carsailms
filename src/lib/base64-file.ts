// Carsai LMS — validação server-side de binários enviados como data URL/base64.
// Mantém os campos legados em base64, mas impede conteúdo activo, MIME falso,
// payloads arbitrariamente grandes e assinaturas incompatíveis.

export const MAX_IMAGE_BYTES = 4 * 1024 * 1024
export const MAX_DOCUMENT_BYTES = 8 * 1024 * 1024

const IMAGE_FIELDS = new Set([
  'avatar_base64', 'thumbnail_base64', 'cover_base64', 'logo_base64', 'photo_base64',
])

const BINARY_FIELDS = new Set([
  'pdf_base64', 'proof_base64', 'doc_base64', 'id_front_base64', 'id_back_base64', 'cert_base64', 'cv_base64', 'file_base64',
  'attachment_url',
])

const IMAGE_MIMES = new Set(['image/jpeg', 'image/png', 'image/gif', 'image/webp'])
const DOCUMENT_MIMES = new Set(['application/pdf', 'application/zip', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'])

type BinaryKind = 'image' | 'document'

type Validation = { ok: true; bytes: number; mime: string | null } | { ok: false; error: string; status: 400 | 413 }

function base64Part(value: string): { encoded: string; mime: string | null } | null {
  const raw = value.trim()
  if (raw.startsWith('data:')) {
    const match = raw.match(/^data:([^;,\s]+);base64,([\s\S]*)$/i)
    if (!match) return null
    return { mime: match[1].toLowerCase(), encoded: match[2] }
  }
  return { mime: null, encoded: raw }
}

function decodeStrict(encoded: string): Buffer | null {
  const compact = encoded.replace(/\s+/g, '')
  if (!compact || compact.length % 4 === 1 || !/^[A-Za-z0-9+/]*={0,2}$/.test(compact)) return null
  const buf = Buffer.from(compact, 'base64')
  const normalized = buf.toString('base64').replace(/=+$/, '')
  return buf.length && normalized === compact.replace(/=+$/, '') ? buf : null
}

function signatureMime(buf: Buffer): string | null {
  if (buf.subarray(0, 5).toString('ascii') === '%PDF-') return 'application/pdf'
  if (buf.length >= 8 && buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'image/png'
  if (buf.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) return 'image/jpeg'
  if (buf.subarray(0, 6).toString('ascii') === 'GIF87a' || buf.subarray(0, 6).toString('ascii') === 'GIF89a') return 'image/gif'
  if (buf.length >= 12 && buf.subarray(0, 4).toString('ascii') === 'RIFF' && buf.subarray(8, 12).toString('ascii') === 'WEBP') return 'image/webp'
  if (buf.length >= 4 && buf[0] === 0x50 && buf[1] === 0x4b && (buf[2] === 0x03 || buf[2] === 0x05 || buf[2] === 0x07) && (buf[3] === 0x04 || buf[3] === 0x06 || buf[3] === 0x08)) return 'application/zip'
  return null
}

function kindForField(field: string): BinaryKind | null {
  if (IMAGE_FIELDS.has(field)) return 'image'
  if (BINARY_FIELDS.has(field)) return 'document'
  return null
}

export function validateBase64Field(field: string, value: unknown): Validation {
  if (value == null || value === '') return { ok: true, bytes: 0, mime: null }
  if (typeof value !== 'string') return { ok: false, error: `${field} inválido`, status: 400 }
  const kind = kindForField(field)
  if (!kind) return { ok: true, bytes: 0, mime: null }

  const parsed = base64Part(value)
  if (!parsed) return { ok: false, error: `${field}: data URL/base64 inválido`, status: 400 }
  const buf = decodeStrict(parsed.encoded)
  if (!buf) return { ok: false, error: `${field}: base64 inválido`, status: 400 }
  const max = kind === 'image' ? MAX_IMAGE_BYTES : MAX_DOCUMENT_BYTES
  if (buf.length > max) return { ok: false, error: `${field}: ficheiro demasiado grande (máx. ${max / (1024 * 1024)} MB)`, status: 413 }

  const detected = signatureMime(buf)
  if (!detected) return { ok: false, error: `${field}: assinatura do ficheiro não reconhecida`, status: 400 }
  if (kind === 'image' && !IMAGE_MIMES.has(detected)) return { ok: false, error: `${field}: apenas JPEG, PNG, GIF ou WebP são aceites`, status: 400 }
  if (field === 'pdf_base64' && detected !== 'application/pdf') return { ok: false, error: `${field}: apenas PDF é aceite`, status: 400 }
  if (kind === 'document' && !IMAGE_MIMES.has(detected) && !DOCUMENT_MIMES.has(detected)) return { ok: false, error: `${field}: formato de ficheiro não suportado`, status: 400 }
  if (parsed.mime && parsed.mime !== detected && !(parsed.mime === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' && detected === 'application/zip')) {
    return { ok: false, error: `${field}: MIME não corresponde ao conteúdo`, status: 400 }
  }
  return { ok: true, bytes: buf.length, mime: detected }
}

export function validateBinaryPayload(payload: Record<string, unknown> | undefined): Validation {
  if (!payload) return { ok: true, bytes: 0, mime: null }
  let total = 0
  for (const [field, value] of Object.entries(payload)) {
    if (!kindForField(field)) continue
    const result = validateBase64Field(field, value)
    if (!result.ok) return result
    total += result.bytes
  }
  // Um request pode conter vários anexos; limitar o agregado evita contornar o
  // limite por campo com um único POST.
  if (total > 12 * 1024 * 1024) return { ok: false, error: 'Payload binário demasiado grande (máx. 12 MB por pedido)', status: 413 }
  return { ok: true, bytes: total, mime: null }
}
