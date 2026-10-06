// Carsai LMS — v2.101.0: RÓTULOS dos documentos (certificado/factura) por IDIOMA.
// PT: o dono pediu «ao clicar em baixar, deve pedir idioma e retornar certificado
//     traduzido, o mesmo vale para facturas». O PDF artesanal (WinAnsi/latin-1)
//     cobre 6 idiomas com escrita latina — árabe exigiria shaping + fonte árabe
//     embutida e chinês fontes CID (podem vir depois). Nomes próprios e títulos
//     de cursos mantêm o original; só os RÓTULOS fixos são traduzidos.
// EN: Fixed document labels per language for the hand-rolled PDF builders.
'use client'

export type DocLang = 'pt' | 'en' | 'es' | 'fr' | 'de' | 'sw'

export const DOC_LANGS: DocLang[] = ['pt', 'en', 'es', 'fr', 'de', 'sw']

/** Nome nativo (nunca traduzido — é assim que cada idioma se mostra a si mesmo). */
export const DOC_LANG_NATIVE: Record<DocLang, string> = {
  pt: 'Português',
  en: 'English',
  es: 'Español',
  fr: 'Français',
  de: 'Deutsch',
  sw: 'Kiswahili',
}

/** Idioma da interface → idioma do documento (fallback pt para ar/zh). */
export function toDocLang(lang: string | null | undefined): DocLang {
  return (DOC_LANGS as string[]).includes(lang || '') ? (lang as DocLang) : 'pt'
}

// ── CERTIFICADO ───────────────────────────────────────────────────────────
export interface CertLabels {
  /** palavra grande do título — traduzida (CERTIFICADO/CERTIFICATE/…) */
  title: string
  subtitleCourse: string
  subtitlePath: string
  awardedTo: string
  bodyCourse: string
  bodyPath: string
  workload: string
  finalGrade: string
  issuedOn: string
  serial: string
  qrHint: string
  instructor: string
  footer: string
  /** cargo de reserva quando não há membro de direção (CEO a assinar) */
  dgRole: string
  /** marca de lugar quando falta o nome do formador */
  sigEmpty: string
}

export const CERT_LABELS: Record<DocLang, CertLabels> = {
  pt: {
    title: 'CERTIFICADO',
    subtitleCourse: 'Certificado de conclusão de curso',
    subtitlePath: 'Certificado de conclusão de trilha',
    awardedTo: 'Concede-se a',
    bodyCourse: 'pela conclusão de todas as aulas do curso, com conclusão verificada pela plataforma.',
    bodyPath: 'pela conclusão de todas as aulas da trilha de aprendizagem, com conclusão verificada pela plataforma.',
    workload: 'Carga horária',
    finalGrade: 'Nota final',
    issuedOn: 'Emitido em',
    serial: 'Serial',
    qrHint: 'Leia o código QR para verificar a autenticidade',
    instructor: 'Formador',
    footer: 'certificado verificável',
    dgRole: 'Diretor Geral',
    sigEmpty: '(assinatura)',
  },
  en: {
    title: 'CERTIFICATE',
    subtitleCourse: 'Course Completion Certificate',
    subtitlePath: 'Learning Path Completion Certificate',
    awardedTo: 'This certificate is awarded to',
    bodyCourse: 'for completing all lessons of the course, with completion verified by the platform.',
    bodyPath: 'for completing all lessons of the learning path, with completion verified by the platform.',
    workload: 'Workload',
    finalGrade: 'Final grade',
    issuedOn: 'Issued on',
    serial: 'Serial',
    qrHint: 'Scan the QR code to verify authenticity',
    instructor: 'Instructor',
    footer: 'verifiable certificate',
    dgRole: 'General Director',
    sigEmpty: '(signature)',
  },
  es: {
    title: 'CERTIFICADO',
    subtitleCourse: 'Certificado de finalización de curso',
    subtitlePath: 'Certificado de finalización de trayectoria',
    awardedTo: 'Se concede a',
    bodyCourse: 'por completar todas las lecciones del curso, con finalización verificada por la plataforma.',
    bodyPath: 'por completar todas las lecciones de la trayectoria de aprendizaje, con finalización verificada por la plataforma.',
    workload: 'Carga horaria',
    finalGrade: 'Nota final',
    issuedOn: 'Emitido el',
    serial: 'Serie',
    qrHint: 'Escanea el código QR para verificar la autenticidad',
    instructor: 'Formador',
    footer: 'certificado verificable',
    dgRole: 'Director General',
    sigEmpty: '(firma)',
  },
  fr: {
    title: 'CERTIFICAT',
    subtitleCourse: 'Certificat de fin de cours',
    subtitlePath: 'Certificat de fin de parcours',
    awardedTo: 'Décerné à',
    bodyCourse: 'pour avoir suivi toutes les leçons du cours, achèvement vérifié par la plateforme.',
    bodyPath: 'pour avoir suivi toutes les leçons du parcours d’apprentissage, achèvement vérifié par la plateforme.',
    workload: 'Charge horaire',
    finalGrade: 'Note finale',
    issuedOn: 'Délivré le',
    serial: 'Série',
    qrHint: 'Scannez le code QR pour vérifier l’authenticité',
    instructor: 'Formateur',
    footer: 'certificat vérifiable',
    dgRole: 'Directeur Général',
    sigEmpty: '(signature)',
  },
  de: {
    title: 'ZERTIFIKAT',
    subtitleCourse: 'Kursabschluss-Zertifikat',
    subtitlePath: 'Abschlusszertifikat des Lernpfads',
    awardedTo: 'Wird verliehen an',
    bodyCourse: 'für den Abschluss aller Kurseinheiten, bestätigt von der Plattform.',
    bodyPath: 'für den Abschluss aller Einheiten des Lernpfads, bestätigt von der Plattform.',
    workload: 'Zeitaufwand',
    finalGrade: 'Endnote',
    issuedOn: 'Ausgestellt am',
    serial: 'Seriennummer',
    qrHint: 'QR-Code scannen, um die Echtheit zu prüfen',
    instructor: 'Trainer',
    footer: 'prüfbares Zertifikat',
    dgRole: 'Generaldirektor',
    sigEmpty: '(Unterschrift)',
  },
  sw: {
    title: 'CHETI',
    subtitleCourse: 'Cheti cha kumaliza kozi',
    subtitlePath: 'Cheti cha kumaliza njia ya kujifunza',
    awardedTo: 'Imetunukiwa kwa',
    bodyCourse: 'kwa kukamilisha masomo yote ya kozi, ukamilishaji umethibitishwa na jukwaa.',
    bodyPath: 'kwa kukamilisha masomo yote ya njia ya kujifunza, ukamilishaji umethibitishwa na jukwaa.',
    workload: 'Muda wa masomo',
    finalGrade: 'Alama ya mwisho',
    issuedOn: 'Imetolewa tarehe',
    serial: 'Namba ya mfululizo',
    qrHint: 'Soma msimbo wa QR kuthibitisha uhalali',
    instructor: 'Mfundishi',
    footer: 'cheti kinachothibitishwa',
    dgRole: 'Mkurugenzi Mkuu',
    sigEmpty: '(sahihi)',
  },
}

// ── FACTURA ───────────────────────────────────────────────────────────────
export interface InvoiceLabels {
  /** título do documento — o código aplica o espaçamento «F A C T U R A» */
  docTitle: string
  paid: string
  client: string
  details: string
  type: string
  method: string
  reference: string
  item: string
  value: string
  subtotal: string
  total: string
  processedBy: string
}

export const INVOICE_LABELS: Record<DocLang, InvoiceLabels> = {
  pt: {
    docTitle: 'FACTURA', paid: 'PAGO', client: 'CLIENTE', details: 'DETALHES',
    type: 'Tipo', method: 'Metodo', reference: 'Referencia',
    item: 'ITEM', value: 'VALOR', subtotal: 'Subtotal', total: 'TOTAL',
    processedBy: 'Processado por Carsai LMS',
  },
  en: {
    docTitle: 'INVOICE', paid: 'PAID', client: 'CLIENT', details: 'DETAILS',
    type: 'Type', method: 'Method', reference: 'Reference',
    item: 'ITEM', value: 'AMOUNT', subtotal: 'Subtotal', total: 'TOTAL',
    processedBy: 'Processed by Carsai LMS',
  },
  es: {
    docTitle: 'FACTURA', paid: 'PAGADO', client: 'CLIENTE', details: 'DETALLES',
    type: 'Tipo', method: 'Método', reference: 'Referencia',
    item: 'ARTÍCULO', value: 'IMPORTE', subtotal: 'Subtotal', total: 'TOTAL',
    processedBy: 'Procesado por Carsai LMS',
  },
  fr: {
    docTitle: 'FACTURE', paid: 'PAYÉ', client: 'CLIENT', details: 'DÉTAILS',
    type: 'Type', method: 'Méthode', reference: 'Référence',
    item: 'ARTICLE', value: 'MONTANT', subtotal: 'Sous-total', total: 'TOTAL',
    processedBy: 'Traité par Carsai LMS',
  },
  de: {
    docTitle: 'RECHNUNG', paid: 'BEZAHLT', client: 'KUNDE', details: 'DETAILS',
    type: 'Art', method: 'Methode', reference: 'Referenz',
    item: 'POSITION', value: 'BETRAG', subtotal: 'Zwischensumme', total: 'GESAMT',
    processedBy: 'Verarbeitet von Carsai LMS',
  },
  sw: {
    docTitle: 'ANKARA', paid: 'IMELIPWA', client: 'MLIPAJI', details: 'MAELEZO',
    type: 'Aina', method: 'Njia', reference: 'Rejea',
    item: 'KITU', value: 'KIASI', subtotal: 'Jumla ndogo', total: 'JUMLA',
    processedBy: 'Imechakatwa na Carsai LMS',
  },
}
