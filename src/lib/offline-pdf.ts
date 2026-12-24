// Carsai Academy — v2.91: PDFs offline (IndexedDB)
// Completa o modo de leitura offline (v2.72 guardou aulas de TEXTO em
// localStorage; agora os PDF das aulas ficam no IndexedDB — o localStorage
// não tem espaço para ficheiros). Limites honestos: máx. 10 PDFs no
// dispositivo e 30 MB por ficheiro; exceder o limite apaga os mais antigos.
// Sem dependências — wrapper mínimo de IndexedDB.

export interface OfflinePdf {
  id: string
  course: string
  title: string
  pdf: string // data-URL (mesmo formato de lessons.pdf_base64)
  size: number // bytes aproximados do PDF
  savedAt: number
}

const DB_NAME = 'carsai-offline-db'
const STORE = 'pdfs'
export const MAX_PDFS = 10
export const MAX_PDF_BYTES = 30 * 1024 * 1024

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1)
    req.onupgradeneeded = () => {
      const db = req.result
      if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE, { keyPath: 'id' })
    }
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error || new Error('IndexedDB indisponível'))
  })
}

function txDone(tx: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error || new Error('IndexedDB falhou'))
  })
}

/** Tamanho aproximado (bytes) dum data-URL base64. */
export function base64Bytes(dataUrl: string): number {
  const b64 = dataUrl.includes(',') ? dataUrl.slice(dataUrl.indexOf(',') + 1) : dataUrl
  return Math.floor((b64.length * 3) / 4)
}

export async function listOfflinePdfs(): Promise<OfflinePdf[]> {
  try {
    const db = await openDb()
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, 'readonly')
      const req = tx.objectStore(STORE).getAll()
      req.onsuccess = () => resolve(((req.result || []) as OfflinePdf[]).sort((a, b) => b.savedAt - a.savedAt))
      req.onerror = () => reject(req.error)
    })
  } catch { return [] }
}

/** Guarda (ou substitui) um PDF; devolve false se for grande demais. */
export async function saveOfflinePdf(entry: OfflinePdf): Promise<boolean> {
  try {
    if (base64Bytes(entry.pdf) > MAX_PDF_BYTES) return false
    const list = await listOfflinePdfs()
    const db = await openDb()
    const keep = list.filter((l) => l.id !== entry.id).slice(0, MAX_PDFS - 1)
    const tx = db.transaction(STORE, 'readwrite')
    const st = tx.objectStore(STORE)
    for (const l of list) if (!keep.some((k) => k.id === l.id)) st.delete(l.id)
    st.put(entry)
    await txDone(tx)
    return true
  } catch { return false }
}

export async function removeOfflinePdf(id: string): Promise<void> {
  try {
    const db = await openDb()
    const tx = db.transaction(STORE, 'readwrite')
    tx.objectStore(STORE).delete(id)
    await txDone(tx)
  } catch { /* tolerante — remoção nunca bloqueia */ }
}

/** data-URL → blob: URL (para abrir o PDF guardado no leitor offline). */
export function pdfDataUrlToBlobUrl(dataUrl: string): string {
  const [meta, b64] = dataUrl.split(',')
  const mime = /:(.*?);/.exec(meta)?.[1] || 'application/pdf'
  const bin = atob(b64)
  const bytes = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i)
  return URL.createObjectURL(new Blob([bytes], { type: mime }))
}
