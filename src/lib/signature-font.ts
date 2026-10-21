// GERADO por scripts/signature-font-v2100.py (v2.100.0) — NÃO editar à mão.
// Dancing Script (OFL) instância wght=500, subset latino — métricas em unidades PDF (1000/em).
// Usado por src/lib/certificate-pdf.ts para EMBUTIR a fonte (/FontFile2) e desenhar
// nomes de assinatura com aspecto manuscrito (pedido do produto).
export const SIGNATURE_FONT = {
  name: 'DancingScript-Medium',
  file: '/fonts/signature.ttf',
  ascent: 920,
  descent: -280,
  capHeight: 720,
  italicAngle: 0,
  bbox: [-194, -291, 1328, 1095],
  // larguras para bytes WinAnsi 32..255 (índice 0 = byte 32)
  widths: [260, 272, 253, 685, 542, 712, 635, 135, 270, 284, 399, 419, 203, 492, 223, 338, 640, 374, 572, 521, 488, 493, 571, 415, 538, 577, 228, 225, 316, 508, 328, 445, 593, 605, 622, 546, 664, 510, 495, 564, 632, 474, 421, 606, 583, 777, 651, 634, 538, 705, 590, 546, 507, 721, 644, 922, 677, 679, 647, 408, 575, 426, 205, 859, 129, 439, 399, 326, 479, 336, 318, 394, 482, 242, 221, 451, 239, 651, 468, 367, 398, 406, 353, 347, 286, 439, 408, 622, 422, 393, 322, 275, 271, 271, 449, 556, 556, 556, 556, 556, 556, 556, 556, 556, 556, 556, 546, 556, 556, 556, 647, 556, 556, 556, 556, 556, 556, 556, 556, 556, 556, 556, 347, 556, 556, 556, 322, 679, 260, 275, 411, 664, 710, 829, 272, 425, 236, 601, 392, 451, 670, 485, 601, 409, 274, 461, 369, 308, 130, 595, 658, 220, 222, 276, 289, 467, 657, 713, 701, 422, 605, 605, 605, 605, 605, 605, 761, 546, 510, 510, 510, 510, 474, 474, 474, 474, 665, 651, 634, 634, 634, 634, 634, 386, 633, 721, 721, 721, 721, 679, 520, 442, 439, 439, 439, 439, 439, 439, 547, 326, 336, 336, 336, 336, 242, 237, 250, 237, 478, 468, 367, 367, 367, 367, 363, 470, 366, 439, 439, 439, 439, 393, 399, 393],
} as const

/** Largura (pt) de um texto na fonte de assinatura ao tamanho `size`. */
export function signatureTextWidth(s: string, size: number): number {
  let total = 0
  for (let i = 0; i < s.length; i++) {
    const b = s.charCodeAt(i)
    if (b >= 32 && b <= 255) total += SIGNATURE_FONT.widths[b - 32]
    else total += 556
  }
  return (total / 1000) * size
}
