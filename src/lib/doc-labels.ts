// Carsai Academy — v2.102.0: RÓTULOS dos documentos (certificado/factura) por IDIOMA.
// PT: requisito: «ao clicar em baixar, deve pedir idioma e retornar certificado
//     traduzido, o mesmo vale para facturas». O PDF artesanal (WinAnsi/latin-1)
//     cobre 6 idiomas com escrita latina — árabe exigiria shaping + fonte árabe
//     embutida e chinês fontes CID (podem vir depois). Nomes próprios e títulos
//     de cursos mantêm o original; só os RÓTULOS fixos são traduzidos.
// v2.102: FRASE contínua «Certifica-se de que [Nome] concluiu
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
  /** v2.104: fórmula de encerramento formal (Requisito: textos mais
   *  formais e profissionais) — desenhada sob a carga horária/nota */
  closing: string
  /** cargo de reserva quando não há membro de direção (CEO a assinar) */
  dgRole: string
  /** marca de lugar quando falta o nome do formador */
  sigEmpty: string
}

// v2.104: REGISTO FORMAL (regra: «torne textos no certificado mais formal e
// profissional») — voz institucional («Certificamos que»), «com aproveitamento»
// (expressão clássica dos certificados lusófonos), fórmula de encerramento
// («E, para constar aos devidos fins…») e QR em registo documental (o rodapé
// das duas pontas foi REMOVIDO na v2.126 — pedido do produto).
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
    processedBy: 'Processado por Carsai Academy',
  },
  en: {
    docTitle: 'INVOICE', paid: 'PAID', client: 'CLIENT', details: 'DETAILS',
    type: 'Type', method: 'Method', reference: 'Reference',
    item: 'ITEM', value: 'AMOUNT', subtotal: 'Subtotal', total: 'TOTAL',
    processedBy: 'Processed by Carsai Academy',
  },
  es: {
    docTitle: 'FACTURA', paid: 'PAGADO', client: 'CLIENTE', details: 'DETALLES',
    type: 'Tipo', method: 'Método', reference: 'Referencia',
    item: 'ARTÍCULO', value: 'IMPORTE', subtotal: 'Subtotal', total: 'TOTAL',
    processedBy: 'Procesado por Carsai Academy',
  },
  fr: {
    docTitle: 'FACTURE', paid: 'PAYÉ', client: 'CLIENT', details: 'DÉTAILS',
    type: 'Type', method: 'Méthode', reference: 'Référence',
    item: 'ARTICLE', value: 'MONTANT', subtotal: 'Sous-total', total: 'TOTAL',
    processedBy: 'Traité par Carsai Academy',
  },
  de: {
    docTitle: 'RECHNUNG', paid: 'BEZAHLT', client: 'KUNDE', details: 'DETAILS',
    type: 'Art', method: 'Methode', reference: 'Referenz',
    item: 'POSITION', value: 'BETRAG', subtotal: 'Zwischensumme', total: 'GESAMT',
    processedBy: 'Verarbeitet von Carsai Academy',
  },
  sw: {
    docTitle: 'ANKARA', paid: 'IMELIPWA', client: 'MLIPAJI', details: 'MAELEZO',
    type: 'Aina', method: 'Njia', reference: 'Rejea',
    item: 'KITU', value: 'KIASI', subtotal: 'Jumla ndogo', total: 'JUMLA',
    processedBy: 'Imechakatwa na Carsai Academy',
  },
}

// ── HISTÓRICO ESCOLAR (v2.144) ────────────────────────────────────────────
// Documento do próprio membro (rota autenticada) — lista cursos, estado,
// nota final e certificados emitidos. Mesmos 6 idiomas latinos dos outros
// documentos (ar/zh caem para pt — ver toDocLang).
export interface TranscriptLabels {
  title: string
  docNo: string
  issuedOn: string
  student: string
  email: string
  memberSince: string
  memberNo: string
  colCourse: string
  colStatus: string
  colGrade: string
  colCert: string
  colIssued: string
  completed: string
  inProgress: string
  summary: string
  completedN: string
  inProgressN: string
  certsN: string
  noCourses: string
  contOf: string
  docNote: string
  qrHint: string
  page: string
}

export const TRANSCRIPT_LABELS: Record<DocLang, TranscriptLabels> = {
  pt: {
    title: 'HISTORICO ESCOLAR', docNo: 'Documento n.º', issuedOn: 'Emitido em',
    student: 'Nome', email: 'Email', memberSince: 'Membro desde', memberNo: 'N.º de membro',
    colCourse: 'CURSO', colStatus: 'ESTADO', colGrade: 'NOTA', colCert: 'CERTIFICADO', colIssued: 'EMITIDO',
    completed: 'Concluido', inProgress: 'Em curso',
    summary: 'RESUMO', completedN: 'Cursos concluidos', inProgressN: 'Em curso', certsN: 'Certificados emitidos',
    noCourses: 'Sem inscricoes registadas ate a data.',
    contOf: 'continuacao', docNote: 'Documento gerado automaticamente pela plataforma Carsai Academy. A autenticidade das notas pode ser confirmada pelos seriais dos certificados em /verify.',
    qrHint: 'Perfil publico', page: 'Pagina',
  },
  en: {
    title: 'ACADEMIC TRANSCRIPT', docNo: 'Document no.', issuedOn: 'Issued on',
    student: 'Name', email: 'Email', memberSince: 'Member since', memberNo: 'Member no.',
    colCourse: 'COURSE', colStatus: 'STATUS', colGrade: 'GRADE', colCert: 'CERTIFICATE', colIssued: 'ISSUED',
    completed: 'Completed', inProgress: 'In progress',
    summary: 'SUMMARY', completedN: 'Completed courses', inProgressN: 'In progress', certsN: 'Certificates issued',
    noCourses: 'No enrolments recorded to date.',
    contOf: 'continued', docNote: 'Document generated automatically by the Carsai Academy platform. Grades can be confirmed through the certificate serials at /verify.',
    qrHint: 'Public profile', page: 'Page',
  },
  es: {
    title: 'HISTORIAL ACADEMICO', docNo: 'Documento n.º', issuedOn: 'Emitido el',
    student: 'Nombre', email: 'Email', memberSince: 'Miembro desde', memberNo: 'N.º de miembro',
    colCourse: 'CURSO', colStatus: 'ESTADO', colGrade: 'NOTA', colCert: 'CERTIFICADO', colIssued: 'EMITIDO',
    completed: 'Completado', inProgress: 'En curso',
    summary: 'RESUMEN', completedN: 'Cursos completados', inProgressN: 'En curso', certsN: 'Certificados emitidos',
    noCourses: 'Sin inscripciones registradas hasta la fecha.',
    contOf: 'continuación', docNote: 'Documento generado automáticamente por la plataforma Carsai Academy. Las notas pueden confirmarse mediante los seriales de los certificados en /verify.',
    qrHint: 'Perfil público', page: 'Página',
  },
  fr: {
    title: 'RELEVE ACADEMIQUE', docNo: 'Document n°', issuedOn: 'Émis le',
    student: 'Nom', email: 'Email', memberSince: 'Membre depuis', memberNo: 'N° de membre',
    colCourse: 'COURS', colStatus: 'STATUT', colGrade: 'NOTE', colCert: 'CERTIFICAT', colIssued: 'ÉMIS',
    completed: 'Terminé', inProgress: 'En cours',
    summary: 'RÉSUMÉ', completedN: 'Cours terminés', inProgressN: 'En cours', certsN: 'Certificats émis',
    noCourses: 'Aucune inscription enregistrée à ce jour.',
    contOf: 'suite', docNote: 'Document généré automatiquement par la plateforme Carsai Academy. Les notes peuvent être confirmées via les numéros de série des certificats sur /verify.',
    qrHint: 'Profil public', page: 'Page',
  },
  de: {
    title: 'LEISTUNGSNACHWEIS', docNo: 'Dokument Nr.', issuedOn: 'Ausgestellt am',
    student: 'Name', email: 'E-Mail', memberSince: 'Mitglied seit', memberNo: 'Mitgl.-Nr.',
    colCourse: 'KURS', colStatus: 'STATUS', colGrade: 'NOTE', colCert: 'ZERTIFIKAT', colIssued: 'ERTEILT',
    completed: 'Abgeschlossen', inProgress: 'Laufend',
    summary: 'ÜBERSICHT', completedN: 'Abgeschlossene Kurse', inProgressN: 'Laufend', certsN: 'Ausgestellte Zertifikate',
    noCourses: 'Keine Einschreibungen erfasst.',
    contOf: 'Fortsetzung', docNote: 'Automatisch von der Plattform Carsai Academy erstellt. Noten können über die Zertifikatsserien auf /verify bestätigt werden.',
    qrHint: 'Öffentliches Profil', page: 'Seite',
  },
  sw: {
    title: 'REKODI YA MASOMO', docNo: 'Namba ya hati', issuedOn: 'Imetolewa',
    student: 'Jina', email: 'Barua pepe', memberSince: 'Mwanachama tangu', memberNo: 'Namba ya mwanachama',
    colCourse: 'KOZI', colStatus: 'HALI', colGrade: 'ALAMA', colCert: 'CHETI', colIssued: 'IMEOLEWA',
    completed: 'Imekamilika', inProgress: 'Inaendelea',
    summary: 'MUHTASARI', completedN: 'Kozi zilizokamilika', inProgressN: 'Inaendelea', certsN: 'Vyeti vilivyotolewa',
    noCourses: 'Hakuna usajili uliorekodiwa hadi sasa.',
    contOf: 'endelezo', docNote: 'Hati imezalishwa kiotomatiki na jukwaa la Carsai Academy. Alama zinaweza kuthibitishwa kupitia namba za cheti kwenye /verify.',
    qrHint: 'Wasifu wa umma', page: 'Ukurasa',
  },
}
