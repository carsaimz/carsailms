#!/usr/bin/env python3
# Carsai LMS v2.32 — chaves i18n novas:
#  · Saques (página do formador + gestão admin) → wd.*
#  · Fix: c.approve / c.reject usados desde a v2.31 e ausentes dos dicionários
# + substituições db.repairBtn/db.repairDone → v2.32
import re

NEW = {
"PT": """
  // v2.32 — Saques (métodos de pagamento + pedidos com aprovação do admin)
  'wd.nav': 'Saques', 'wd.navAdmin': 'Saques',
  'wd.title': 'Saques', 'wd.subtitle': 'Pede o levantamento dos teus ganhos líquidos por M-Pesa, e-Mola, mKesh ou transferência bancária — após aprovação do administrador.',
  'wd.available': 'Disponível para saque', 'wd.pendingSum': 'Em análise', 'wd.paidSum': 'Já sacado', 'wd.netTotal': 'Ganhos líquidos',
  'wd.cta': 'Pedir saque', 'wd.request': 'Pedir saque', 'wd.sendReq': 'Enviar pedido de saque',
  'wd.rulesTitle': 'Os teus ganhos já são líquidos',
  'wd.rulesBody': 'A comissão da plataforma (20% verificado · 25% não verificado · instituição: 10% instituição + 10% plataforma) é retirada antes do crédito — só vês e levantas a tua parte.',
  'wd.instCommission': 'Comissões da tua instituição (dono)',
  'wd.minHint': 'Montante mínimo: {min} MT · Disponível: {avail}',
  'wd.methods': 'Métodos de pagamento',
  'wd.methodsHint': 'Métodos automáticos (carteiras móveis) são processados mais depressa; manuais (banco) exigem transferência.',
  'wd.addMethod': 'Adicionar método', 'wd.kind': 'Tipo',
  'wd.kind_mpesa': 'M-Pesa', 'wd.kind_emola': 'e-Mola', 'wd.kind_mkesh': 'mKesh', 'wd.kind_bank': 'Transferência bancária', 'wd.kind_other': 'Outro',
  'wd.modeAuto': 'Auto', 'wd.modeManual': 'Manual',
  'wd.labelOpt': 'Etiqueta (opcional)', 'wd.labelPh': 'Ex.: M-Pesa pessoal',
  'wd.holder': 'Titular da conta', 'wd.holderPh': 'Ex.: Ana Macuácua',
  'wd.account': 'Número / IBAN', 'wd.accountPh': 'Ex.: 84 123 4567 ou NIB do banco',
  'wd.setDefault': 'Tornar predefinido', 'wd.isDefault': 'Predefinido',
  'wd.confirmDelMethod': 'Remover "{name}"?',
  'wd.noMethods': 'Ainda não tens métodos de pagamento — adiciona um para poder pedir saques.',
  'wd.needMethodData': 'Preenche o titular e o número da conta', 'wd.needMethodPick': 'Escolhe o método de pagamento', 'wd.needAmount': 'Indica o montante',
  'wd.sent': 'Pedido de saque enviado! Aguarda a aprovação do administrador.',
  'wd.history': 'Histórico de saques', 'wd.noWithdrawals': 'Ainda não pediste nenhum saque.',
  'wd.method': 'Método', 'wd.reference': 'Referência',
  'wd.stPending': 'Pendente', 'wd.stApproved': 'Aprovado', 'wd.stPaid': 'Pago', 'wd.stRejected': 'Recusado',
  'wd.payMethod': 'Método de pagamento', 'wd.noteOpt': 'Nota (opcional)', 'wd.notePh': 'Ex.: Prefiro receber até às 17h', 'wd.amount': 'Montante (MT)',
  'wd.netCol': 'Líquido',
  'wd.adminTitle': 'Saques', 'wd.adminSubtitle': 'Aprova, processa e paga os pedidos de saque dos formadores',
  'wd.user': 'Formador', 'wd.markPaid': 'Marcar como pago',
  'wd.rejectNotePh': 'Motivo da recusa (opcional)', 'wd.paidRefPh': 'Referência do pagamento (opcional)', 'wd.confirmNoNote': 'Enviar sem preencher?',
  'wd.reviewed': 'Decisão registada — o formador foi notificado.',
  'wd.pendingCount': 'Pedidos pendentes', 'wd.totalPaid': 'Total pago', 'wd.allTab': 'Todos', 'wd.noRequests': 'Sem pedidos de saque.',
  'wd.adminNote': 'Recusar devolve o valor ao saldo do formador; “Marcar como pago” fecha o pedido definitivamente.',
  // v2.32 — fix: chaves usadas pela moderação desde a v2.31
  'c.approve': 'Aprovar', 'c.reject': 'Recusar',
""",
"EN": """
  // v2.32 — Withdrawals (payment methods + admin-approved requests)
  'wd.nav': 'Withdrawals', 'wd.navAdmin': 'Withdrawals',
  'wd.title': 'Withdrawals', 'wd.subtitle': 'Request your net earnings by M-Pesa, e-Mola, mKesh or bank transfer — after admin approval.',
  'wd.available': 'Available to withdraw', 'wd.pendingSum': 'In review', 'wd.paidSum': 'Withdrawn', 'wd.netTotal': 'Net earnings',
  'wd.cta': 'Request withdrawal', 'wd.request': 'Request withdrawal', 'wd.sendReq': 'Send withdrawal request',
  'wd.rulesTitle': 'Your earnings are already net',
  'wd.rulesBody': 'The platform fee (20% verified · 25% unverified · institution: 10% institution + 10% platform) is deducted before credit — you only see and withdraw your share.',
  'wd.instCommission': 'Your institution commissions (owner)',
  'wd.minHint': 'Minimum: {min} MT · Available: {avail}',
  'wd.methods': 'Payment methods',
  'wd.methodsHint': 'Automatic methods (mobile wallets) are processed faster; manual (bank) ones require a transfer.',
  'wd.addMethod': 'Add method', 'wd.kind': 'Type',
  'wd.kind_mpesa': 'M-Pesa', 'wd.kind_emola': 'e-Mola', 'wd.kind_mkesh': 'mKesh', 'wd.kind_bank': 'Bank transfer', 'wd.kind_other': 'Other',
  'wd.modeAuto': 'Auto', 'wd.modeManual': 'Manual',
  'wd.labelOpt': 'Label (optional)', 'wd.labelPh': 'E.g.: Personal M-Pesa',
  'wd.holder': 'Account holder', 'wd.holderPh': 'E.g.: Ana Macuácua',
  'wd.account': 'Number / IBAN', 'wd.accountPh': 'E.g.: 84 123 4567 or bank NIB',
  'wd.setDefault': 'Make default', 'wd.isDefault': 'Default',
  'wd.confirmDelMethod': 'Remove "{name}"?',
  'wd.noMethods': "You don't have payment methods yet — add one to request withdrawals.",
  'wd.needMethodData': 'Fill in the holder and the account number', 'wd.needMethodPick': 'Choose the payment method', 'wd.needAmount': 'Enter the amount',
  'wd.sent': 'Withdrawal request sent! Wait for the admin approval.',
  'wd.history': 'Withdrawal history', 'wd.noWithdrawals': "You haven't requested any withdrawal yet.",
  'wd.method': 'Method', 'wd.reference': 'Reference',
  'wd.stPending': 'Pending', 'wd.stApproved': 'Approved', 'wd.stPaid': 'Paid', 'wd.stRejected': 'Rejected',
  'wd.payMethod': 'Payment method', 'wd.noteOpt': 'Note (optional)', 'wd.notePh': 'E.g.: I prefer to receive before 5 pm', 'wd.amount': 'Amount (MT)',
  'wd.netCol': 'Net',
  'wd.adminTitle': 'Withdrawals', 'wd.adminSubtitle': 'Approve, process and pay instructor withdrawal requests',
  'wd.user': 'Instructor', 'wd.markPaid': 'Mark as paid',
  'wd.rejectNotePh': 'Rejection reason (optional)', 'wd.paidRefPh': 'Payment reference (optional)', 'wd.confirmNoNote': 'Send without filling in?',
  'wd.reviewed': 'Decision saved — the instructor was notified.',
  'wd.pendingCount': 'Pending requests', 'wd.totalPaid': 'Total paid', 'wd.allTab': 'All', 'wd.noRequests': 'No withdrawal requests.',
  'wd.adminNote': 'Rejecting returns the amount to the instructor balance; “Mark as paid” closes the request for good.',
  // v2.32 — fix: keys used by moderation since v2.31
  'c.approve': 'Approve', 'c.reject': 'Reject',
""",
"ES": """
  // v2.32 — Retiros (métodos de pago + solicitudes con aprobación del admin)
  'wd.nav': 'Retiros', 'wd.navAdmin': 'Retiros',
  'wd.title': 'Retiros', 'wd.subtitle': 'Solicita tus ganancias netas por M-Pesa, e-Mola, mKesh o transferencia bancaria — tras la aprobación del administrador.',
  'wd.available': 'Disponible para retiro', 'wd.pendingSum': 'En revisión', 'wd.paidSum': 'Ya retirado', 'wd.netTotal': 'Ganancias netas',
  'wd.cta': 'Solicitar retiro', 'wd.request': 'Solicitar retiro', 'wd.sendReq': 'Enviar solicitud de retiro',
  'wd.rulesTitle': 'Tus ganancias ya son netas',
  'wd.rulesBody': 'La comisión de la plataforma (20% verificado · 25% no verificado · institución: 10% institución + 10% plataforma) se descuenta antes del abono — solo ves y retiras tu parte.',
  'wd.instCommission': 'Comisiones de tu institución (dueño)',
  'wd.minHint': 'Mínimo: {min} MT · Disponible: {avail}',
  'wd.methods': 'Métodos de pago',
  'wd.methodsHint': 'Los métodos automáticos (billeteras móviles) se procesan más rápido; los manuales (banco) requieren transferencia.',
  'wd.addMethod': 'Añadir método', 'wd.kind': 'Tipo',
  'wd.kind_mpesa': 'M-Pesa', 'wd.kind_emola': 'e-Mola', 'wd.kind_mkesh': 'mKesh', 'wd.kind_bank': 'Transferencia bancaria', 'wd.kind_other': 'Otro',
  'wd.modeAuto': 'Auto', 'wd.modeManual': 'Manual',
  'wd.labelOpt': 'Etiqueta (opcional)', 'wd.labelPh': 'Ej.: M-Pesa personal',
  'wd.holder': 'Titular de la cuenta', 'wd.holderPh': 'Ej.: Ana Macuácua',
  'wd.account': 'Número / IBAN', 'wd.accountPh': 'Ej.: 84 123 4567 o NIB del banco',
  'wd.setDefault': 'Hacer predeterminado', 'wd.isDefault': 'Predeterminado',
  'wd.confirmDelMethod': '¿Quitar "{name}"?',
  'wd.noMethods': 'Aún no tienes métodos de pago — añade uno para solicitar retiros.',
  'wd.needMethodData': 'Rellena el titular y el número de cuenta', 'wd.needMethodPick': 'Elige el método de pago', 'wd.needAmount': 'Indica el monto',
  'wd.sent': '¡Solicitud de retiro enviada! Espera la aprobación del administrador.',
  'wd.history': 'Historial de retiros', 'wd.noWithdrawals': 'Aún no has solicitado ningún retiro.',
  'wd.method': 'Método', 'wd.reference': 'Referencia',
  'wd.stPending': 'Pendiente', 'wd.stApproved': 'Aprobado', 'wd.stPaid': 'Pagado', 'wd.stRejected': 'Rechazado',
  'wd.payMethod': 'Método de pago', 'wd.noteOpt': 'Nota (opcional)', 'wd.notePh': 'Ej.: Prefiero recibir antes de las 17h', 'wd.amount': 'Monto (MT)',
  'wd.netCol': 'Neto',
  'wd.adminTitle': 'Retiros', 'wd.adminSubtitle': 'Aprueba, procesa y paga las solicitudes de retiro de los formadores',
  'wd.user': 'Formador', 'wd.markPaid': 'Marcar como pagado',
  'wd.rejectNotePh': 'Motivo del rechazo (opcional)', 'wd.paidRefPh': 'Referencia del pago (opcional)', 'wd.confirmNoNote': '¿Enviar sin rellenar?',
  'wd.reviewed': 'Decisión registrada — el formador fue notificado.',
  'wd.pendingCount': 'Solicitudes pendientes', 'wd.totalPaid': 'Total pagado', 'wd.allTab': 'Todas', 'wd.noRequests': 'Sin solicitudes de retiro.',
  'wd.adminNote': 'Rechazar devuelve el monto al saldo del formador; “Marcar como pagado” cierra la solicitud definitivamente.',
  // v2.32 — fix: claves usadas por la moderación desde la v2.31
  'c.approve': 'Aprobar', 'c.reject': 'Rechazar',
""",
"FR": """
  // v2.32 — Retraits (moyens de paiement + demandes approuvées par l'admin)
  'wd.nav': 'Retraits', 'wd.navAdmin': 'Retraits',
  'wd.title': 'Retraits', 'wd.subtitle': 'Demandez vos gains nets par M-Pesa, e-Mola, mKesh ou virement bancaire — après approbation de l\\'administrateur.',
  'wd.available': 'Disponible au retrait', 'wd.pendingSum': 'En analyse', 'wd.paidSum': 'Déjà retiré', 'wd.netTotal': 'Gains nets',
  'wd.cta': 'Demander un retrait', 'wd.request': 'Demander un retrait', 'wd.sendReq': 'Envoyer la demande de retrait',
  'wd.rulesTitle': 'Vos gains sont déjà nets',
  'wd.rulesBody': "La commission de la plateforme (20 % vérifié · 25 % non vérifié · institution : 10 % institution + 10 % plateforme) est déduite avant le crédit — vous ne voyez et ne retirez que votre part.",
  'wd.instCommission': 'Commissions de votre institution (propriétaire)',
  'wd.minHint': 'Minimum : {min} MT · Disponible : {avail}',
  'wd.methods': 'Moyens de paiement',
  'wd.methodsHint': "Les méthodes automatiques (portefeuilles mobiles) sont traitées plus vite ; les manuelles (banque) exigent un virement.",
  'wd.addMethod': 'Ajouter un moyen', 'wd.kind': 'Type',
  'wd.kind_mpesa': 'M-Pesa', 'wd.kind_emola': 'e-Mola', 'wd.kind_mkesh': 'mKesh', 'wd.kind_bank': 'Virement bancaire', 'wd.kind_other': 'Autre',
  'wd.modeAuto': 'Auto', 'wd.modeManual': 'Manuel',
  'wd.labelOpt': 'Libellé (facultatif)', 'wd.labelPh': 'Ex. : M-Pesa personnel',
  'wd.holder': 'Titulaire du compte', 'wd.holderPh': 'Ex. : Ana Macuácua',
  'wd.account': 'Numéro / IBAN', 'wd.accountPh': 'Ex. : 84 123 4567 ou NIB de la banque',
  'wd.setDefault': 'Définir par défaut', 'wd.isDefault': 'Par défaut',
  'wd.confirmDelMethod': 'Supprimer « {name} » ?',
  'wd.noMethods': "Vous n'avez pas encore de moyen de paiement — ajoutez-en un pour demander des retraits.",
  'wd.needMethodData': 'Remplissez le titulaire et le numéro de compte', 'wd.needMethodPick': 'Choisissez le moyen de paiement', 'wd.needAmount': 'Indiquez le montant',
  'wd.sent': "Demande de retrait envoyée ! Attendez l'approbation de l'administrateur.",
  'wd.history': 'Historique des retraits', 'wd.noWithdrawals': "Vous n'avez encore demandé aucun retrait.",
  'wd.method': 'Moyen', 'wd.reference': 'Référence',
  'wd.stPending': 'En attente', 'wd.stApproved': 'Approuvé', 'wd.stPaid': 'Payé', 'wd.stRejected': 'Refusé',
  'wd.payMethod': 'Moyen de paiement', 'wd.noteOpt': 'Note (facultatif)', 'wd.notePh': 'Ex. : Je préfère recevoir avant 17 h', 'wd.amount': 'Montant (MT)',
  'wd.netCol': 'Net',
  'wd.adminTitle': 'Retraits', 'wd.adminSubtitle': "Approuvez, traitez et payez les demandes de retrait des formateurs",
  'wd.user': 'Formateur', 'wd.markPaid': 'Marquer comme payé',
  'wd.rejectNotePh': 'Motif du refus (facultatif)', 'wd.paidRefPh': 'Référence du paiement (facultatif)', 'wd.confirmNoNote': 'Envoyer sans remplir ?',
  'wd.reviewed': "Décision enregistrée — le formateur a été notifié.",
  'wd.pendingCount': 'Demandes en attente', 'wd.totalPaid': 'Total payé', 'wd.allTab': 'Toutes', 'wd.noRequests': 'Aucune demande de retrait.',
  'wd.adminNote': "Refuser rend le montant au solde du formateur ; « Marquer comme payé » clôt définitivement la demande.",
  // v2.32 — fix: clés utilisées par la modération depuis la v2.31
  'c.approve': 'Approuver', 'c.reject': 'Refuser',
""",
"DE": """
  // v2.32 — Auszahlungen (Zahlungsmethoden + Admin-freigegebene Anträge)
  'wd.nav': 'Auszahlungen', 'wd.navAdmin': 'Auszahlungen',
  'wd.title': 'Auszahlungen', 'wd.subtitle': 'Fordere deine Nettogewinne per M-Pesa, e-Mola, mKesh oder Banküberweisung an — nach Freigabe durch den Admin.',
  'wd.available': 'Zur Auszahlung verfügbar', 'wd.pendingSum': 'In Prüfung', 'wd.paidSum': 'Bereits ausgezahlt', 'wd.netTotal': 'Nettogewinne',
  'wd.cta': 'Auszahlung beantragen', 'wd.request': 'Auszahlung beantragen', 'wd.sendReq': 'Auszahlungsantrag senden',
  'wd.rulesTitle': 'Deine Gewinne sind bereits netto',
  'wd.rulesBody': 'Die Plattformgebühr (20 % verifiziert · 25 % nicht verifiziert · Institution: 10 % Institution + 10 % Plattform) wird vor der Gutschrift abgezogen — du siehst und hebst nur deinen Anteil ab.',
  'wd.instCommission': 'Provisionen deiner Institution (Inhaber)',
  'wd.minHint': 'Minimum: {min} MT · Verfügbar: {avail}',
  'wd.methods': 'Zahlungsmethoden',
  'wd.methodsHint': 'Automatische Methoden (mobile Wallets) werden schneller bearbeitet; manuelle (Bank) erfordern eine Überweisung.',
  'wd.addMethod': 'Methode hinzufügen', 'wd.kind': 'Typ',
  'wd.kind_mpesa': 'M-Pesa', 'wd.kind_emola': 'e-Mola', 'wd.kind_mkesh': 'mKesh', 'wd.kind_bank': 'Banküberweisung', 'wd.kind_other': 'Andere',
  'wd.modeAuto': 'Auto', 'wd.modeManual': 'Manuell',
  'wd.labelOpt': 'Bezeichnung (optional)', 'wd.labelPh': 'z. B.: Persönliches M-Pesa',
  'wd.holder': 'Kontoinhaber', 'wd.holderPh': 'z. B.: Ana Macuácua',
  'wd.account': 'Nummer / IBAN', 'wd.accountPh': 'z. B.: 84 123 4567 oder Bank-NIB',
  'wd.setDefault': 'Als Standard festlegen', 'wd.isDefault': 'Standard',
  'wd.confirmDelMethod': '„{name}" entfernen?',
  'wd.noMethods': 'Du hast noch keine Zahlungsmethoden — füge eine hinzu, um Auszahlungen zu beantragen.',
  'wd.needMethodData': 'Inhaber und Kontonummer ausfüllen', 'wd.needMethodPick': 'Zahlungsmethode wählen', 'wd.needAmount': 'Betrag angeben',
  'wd.sent': 'Auszahlungsantrag gesendet! Warte auf die Freigabe des Admins.',
  'wd.history': 'Auszahlungsverlauf', 'wd.noWithdrawals': 'Du hast noch keine Auszahlung beantragt.',
  'wd.method': 'Methode', 'wd.reference': 'Referenz',
  'wd.stPending': 'Ausstehend', 'wd.stApproved': 'Genehmigt', 'wd.stPaid': 'Bezahlt', 'wd.stRejected': 'Abgelehnt',
  'wd.payMethod': 'Zahlungsmethode', 'wd.noteOpt': 'Notiz (optional)', 'wd.notePh': 'z. B.: Ich möchte gern vor 17 Uhr empfangen', 'wd.amount': 'Betrag (MT)',
  'wd.netCol': 'Netto',
  'wd.adminTitle': 'Auszahlungen', 'wd.adminSubtitle': 'Auszahlungsanträge der Dozenten genehmigen, bearbeiten und bezahlen',
  'wd.user': 'Dozent', 'wd.markPaid': 'Als bezahlt markieren',
  'wd.rejectNotePh': 'Ablehnungsgrund (optional)', 'wd.paidRefPh': 'Zahlungsreferenz (optional)', 'wd.confirmNoNote': 'Ohne Angabe senden?',
  'wd.reviewed': 'Entscheidung gespeichert — der Dozent wurde benachrichtigt.',
  'wd.pendingCount': 'Offene Anträge', 'wd.totalPaid': 'Insgesamt bezahlt', 'wd.allTab': 'Alle', 'wd.noRequests': 'Keine Auszahlungsanträge.',
  'wd.adminNote': 'Bei Ablehnung kehrt der Betrag zum Guthaben des Dozenten zurück; „Als bezahlt markieren" schließt den Antrag endgültig.',
  // v2.32 — Fix: Schlüssel, die seit v2.31 von der Moderation genutzt werden
  'c.approve': 'Genehmigen', 'c.reject': 'Ablehnen',
""",
"AR": """
  // v2.32 — السحوبات (طرق الدفع + طلبات بموافقة المشرف)
  'wd.nav': 'السحوبات', 'wd.navAdmin': 'السحوبات',
  'wd.title': 'السحوبات', 'wd.subtitle': 'اطلب أرباحك الصافية عبر M-Pesa أو e-Mola أو mKesh أو تحويل بنكي — بعد موافقة المشرف.',
  'wd.available': 'متاح للسحب', 'wd.pendingSum': 'قيد المراجعة', 'wd.paidSum': 'تم سحبه', 'wd.netTotal': 'الأرباح الصافية',
  'wd.cta': 'طلب سحب', 'wd.request': 'طلب سحب', 'wd.sendReq': 'إرسال طلب السحب',
  'wd.rulesTitle': 'أرباحك صافية بالفعل',
  'wd.rulesBody': 'تُخصم عمولة المنصة (20% موثّق · 25% غير موثّق · المؤسسة: 10% مؤسسة + 10% منصة) قبل الإيداع — لا ترى ولا تسحب سوى نصيبك.',
  'wd.instCommission': 'عمولات مؤسستك (المالك)',
  'wd.minHint': 'الحد الأدنى: {min} MT · المتاح: {avail}',
  'wd.methods': 'طرق الدفع',
  'wd.methodsHint': 'الطرق التلقائية (المحافظ mobile) تُعالج أسرع؛ أما اليدوية (البنك) فتتطلب تحويلاً.',
  'wd.addMethod': 'إضافة طريقة', 'wd.kind': 'النوع',
  'wd.kind_mpesa': 'M-Pesa', 'wd.kind_emola': 'e-Mola', 'wd.kind_mkesh': 'mKesh', 'wd.kind_bank': 'تحويل بنكي', 'wd.kind_other': 'أخرى',
  'wd.modeAuto': 'تلقائي', 'wd.modeManual': 'يدوي',
  'wd.labelOpt': 'تسمية (اختياري)', 'wd.labelPh': 'مثال: M-Pesa شخصي',
  'wd.holder': 'صاحب الحساب', 'wd.holderPh': 'مثال: آنا ماكواكوا',
  'wd.account': 'الرقم / IBAN', 'wd.accountPh': 'مثال: 84 123 4567 أو NIB البنك',
  'wd.setDefault': 'تعيين كافتراضي', 'wd.isDefault': 'افتراضي',
  'wd.confirmDelMethod': 'إزالة «{name}»؟',
  'wd.noMethods': 'لا توجد طرق دفع بعد — أضف واحدة لتتمكن من طلب السحوبات.',
  'wd.needMethodData': 'املأ اسم صاحب الحساب ورقم الحساب', 'wd.needMethodPick': 'اختر طريقة الدفع', 'wd.needAmount': 'أدخل المبلغ',
  'wd.sent': 'تم إرسال طلب السحب! انتظر موافقة المشرف.',
  'wd.history': 'سجل السحوبات', 'wd.noWithdrawals': 'لم تطلب أي سحب بعد.',
  'wd.method': 'الطريقة', 'wd.reference': 'المرجع',
  'wd.stPending': 'قيد الانتظار', 'wd.stApproved': 'موافق عليه', 'wd.stPaid': 'مدفوع', 'wd.stRejected': 'مرفوض',
  'wd.payMethod': 'طريقة الدفع', 'wd.noteOpt': 'ملاحظة (اختياري)', 'wd.notePh': 'مثال: أفضّل الاستلام قبل الساعة 17', 'wd.amount': 'المبلغ (MT)',
  'wd.netCol': 'الصافي',
  'wd.adminTitle': 'السحوبات', 'wd.adminSubtitle': 'وافق على طلبات سحب المدرّبين وعالجها وادفعها',
  'wd.user': 'المدرّب', 'wd.markPaid': 'وضع علامة مدفوع',
  'wd.rejectNotePh': 'سبب الرفض (اختياري)', 'wd.paidRefPh': 'مرجع الدفع (اختياري)', 'wd.confirmNoNote': 'إرسال دون تعبئة؟',
  'wd.reviewed': 'تم تسجيل القرار — تم إشعار المدرّب.',
  'wd.pendingCount': 'طلبات معلقة', 'wd.totalPaid': 'إجمالي المدفوع', 'wd.allTab': 'الكل', 'wd.noRequests': 'لا طلبات سحب.',
  'wd.adminNote': 'الرفض يُعيد المبلغ إلى رصيد المدرّب؛ و«وضع علامة مدفوع» يُغلق الطلب نهائياً.',
  // v2.32 — إصلاح: مفاتيح تستخدمها الإشراف منذ v2.31
  'c.approve': 'موافقة', 'c.reject': 'رفض',
""",
"SW": """
  // v2.32 — Kuboresha (njia za malipo + maombi yanayoidhinishwa na msimamizi)
  'wd.nav': 'Kutoa pesa', 'wd.navAdmin': 'Kutoa pesa',
  'wd.title': 'Kutoa pesa', 'wd.subtitle': 'Omba mapato yako safi kwa M-Pesa, e-Mola, mKesh au uhamisho wa benki — baada ya idhini ya msimamizi.',
  'wd.available': 'Inapatikana kutoa', 'wd.pendingSum': 'Inakaguliwa', 'wd.paidSum': 'Imeshatoa', 'wd.netTotal': 'Mapato safi',
  'wd.cta': 'Omba kutoa pesa', 'wd.request': 'Omba kutoa pesa', 'wd.sendReq': 'Tuma ombi la kutoa pesa',
  'wd.rulesTitle': 'Mapato yako ni safi tayari',
  'wd.rulesBody': 'Ada ya jukwaa (20% amethibitishwa · 25% hajathibitishwa · taasisi: 10% taasisi + 10% jukwaa) inakatwa kabla ya kuwekwa — unaona na kutoa sehemu yako tu.',
  'wd.instCommission': 'Kamisheni za taasisi yako (mmiliki)',
  'wd.minHint': 'Chini kabisa: {min} MT · Inapatikana: {avail}',
  'wd.methods': 'Njia za malipo',
  'wd.methodsHint': 'Njia za kiotomatiki (pochi za simu) huchakatwa haraka; za mwongozo (benki) zinahitaji uhamisho.',
  'wd.addMethod': 'Ongeza njia', 'wd.kind': 'Aina',
  'wd.kind_mpesa': 'M-Pesa', 'wd.kind_emola': 'e-Mola', 'wd.kind_mkesh': 'mKesh', 'wd.kind_bank': 'Uhamisho wa benki', 'wd.kind_other': 'Nyingine',
  'wd.modeAuto': 'Otomatiki', 'wd.modeManual': 'Mwongozo',
  'wd.labelOpt': 'Lebo (hiari)', 'wd.labelPh': 'Mf.: M-Pesa ya kibinafsi',
  'wd.holder': 'Mmiliki wa akaunti', 'wd.holderPh': 'Mf.: Ana Macuácua',
  'wd.account': 'Namba / IBAN', 'wd.accountPh': 'Mf.: 84 123 4567 au NIB ya benki',
  'wd.setDefault': 'Fanya ya kawaida', 'wd.isDefault': 'Ya kawaida',
  'wd.confirmDelMethod': 'Ondoa "{name}"?',
  'wd.noMethods': 'Hauna njia za malipo bado — ongeza moja ili uombe kutoa pesa.',
  'wd.needMethodData': 'Jaza mmiliki na namba ya akaunti', 'wd.needMethodPick': 'Chagua njia ya malipo', 'wd.needAmount': 'Weka kiasi',
  'wd.sent': 'Ombi la kutoa pesa limetumwa! Subiri idhini ya msimamizi.',
  'wd.history': 'Historia ya kutoa pesa', 'wd.noWithdrawals': 'Hujaomba kutoa pesa bado.',
  'wd.method': 'Njia', 'wd.reference': 'Rejea',
  'wd.stPending': 'Inasubiri', 'wd.stApproved': 'Imeidhinishwa', 'wd.stPaid': 'Imelipwa', 'wd.stRejected': 'Imekataliwa',
  'wd.payMethod': 'Njia ya malipo', 'wd.noteOpt': 'Maelezo (hiari)', 'wd.notePh': 'Mf.: Napenda kupokea kabla ya saa 11 jioni', 'wd.amount': 'Kiasi (MT)',
  'wd.netCol': 'Safi',
  'wd.adminTitle': 'Kutoa pesa', 'wd.adminSubtitle': 'Idhinisha, chakata na ulipa maombi ya kutoa pesa ya wakurugenzi',
  'wd.user': 'Mkurugenzi', 'wd.markPaid': 'Weka alama imelipwa',
  'wd.rejectNotePh': 'Sababu ya kukataa (hiari)', 'wd.paidRefPh': 'Rejea ya malipo (hiari)', 'wd.confirmNoNote': 'Tuma bila kujaza?',
  'wd.reviewed': 'Uamuzi umehifadhiwa — mkurugenzi amearifiwa.',
  'wd.pendingCount': 'Maombi yanayosubiri', 'wd.totalPaid': 'Jumla iliyolipwa', 'wd.allTab': 'Zote', 'wd.noRequests': 'Hakuna maombi ya kutoa pesa.',
  'wd.adminNote': 'Kukataa kunarejesha kiasi kwa salio la mkurugenzi; "Weka alama imelipwa" hufunga ombi kabisa.',
  // v2.32 — marekebisho: funguo zinazotumiwa na usimamizi tangu v2.31
  'c.approve': 'Idhinisha', 'c.reject': 'Kataa',
""",
"ZH": """
  // v2.32 — 提现（支付方式 + 需管理员审批的申请）
  'wd.nav': '提现', 'wd.navAdmin': '提现管理',
  'wd.title': '提现', 'wd.subtitle': '通过 M-Pesa、e-Mola、mKesh 或银行转账申请提取净收益 — 需管理员审批。',
  'wd.available': '可提现余额', 'wd.pendingSum': '审核中', 'wd.paidSum': '已提现', 'wd.netTotal': '净收益',
  'wd.cta': '申请提现', 'wd.request': '申请提现', 'wd.sendReq': '发送提现申请',
  'wd.rulesTitle': '你的收益已是净额',
  'wd.rulesBody': '平台佣金（已认证 20% · 未认证 25% · 机构成员：机构 10% + 平台 10%）在入账前已扣除 — 你只会看到并提取属于自己的部分。',
  'wd.instCommission': '你的机构佣金（所有者）',
  'wd.minHint': '最低 {min} MT · 可用 {avail}',
  'wd.methods': '支付方式',
  'wd.methodsHint': '自动方式（电子钱包）处理更快；手动方式（银行）需要转账。',
  'wd.addMethod': '添加方式', 'wd.kind': '类型',
  'wd.kind_mpesa': 'M-Pesa', 'wd.kind_emola': 'e-Mola', 'wd.kind_mkesh': 'mKesh', 'wd.kind_bank': '银行转账', 'wd.kind_other': '其他',
  'wd.modeAuto': '自动', 'wd.modeManual': '手动',
  'wd.labelOpt': '标签（可选）', 'wd.labelPh': '例如：个人 M-Pesa',
  'wd.holder': '账户持有人', 'wd.holderPh': '例如：Ana Macuácua',
  'wd.account': '号码 / IBAN', 'wd.accountPh': '例如：84 123 4567 或银行 NIB',
  'wd.setDefault': '设为默认', 'wd.isDefault': '默认',
  'wd.confirmDelMethod': '删除“{name}”？',
  'wd.noMethods': '还没有支付方式 — 请先添加一个才能申请提现。',
  'wd.needMethodData': '请填写持有人和账号', 'wd.needMethodPick': '请选择支付方式', 'wd.needAmount': '请输入金额',
  'wd.sent': '提现申请已发送！请等待管理员审批。',
  'wd.history': '提现记录', 'wd.noWithdrawals': '还没有申请过提现。',
  'wd.method': '方式', 'wd.reference': '参考号',
  'wd.stPending': '待处理', 'wd.stApproved': '已批准', 'wd.stPaid': '已支付', 'wd.stRejected': '已拒绝',
  'wd.payMethod': '支付方式', 'wd.noteOpt': '备注（可选）', 'wd.notePh': '例如：希望在下午 5 点前收到', 'wd.amount': '金额 (MT)',
  'wd.netCol': '净额',
  'wd.adminTitle': '提现管理', 'wd.adminSubtitle': '审批、处理并支付讲师的提现申请',
  'wd.user': '讲师', 'wd.markPaid': '标记为已支付',
  'wd.rejectNotePh': '拒绝原因（可选）', 'wd.paidRefPh': '支付参考号（可选）', 'wd.confirmNoNote': '不填写直接发送？',
  'wd.reviewed': '决定已保存 — 讲师已收到通知。',
  'wd.pendingCount': '待处理申请', 'wd.totalPaid': '已付总额', 'wd.allTab': '全部', 'wd.noRequests': '没有提现申请。',
  'wd.adminNote': '拒绝会把金额退回讲师余额；“标记为已支付”将永久关闭申请。',
  // v2.32 — 修复：v2.31 起审核界面使用的键
  'c.approve': '批准', 'c.reject': '拒绝',
""",
}

REPL = {
    "PT": {'db.repairBtn': 'Aplicar schema v2.32', 'db.repairDone': 'Schema aplicado com sucesso — tudo actualizado para a v2.32.'},
    "EN": {'db.repairBtn': 'Apply schema v2.32', 'db.repairDone': 'Schema applied successfully — everything is now on v2.32.'},
    "ES": {'db.repairBtn': 'Aplicar schema v2.32', 'db.repairDone': 'Schema aplicado con éxito — todo actualizado a la v2.32.'},
    "FR": {'db.repairBtn': 'Appliquer le schéma v2.32', 'db.repairDone': 'Schéma appliqué avec succès — tout est passé en v2.32.'},
    "DE": {'db.repairBtn': 'Schema v2.32 anwenden', 'db.repairDone': 'Schema erfolgreich angewendet — alles ist jetzt auf v2.32.'},
    "AR": {'db.repairBtn': 'تطبيق المخطط v2.32', 'db.repairDone': 'تم تطبيق المخطط بنجاح — كل شيء الآن على v2.32.'},
    "SW": {'db.repairBtn': 'Tumia schema v2.32', 'db.repairDone': 'Schema imetumwa kwa mafanikio — kila kitu sasa ni v2.32.'},
    "ZH": {'db.repairBtn': '应用 v2.32 架构', 'db.repairDone': '架构应用成功 — 现已全部更新至 v2.32。'},
}

TARGETS = [
    ('src/lib/i18n/dicts-1.ts', 'PT', 'PT'),
    ('src/lib/i18n/dicts-1.ts', 'EN', 'EN'),
    ('src/lib/i18n/dicts-1.ts', 'ES', 'ES'),
    ('src/lib/i18n/dicts-2.ts', 'FR', 'FR'),
    ('src/lib/i18n/dicts-2.ts', 'DE', 'DE'),
    ('src/lib/i18n/dicts-2.ts', 'AR', 'AR'),
    ('src/lib/i18n/dicts-3.ts', 'SW', 'SW'),
    ('src/lib/i18n/dicts-3.ts', 'ZH', 'ZH'),
]

NEW_KEYS = []
for lang, block in NEW.items():
    for m in re.finditer(r"'([a-z]+\.[A-Za-z0-9_]+)':", block):
        if m.group(1) not in NEW_KEYS:
            NEW_KEYS.append(m.group(1))
print(f'{len(NEW_KEYS)} chaves novas × {len(TARGETS)} idiomas')

def seg_of(src, const):
    marker = f'export const {const}: Dict = {{\n'
    assert marker in src, f'marker {const} em falta'
    start = src.index(marker)
    nxt = src.find('export const', start + len(marker))
    end = nxt if nxt > 0 else len(src)
    return marker, start, end

for path, const, lang in TARGETS:
    src = open(path).read()
    marker, start, end = seg_of(src, const)
    seg = src[start:end]
    if "'wd.title'" in seg:
        print(f'{path} [{const}]: nada a fazer (inserção)')
    else:
        seg = marker + NEW[lang] + seg[len(marker):]
        src = src[:start] + seg + src[end:]
        print(f'{path} [{const}]: +{len(NEW_KEYS)} chaves')
    # substituições (idempotentes — verifica se o valor novo já está lá)
    marker, start, end = seg_of(src, const)
    seg = src[start:end]
    for key, val in REPL[lang].items():
        pat = re.compile(r"('" + re.escape(key) + r"'\s*:\s*)'[^']*'")
        m = pat.search(seg)
        if not m:
            print(f'  ⚠️ {key} não encontrado em {const}')
            continue
        if f"'{val}'" in m.group(0):
            continue
        seg = pat.sub(lambda mm: mm.group(1) + "'" + val + "'", seg, count=1)
    src = src[:start] + seg + src[end:]
    open(path, 'w').write(src)

print('Concluído.')
