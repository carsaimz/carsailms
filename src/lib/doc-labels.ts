// Carsai LMS — v2.102.0: RÓTULOS dos documentos (certificado/factura) por IDIOMA.
// PT: o dono pediu «ao clicar em baixar, deve pedir idioma e retornar certificado
//     traduzido, o mesmo vale para facturas». O PDF artesanal (WinAnsi/latin-1)
//     cobre 6 idiomas com escrita latina — árabe exigiria shaping + fonte árabe
//     embutida e chinês fontes CID (podem vir depois). Nomes próprios e títulos
//     de cursos mantêm o original; só os RÓTULOS fixos são traduzidos.
// v2.102: o dono pediu a FRASE contínua «Certifica-se de que [Nome] concluiu
//     com sucesso curso [Curso]» — o corpo antigo («pela conclusão de todas
//     as aulas…») saiu; certifiesThat abre a frase, o nome fica grande e
//     completedCourse/completedPath ligam ao nome do curso/trilha na caixa.
//     DE usa ordem «dass … hat» (verbo no fim); SW/AR/CH fazem o mesmo papel
//     nas cartas HTML (ver insert-i18n-v2102.py).
// EN: Fixed document labels per language for the hand-rolled PDF builders.
// v2.125.1: SEM «use client» — dados estáticos PARTILHADOS por cliente e
//     servidor (a rota /api/certificates/pdf importa-os via certificate-pdf).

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
  /** v2.102: abre a frase — «Certifica-se de que» */
  certifiesThat: string
  /** v2.102: liga o nome ao curso na caixa — «concluiu com sucesso o curso» */
  completedCourse: string
  /** v2.102: liga o nome à trilha na caixa */
  completedPath: string
  workload: string
  finalGrade: string
  issuedOn: string
  serial: string
  qrHint: string
  instructor: string
  footer: string
  /** v2.104: fórmula de encerramento formal (pedido do dono: textos mais
   *  formais e profissionais) — desenhada sob a carga horária/nota */
  closing: string
  /** cargo de reserva quando não há membro de direção (CEO a assinar) */
  dgRole: string
  /** marca de lugar quando falta o nome do formador */
  sigEmpty: string
}

// v2.104: REGISTO FORMAL (dono: «torne textos no certificado mais formal e
// profissional») — voz institucional («Certificamos que»), «com aproveitamento»
// (expressão clássica dos certificados lusófonos), fórmula de encerramento
// («E, para constar aos devidos fins…») e QR/footer em registo documental.
export const CERT_LABELS: Record<DocLang, CertLabels> = {
  pt: {
    title: 'CERTIFICADO',
    subtitleCourse: 'Certificado de Conclusão de Curso',
    subtitlePath: 'Certificado de Conclusão de Trilha de Aprendizagem',
    certifiesThat: 'Certificamos que',
    completedCourse: 'concluiu com aproveitamento o curso',
    completedPath: 'concluiu com aproveitamento a trilha de aprendizagem',
    workload: 'Carga horária',
    finalGrade: 'Nota final',
    issuedOn: 'Emitido em',
    serial: 'Serial',
    qrHint: 'A autenticidade deste documento pode ser confirmada através do código QR',
    instructor: 'Formador',
    footer: 'documento oficial · verificação digital',
    closing: 'E, para constar aos devidos fins, se lavrou o presente certificado.',
    dgRole: 'Diretor Geral',
    sigEmpty: '(assinatura)',
  },
  en: {
    title: 'CERTIFICATE',
    subtitleCourse: 'Course Completion Certificate',
    subtitlePath: 'Learning Path Completion Certificate',
    certifiesThat: 'This is to certify that',
    completedCourse: 'has successfully completed the course',
    completedPath: 'has successfully completed the learning path',
    workload: 'Workload',
    finalGrade: 'Final grade',
    issuedOn: 'Issued on',
    serial: 'Serial',
    qrHint: 'The authenticity of this document can be confirmed by scanning the QR code',
    instructor: 'Instructor',
    footer: 'official document · digital verification',
    closing: 'In witness whereof, this certificate has been duly issued.',
    dgRole: 'General Director',
    sigEmpty: '(signature)',
  },
  es: {
    title: 'CERTIFICADO',
    subtitleCourse: 'Certificado de finalización de curso',
    subtitlePath: 'Certificado de finalización de trayectoria',
    certifiesThat: 'Certificamos que',
    completedCourse: 'ha completado satisfactoriamente el curso',
    completedPath: 'ha completado satisfactoriamente la trayectoria de aprendizaje',
    workload: 'Carga horaria',
    finalGrade: 'Nota final',
    issuedOn: 'Emitido el',
    serial: 'Serie',
    qrHint: 'La autenticidad de este documento puede confirmarse mediante el código QR',
    instructor: 'Formador',
    footer: 'documento oficial · verificación digital',
    closing: 'Y para que así conste, se expide el presente certificado.',
    dgRole: 'Director General',
    sigEmpty: '(firma)',
  },
  fr: {
    title: 'CERTIFICAT',
    subtitleCourse: 'Certificat de fin de cours',
    subtitlePath: 'Certificat de fin de parcours',
    certifiesThat: 'Ce certificat atteste que',
    completedCourse: 'a validé avec succès le cours',
    completedPath: 'a validé avec succès le parcours d’apprentissage',
    workload: 'Charge horaire',
    finalGrade: 'Note finale',
    issuedOn: 'Délivré le',
    serial: 'Série',
    qrHint: 'L’authenticité de ce document peut être confirmée à l’aide du code QR',
    instructor: 'Formateur',
    footer: 'document officiel · vérification numérique',
    closing: 'En foi de quoi, le présent certificat est délivré pour valoir ce que de droit.',
    dgRole: 'Directeur Général',
    sigEmpty: '(signature)',
  },
  de: {
    title: 'ZERTIFIKAT',
    subtitleCourse: 'Kursabschluss-Zertifikat',
    subtitlePath: 'Abschlusszertifikat des Lernpfads',
    // ordem alemã: «dass» abre, o verbo «hat» fecha antes da caixa do curso
    certifiesThat: 'Hiermit wird bestätigt, dass',
    completedCourse: 'folgenden Kurs erfolgreich abgeschlossen hat:',
    completedPath: 'folgenden Lernpfad erfolgreich abgeschlossen hat:',
    workload: 'Zeitaufwand',
    finalGrade: 'Endnote',
    issuedOn: 'Ausgestellt am',
    serial: 'Seriennummer',
    qrHint: 'Die Echtheit dieses Dokuments kann durch Scannen des QR-Codes bestätigt werden',
    instructor: 'Trainer',
    footer: 'offizielles Dokument · digitale Verifizierung',
    closing: 'Zur Beglaubigung wurde dieses Zeugnis hiermit ausgestellt.',
    dgRole: 'Generaldirektor',
    sigEmpty: '(Unterschrift)',
  },
  sw: {
    title: 'CHETI',
    subtitleCourse: 'Cheti cha kumaliza kozi',
    subtitlePath: 'Cheti cha kumaliza njia ya kujifunza',
    certifiesThat: 'Imethibitishwa kuwa',
    completedCourse: 'amekamilisha kwa mafanikio kozi ifuatayo',
    completedPath: 'amekamilisha kwa mafanikio njia ifuatayo ya kujifunza',
    workload: 'Muda wa masomo',
    finalGrade: 'Alama ya mwisho',
    issuedOn: 'Imetolewa tarehe',
    serial: 'Namba ya mfululizo',
    qrHint: 'Uhalali wa hati hii unaweza kuthibitishwa kwa kutumia kode ya QR',
    instructor: 'Mfundishi',
    footer: 'hati rasmi · uthibitishaji wa kidijitali',
    closing: 'Na ili kudhibitisha hilo, cheti hiki kimetolewa rasmi.',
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
