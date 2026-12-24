// Carsai Academy — v2.147.0 (BI): LOGÓTIPO SEM FUNDO BRANCO.
// PT: os logótipos carregados (uploads em JPG ou PNG com caixa branca) ficavam
//     com um rectângulo branco à vista em crachás de fundo colorido e nos PDF.
//     Este módulo processa o logótipo NO NAVEGADOR: pixels quase brancos ficam
//     transparentes (chave cromática por distância ao branco, com feather
//     suave nas bordas para não serrar) e devolve um PNG data URL — ou um
//     AlphaImage pronto para o núcleo PDF (SMask). Sem DOM (testes/server)
//     devolve null e o chamador usa o socorro actual (JPEG achatado/iniciais).
// EN: white-background logos get chroma-keyed to transparency in the browser;
//     returns a PNG data URL (HTML cards) or an AlphaImage for the PDF core.
import { loadImageWithAlpha, type AlphaImage } from './pdf-core.ts'

/** Chave cromática do branco num data URL de imagem → PNG transparente. */
export async function transparentLogoDataUrl(b64: string | null | undefined): Promise<string | null> {
  if (!b64 || typeof document === 'undefined' || typeof Image === 'undefined') return null
  try {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    if (!b64.startsWith('data:')) img.src = `data:image/png;base64,${b64}`
    else img.src = b64
    await new Promise<void>((res, rej) => {
      img.onload = () => res()
      img.onerror = () => rej(new Error('logo img'))
    })
    const cv = document.createElement('canvas')
    cv.width = img.naturalWidth
    cv.height = img.naturalHeight
    const ctx = cv.getContext('2d', { willReadFrequently: true })
    if (!ctx) return null
    ctx.drawImage(img, 0, 0)
    const px = ctx.getImageData(0, 0, cv.width, cv.height)
    const d = px.data
    for (let i = 0; i < d.length; i += 4) {
      // distância ao branco: <14 → transparente; 14–48 → feather progressivo
      const dr = 255 - d[i], dg = 255 - d[i + 1], db = 255 - d[i + 2]
      const dist = Math.sqrt(dr * dr + dg * dg + db * db)
      if (dist < 14) d[i + 3] = 0
      else if (dist < 48) d[i + 3] = Math.round(d[i + 3] * ((dist - 14) / 34))
    }
    ctx.putImageData(px, 0, 0)
    return cv.toDataURL('image/png')
  } catch {
    return null // socorro: o original (com fundo) ainda é melhor que nada
  }
}

/** AlphaImage do logótipo (com fundo branco removido) para o PDF — null fora
 *  do navegador ou se o processamento falhar (o chamador cai no JPEG). */
export async function logoAlphaImage(b64: string | null | undefined): Promise<AlphaImage | null> {
  const url = await transparentLogoDataUrl(b64)
  if (!url) return null
  try {
    return await loadImageWithAlpha(url)
  } catch {
    return null
  }
}
