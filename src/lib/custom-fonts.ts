// Carsai Academy — v2.80.0: fontes PERSONALIZADAS do utilizador.
// Port das lógicas do gestor de fontes do carsaimz/xcoder (pedido do produto:
// "pegasse fontes e seu layout de seleção, incluindo lógicas") adaptadas à web:
//   xcoder: ficheiro .ttf/.otf/.woff → DATA_STORAGE/fonts + internalUri + CSS
//           @font-face editável + localStorage('custom_fonts') + delete com
//           restauro dos alvos que usavam a fonte.
//   aqui:   ficheiro → IndexedDB (blob persistente) → @font-face com blob URL
//           injetado num <style>; registo rápido no localStorage; delete remove
//           o blob + o CSS; o chamador trata do restauro dos alvos (site/editores).
'use client'

export interface CustomFontMeta {
  id: string // slug estável (usado em data-attributes e localStorage das escolhas)
  name: string // nome apresentado e usado no font-family do @font-face
}

const REG_KEY = 'carsai_custom_fonts'
const DB_NAME = 'carsai-lms-fonts'
const STORE = 'fonts'
const STYLE_ID = 'carsai-custom-fonts-style'
const ALLOWED = ['ttf', 'otf', 'woff', 'woff2']

function readReg(): CustomFontMeta[] {
  try {
    const raw = localStorage.getItem(REG_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function writeReg(reg: CustomFontMeta[]) {
  localStorage.setItem(REG_KEY, JSON.stringify(reg))
}

/** Lista síncrona (localStorage) — para renderizar sem esperar pela IndexedDB. */
export function listCustomFonts(): CustomFontMeta[] {
  return readReg()
}

export function findCustomFont(idOrName: string): CustomFontMeta | undefined {
  const reg = readReg()
  return reg.find((f) => f.id === idOrName || f.name === idOrName)
}

export function isAllowedFontFile(file: File): boolean {
  const ext = (file.name.split('.').pop() || '').toLowerCase()
  return ALLOWED.includes(ext)
}

/** slug estável a partir do nome; colisões recebem sufixo -2, -3… (como o ensureUniqueSlug do LMS) */
export function slugify(name: string): string {
  const base = (name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'fonte').slice(0, 40)
  const reg = readReg()
  if (!reg.some((f) => f.id === base)) return base
  let n = 2
  while (reg.some((f) => f.id === `${base}-${n}`)) n++
  return `${base}-${n}`
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1)
    req.onupgradeneeded = () => {
      if (!req.result.objectStoreNames.contains(STORE)) req.result.createObjectStore(STORE, { keyPath: 'id' })
    }
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
}

function injectFontFace(id: string, name: string, url: string, format: string) {
  let style = document.getElementById(STYLE_ID) as HTMLStyleElement | null
  if (!style) {
    style = document.createElement('style')
    style.id = STYLE_ID
    document.head.appendChild(style)
  }
  // substituir bloco anterior da mesma fonte (re-add) ou acrescentar
  const re = new RegExp(`@font-face\\s*\\{[^}]*--carsai-cf:${id}[^}]*\\}\\n?`, 'g')
  style.textContent = (style.textContent || '').replace(re, '')
  style.textContent += `@font-face { --carsai-cf: ${id}; font-family: '${name.replace(/'/g, "\\'")}'; src: url(${url}) format('${format}'); font-weight: 100 900; font-style: normal; font-display: swap; }\n`
  if (document.fonts?.load) document.fonts.load(`16px '${name.replace(/'/g, "\\'")}'`).catch(() => {})
}

function formatFor(file: File): string {
  const ext = (file.name.split('.').pop() || '').toLowerCase()
  if (ext === 'woff2') return 'woff2'
  if (ext === 'woff') return 'woff'
  return 'truetype'
}

/** Adiciona uma fonte personalizada: valida, guarda o blob na IndexedDB,
 *  injeta o @font-face imediatamente e atualiza o registo. */
export async function addCustomFont(name: string, file: File): Promise<CustomFontMeta> {
  const clean = name.trim().replace(/\s+/g, ' ').slice(0, 40)
  if (!clean) throw new Error('empty-name')
  const reg = readReg()
  if (reg.some((f) => f.name.toLowerCase() === clean.toLowerCase())) throw new Error('exists')
  const id = slugify(clean)
  const format = formatFor(file)
  const db = await openDb()
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite')
    tx.objectStore(STORE).put({ id, name: clean, blob: file, format })
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error)
  })
  const url = URL.createObjectURL(file)
  injectFontFace(id, clean, url, format)
  const meta = { id, name: clean }
  reg.push(meta)
  writeReg(reg)
  return meta
}

/** Remove a fonte (blob + registo). Devolve o nome removido. O RESTAURO dos
 *  alvos que a usavam é feito pelo chamador (appearance-screen), como no xcoder. */
export async function deleteCustomFont(id: string): Promise<string> {
  const reg = readReg()
  const meta = reg.find((f) => f.id === id)
  if (!meta) throw new Error('not-found')
  const db = await openDb()
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite')
    tx.objectStore(STORE).delete(id)
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error)
  })
  writeReg(reg.filter((f) => f.id !== id))
  return meta.name
}

/** No arranque: injeta o @font-face de TODAS as fontes personalizadas guardadas. */
export async function ensureCustomFonts(): Promise<void> {
  if (typeof window === 'undefined' || !window.indexedDB) return
  const reg = readReg()
  if (!reg.length) return
  const db = await openDb()
  const rows = await new Promise<{ id: string; name: string; blob: Blob; format: string }[]>((resolve, reject) => {
    const tx = db.transaction(STORE, 'readonly')
    const req = tx.objectStore(STORE).getAll()
    req.onsuccess = () => resolve(req.result || [])
    req.onerror = () => reject(req.error)
  })
  for (const row of rows) {
    if (!reg.some((f) => f.id === row.id)) continue // registo órfão — ignora
    injectFontFace(row.id, row.name, URL.createObjectURL(row.blob), row.format || 'truetype')
  }
}
