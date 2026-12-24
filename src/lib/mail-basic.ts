// Carsai Academy — v2.145.0 (BD): textos dos e-mails automáticos COMPLEMENTARES.
// PT: a v2.7/v2.86 cobriu os eventos principais (pagamentos, certificados,
//     inscrições, tickets, mensagens…). Este módulo fecha o ciclo pedido
//     («e-mails para todo tipo de aviso»): dúvidas respondidas, verificação de
//     identidade, instituições, materiais, anúncios, parcerias, trilhas,
//     distintivos, ticket resolvido, mudança de cargo/estado da conta e
//     conclusão de curso. Estrutura compacta por evento:
//       s = assunto · t = título (h2 do e-mail) · b = corpo · c = chamada
//     Interpolação via mailFill: {name} {site} {subject} {role} {code}
// EN: compact multilingual strings for the complementary automatic e-mails.
import type { MailLang } from './mail-strings'

export interface MbEntry { s: string; t: string; b: string; c: string }
export type MbKey =
  | 'qa_answered'      // {subject} = pergunta; estudante
  | 'kyc_ok' | 'kyc_no'        // verificação de identidade (formador)
  | 'inst_ok' | 'inst_no'      // adesão à instituição ({subject} = instituição)
  | 'material_ok' | 'material_no' // material do vendedor ({subject} = título)
  | 'mat_sale' | 'mat_ready'   // compra de material: vendedor / comprador
  | 'ad_ok' | 'ad_no'          // anúncio do parceiro ({subject} = nome)
  | 'partner_on'               // parceria activa ({subject} = nome)
  | 'path_ok'                  // inscrição em trilha ({subject} = trilha)
  | 'badge'                    // distintivo desbloqueado ({subject} = distintivo)
  | 'ticket_done'              // pedido de suporte resolvido ({subject})
  | 'role_now'                 // cargo da conta alterado ({role})
  | 'status_suspended' | 'status_active' // conta suspensa / reactivada
  | 'course_done'              // curso concluído ({subject} = curso)
  | 'team_now'                 // listado na EQUIPA do projecto ({subject} = cargo)
  // v2.159 (Lote DK–DN): acções específicas que faltavam — referência aceite,
  // dúvida nova do aluno, trabalho avaliado e pedido de adesão à instituição
  | 'ref_new'                  // convite aceite ({name} = novo aluno; +50 pontos)
  | 'qa_new'                   // dúvida nova ({name} = aluno; {subject} = curso)
  | 'as_graded'                // trabalho avaliado ({subject} = trabalho; {grade} = nota)
  | 'inst_req'                 // pedido de adesão ({name} = candidato; {subject} = instituição)
  // v2.161 (Lote DY): aula ao vivo agendada (para os inscritos) + certificado de trilha
  | 'live_soon'                // {subject} = curso; {title} = aula; {when} = data/hora
  | 'path_cert'                // {subject} = trilha; {code} = serial

export const MB: Record<MailLang, Record<MbKey, MbEntry>> = {
  pt: {
    qa_answered: { s: 'Dúvida respondida — {site}', t: 'A tua dúvida foi respondida', b: 'O formador respondeu à tua pergunta «{subject}». Abre a aula para veres a resposta completa.', c: 'Ver a resposta →' },
    kyc_ok: { s: 'Verificação aprovada — {site}', t: 'Identidade verificada ✓', b: 'A tua verificação foi aprovada. Ganhas o selo verificado no perfil e saques com limite reduzido.', c: 'Abrir o meu painel →' },
    kyc_no: { s: 'Verificação não aprovada — {site}', t: 'Verificação não aprovada', b: 'A verificação de identidade não foi aprovada desta vez. Podes rever os dados e voltar a submeter quando quiseres.', c: 'Voltar a submeter →' },
    inst_ok: { s: 'Adesão aprovada — {site}', t: 'Bem-vindo à instituição', b: 'A tua adesão à instituição «{subject}» foi aprovada — já vês as comissões e as actividades da instituição.', c: 'Abrir a minha área →' },
    inst_no: { s: 'Pedido de adesão recusado — {site}', t: 'Pedido de adesão recusado', b: 'O teu pedido para entrar na instituição «{subject}» foi recusado. Contacta a instituição para mais detalhes.', c: 'Ver instituições →' },
    material_ok: { s: 'Material aprovado — {site}', t: 'O teu material já está à venda', b: '«{subject}» foi aprovado e já está disponível na loja de materiais. Boas vendas!', c: 'Ver os meus materiais →' },
    material_no: { s: 'Material não aprovado — {site}', t: 'Material não aprovado', b: '«{subject}» não foi aprovado nesta moderação. Revê a descrição e a qualidade do ficheiro e volta a submeter.', c: 'Rever o material →' },
    mat_sale: { s: 'Nova compra do teu material — {site}', t: 'Nova compra pendente', b: '«{subject}» tem uma compra à espera da tua aprovação. Confirma o comprovativo para o comprador receber o ficheiro.', c: 'Abrir materiais →' },
    mat_ready: { s: 'Compra aprovada — {site}', t: 'O material já podes descarregar', b: 'A compra de «{subject}» foi aprovada — o ficheiro já está disponível na tua área de materiais.', c: 'Descarregar →' },
    ad_ok: { s: 'Anúncio aprovado — {site}', t: 'Anúncio aprovado ✓', b: '«{subject}» foi aprovado e já está no ar a receber impressões. Acompanha os resultados no painel.', c: 'Ver campanhas →' },
    ad_no: { s: 'Anúncio não aprovado — {site}', t: 'Anúncio não aprovado', b: '«{subject}» não passou a moderação. Revê o conteúdo (imagem e texto) e volta a submeter sem custos.', c: 'Rever anúncio →' },
    partner_on: { s: 'Parceria activa — {site}', t: 'A parceria está activa', b: 'A parceria «{subject}» foi activada — já podes gerir campanhas, artigos de blog e relatórios na tua área.', c: 'Abrir o painel de parceiro →' },
    path_ok: { s: 'Inscrição na trilha confirmada — {site}', t: 'Trilha começada', b: 'Começaste a trilha «{subject}» — os cursos abrem por ordem, um de cada vez. Boa jornada!', c: 'Ver a trilha →' },
    badge: { s: 'Novo distintivo desbloqueado — {site}', t: 'Distintivo desbloqueado 🏅', b: 'Conquistaste o distintivo «{subject}». Vê-o no teu perfil e mostra-o à comunidade.', c: 'Ver conquistas →' },
    ticket_done: { s: 'Pedido resolvido — {site}', t: 'O teu pedido foi resolvido', b: 'O pedido «{subject}» foi marcado como resolvido pela nossa equipa. Se precisares de mais alguma coisa, abre um novo pedido.', c: 'Ver o pedido →' },
    role_now: { s: 'A tua conta foi actualizada — {site}', t: 'Novo papel na plataforma', b: 'A tua conta passou a: {role}. As áreas correspondentes já estão disponíveis no teu menu.', c: 'Explorar a minha área →' },
    status_suspended: { s: 'Conta suspensa — {site}', t: 'Conta suspensa', b: 'A tua conta foi suspensa pela administração. Se achas que é um erro, contacta o suporte para recuperar o acesso.', c: 'Contactar o suporte →' },
    status_active: { s: 'Conta reactivada — {site}', t: 'Conta reactivada ✓', b: 'A tua conta voltou a estar activa. Bem-vindo de volta — continua exactamente onde ficaste.', c: 'Entrar na plataforma →' },
    course_done: { s: 'Curso concluído — {site}', t: 'Parabéns, curso concluído! 🎉', b: 'Concluíste todas as aulas de «{subject}». Emite o teu certificado com código único de verificação.', c: 'Emitir certificado →' },
    team_now: { s: 'Listado na equipa do projecto — {site}', t: 'Fazes parte da equipa do projecto', b: 'Foste associado à equipa do projecto com o cargo «{subject}» — o teu nome já aparece na página Sobre da plataforma e o teu crachá de membro já está disponível.', c: 'Ver a página Sobre →' },
    ref_new: { s: 'Convite aceite — {site}', t: 'Convite aceite 🎁', b: '{name} criou a conta com o SEU código de convite — ganhou +50 pontos. Acompanhe os seus convidados e pontos na página de referências.', c: 'Ver as minhas referências →' },
    qa_new: { s: 'Nova dúvida de um aluno — {site}', t: 'Nova dúvida numa aula', b: '{name} fez uma pergunta no curso «{subject}». Responde na aula para o estudante continuar a aprender.', c: 'Responder à dúvida →' },
    as_graded: { s: 'Trabalho avaliado — {site}', t: 'O teu trabalho foi avaliado 📝', b: 'O trabalho «{subject}» foi avaliado — nota: {grade}. Abre a página de trabalhos para veres a ficha completa e o feedback do formador.', c: 'Ver o meu trabalho →' },
    inst_req: { s: 'Novo pedido de adesão — {site}', t: 'Pedido de adesão à instituição', b: '{name} pediu para entrar na instituição «{subject}». Aprova ou recusa o pedido na gestão de membros.', c: 'Gerir membros →' },
    live_soon: { s: 'Aula ao vivo agendada — {site}', t: 'Aula ao vivo marcada 🔴', b: 'O curso «{subject}» tem uma aula ao vivo: «{title}», a {when}. Entra na página Ao vivo na hora — o countdown e a sala esperam por ti.', c: 'Abrir a página Ao vivo →' },
    path_cert: { s: 'Certificado de trilha emitido — {site}', t: 'O teu certificado de trilha está pronto 🎓', b: 'Concluíste a trilha «{subject}» — o certificado foi emitido com o código {code}. Verifica-o publicamente ou descarrega o PDF.', c: 'Ver os meus certificados →' },
  },
  en: {
    qa_answered: { s: 'Question answered — {site}', t: 'Your question was answered', b: 'The instructor replied to your question "{subject}". Open the lesson to read the full answer.', c: 'See the answer →' },
    kyc_ok: { s: 'Verification approved — {site}', t: 'Identity verified ✓', b: 'Your verification was approved. You now get the verified badge on your profile and withdrawals with a lower limit.', c: 'Open my dashboard →' },
    kyc_no: { s: 'Verification declined — {site}', t: 'Verification declined', b: 'The identity verification was not approved this time. You can review your details and submit again anytime.', c: 'Submit again →' },
    inst_ok: { s: 'Membership approved — {site}', t: 'Welcome to the institution', b: 'Your membership of "{subject}" was approved — institution commissions and activities are now visible to you.', c: 'Open my area →' },
    inst_no: { s: 'Membership declined — {site}', t: 'Membership request declined', b: 'Your request to join "{subject}" was declined. Contact the institution for more details.', c: 'Browse institutions →' },
    material_ok: { s: 'Material approved — {site}', t: 'Your material is live', b: '"{subject}" was approved and is now available in the materials store. Good sales!', c: 'View my materials →' },
    material_no: { s: 'Material not approved — {site}', t: 'Material not approved', b: '"{subject}" did not pass moderation. Review the description and file quality, then submit again.', c: 'Review material →' },
    mat_sale: { s: 'New purchase of your material — {site}', t: 'New pending purchase', b: '"{subject}" has a purchase waiting for your approval. Confirm the payment proof so the buyer gets the file.', c: 'Open materials →' },
    mat_ready: { s: 'Purchase approved — {site}', t: 'Your material is ready to download', b: 'The purchase of "{subject}" was approved — the file is now available in your materials area.', c: 'Download →' },
    ad_ok: { s: 'Ad approved — {site}', t: 'Ad approved ✓', b: '"{subject}" was approved and is already serving impressions. Track results on your dashboard.', c: 'View campaigns →' },
    ad_no: { s: 'Ad not approved — {site}', t: 'Ad not approved', b: '"{subject}" did not pass moderation. Review the creative (image and text) and resubmit at no cost.', c: 'Review ad →' },
    partner_on: { s: 'Partnership active — {site}', t: 'The partnership is active', b: 'The partnership "{subject}" was activated — you can now manage campaigns, blog posts and reports in your area.', c: 'Open partner dashboard →' },
    path_ok: { s: 'Learning path enrollment confirmed — {site}', t: 'Path started', b: 'You started the path "{subject}" — courses open in order, one at a time. Enjoy the journey!', c: 'View the path →' },
    badge: { s: 'New badge unlocked — {site}', t: 'Badge unlocked 🏅', b: 'You earned the "{subject}" badge. See it on your profile and show it to the community.', c: 'View achievements →' },
    ticket_done: { s: 'Request resolved — {site}', t: 'Your request was resolved', b: 'The request "{subject}" was marked as resolved by our team. If you need anything else, open a new ticket.', c: 'View the ticket →' },
    role_now: { s: 'Your account was updated — {site}', t: 'New role on the platform', b: 'Your account is now: {role}. The corresponding areas are already available in your menu.', c: 'Explore my area →' },
    status_suspended: { s: 'Account suspended — {site}', t: 'Account suspended', b: 'Your account was suspended by the administration. If you believe this is a mistake, contact support to regain access.', c: 'Contact support →' },
    status_active: { s: 'Account reactivated — {site}', t: 'Account reactivated ✓', b: 'Your account is active again. Welcome back — continue right where you left off.', c: 'Sign in →' },
    course_done: { s: 'Course completed — {site}', t: 'Congratulations, course completed! 🎉', b: 'You finished every lesson of "{subject}". Issue your certificate with its unique verification code.', c: 'Issue certificate →' },
    team_now: { s: 'Listed on the project team — {site}', t: 'You are part of the project team', b: 'You were linked to the project team with the role "{subject}" — your name now appears on the platform\'s About page and your member badge is available.', c: 'View the About page →' },
    ref_new: { s: 'Invite accepted — {site}', t: 'Invite accepted 🎁', b: '{name} signed up with YOUR invite code — you earned +50 points. Track your invites and points on the referrals page.', c: 'Open my referrals →' },
    qa_new: { s: 'New student question — {site}', t: 'New question in a lesson', b: '{name} asked a question in the course "{subject}". Answer in the lesson so the student can keep learning.', c: 'Answer the question →' },
    as_graded: { s: 'Assignment graded — {site}', t: 'Your assignment was graded 📝', b: 'The assignment "{subject}" was graded — result: {grade}. Open the assignments page for the full sheet and your instructor\'s feedback.', c: 'View my assignment →' },
    inst_req: { s: 'New membership request — {site}', t: 'Institution membership request', b: '{name} asked to join the institution "{subject}". Approve or decline the request in the members manager.', c: 'Manage members →' },
    live_soon: { s: 'Live class scheduled — {site}', t: 'A live class is on the calendar 🔴', b: 'The course "{subject}" has a live class: "{title}", at {when}. Open the Live page at that time — the countdown and the room are waiting for you.', c: 'Open the Live page →' },
    path_cert: { s: 'Learning path certificate issued — {site}', t: 'Your path certificate is ready 🎓', b: 'You completed the path "{subject}" — the certificate was issued with code {code}. Verify it publicly or download the PDF.', c: 'View my certificates →' },
  },
  es: {
    qa_answered: { s: 'Duda respondida — {site}', t: 'Tu duda fue respondida', b: 'El formador respondió a tu pregunta «{subject}». Abre la lección para ver la respuesta completa.', c: 'Ver la respuesta →' },
    kyc_ok: { s: 'Verificación aprobada — {site}', t: 'Identidad verificada ✓', b: 'Tu verificación fue aprobada. Obtienes el sello verificado en el perfil y retiros con límite reducido.', c: 'Abrir mi panel →' },
    kyc_no: { s: 'Verificación no aprobada — {site}', t: 'Verificación no aprobada', b: 'La verificación de identidad no fue aprobada esta vez. Puedes revisar los datos y volver a enviarla cuando quieras.', c: 'Volver a enviar →' },
    inst_ok: { s: 'Adhesión aprobada — {site}', t: 'Bienvenido a la institución', b: 'Tu adhesión a la institución «{subject}» fue aprobada — ya ves las comisiones y actividades de la institución.', c: 'Abrir mi área →' },
    inst_no: { s: 'Solicitud rechazada — {site}', t: 'Solicitud de adhesión rechazada', b: 'Tu solicitud para entrar en la institución «{subject}» fue rechazada. Contacta a la institución para más detalles.', c: 'Ver instituciones →' },
    material_ok: { s: 'Material aprobado — {site}', t: 'Tu material ya está a la venta', b: '«{subject}» fue aprobado y ya está disponible en la tienda de materiales. ¡Buenas ventas!', c: 'Ver mis materiales →' },
    material_no: { s: 'Material no aprobado — {site}', t: 'Material no aprobado', b: '«{subject}» no pasó la moderación. Revisa la descripción y la calidad del archivo y vuelve a enviarlo.', c: 'Revisar material →' },
    mat_sale: { s: 'Nueva compra de tu material — {site}', t: 'Nueva compra pendiente', b: '«{subject}» tiene una compra esperando tu aprobación. Confirma el comprobante para que el comprador reciba el archivo.', c: 'Abrir materiales →' },
    mat_ready: { s: 'Compra aprobada — {site}', t: 'Ya puedes descargar el material', b: 'La compra de «{subject}» fue aprobada — el archivo ya está disponible en tu área de materiales.', c: 'Descargar →' },
    ad_ok: { s: 'Anuncio aprobado — {site}', t: 'Anuncio aprobado ✓', b: '«{subject}» fue aprobado y ya está publicándose. Sigue los resultados en tu panel.', c: 'Ver campañas →' },
    ad_no: { s: 'Anuncio no aprobado — {site}', t: 'Anuncio no aprobado', b: '«{subject}» no pasó la moderación. Revisa el creativo (imagen y texto) y vuelve a enviarlo sin coste.', c: 'Revisar anuncio →' },
    partner_on: { s: 'Alianza activa — {site}', t: 'La alianza está activa', b: 'La alianza «{subject}» fue activada — ya puedes gestionar campañas, artículos y informes en tu área.', c: 'Abrir panel de aliado →' },
    path_ok: { s: 'Inscripción en la ruta confirmada — {site}', t: 'Ruta iniciada', b: 'Comenzaste la ruta «{subject}» — los cursos se abren en orden, de uno en uno. ¡Buen camino!', c: 'Ver la ruta →' },
    badge: { s: 'Nueva insignia desbloqueada — {site}', t: 'Insignia desbloqueada 🏅', b: 'Conseguiste la insignia «{subject}». Mírala en tu perfil y muéstrala a la comunidad.', c: 'Ver logros →' },
    ticket_done: { s: 'Solicitud resuelta — {site}', t: 'Tu solicitud fue resuelta', b: 'La solicitud «{subject}» fue marcada como resuelta por nuestro equipo. Si necesitas algo más, abre una nueva.', c: 'Ver la solicitud →' },
    role_now: { s: 'Tu cuenta fue actualizada — {site}', t: 'Nuevo rol en la plataforma', b: 'Tu cuenta ahora es: {role}. Las áreas correspondientes ya están disponibles en tu menú.', c: 'Explorar mi área →' },
    status_suspended: { s: 'Cuenta suspendida — {site}', t: 'Cuenta suspendida', b: 'Tu cuenta fue suspendida por la administración. Si crees que es un error, contacta al soporte para recuperar el acceso.', c: 'Contactar soporte →' },
    status_active: { s: 'Cuenta reactivada — {site}', t: 'Cuenta reactivada ✓', b: 'Tu cuenta vuelve a estar activa. Bienvenido de nuevo — continúa justo donde lo dejaste.', c: 'Entrar →' },
    course_done: { s: 'Curso completado — {site}', t: '¡Felicidades, curso completado! 🎉', b: 'Terminaste todas las lecciones de «{subject}». Emite tu certificado con código único de verificación.', c: 'Emitir certificado →' },
    team_now: { s: 'Listado en el equipo del proyecto — {site}', t: 'Formas parte del equipo del proyecto', b: 'Fuiste asociado al equipo del proyecto con el cargo «{subject}» — tu nombre ya aparece en la página Acerca de la plataforma y tu carné de miembro ya está disponible.', c: 'Ver la página Acerca de →' },
    ref_new: { s: 'Invitación aceptada — {site}', t: 'Invitación aceptada 🎁', b: '{name} creó la cuenta con TU código de invitación — ganaste +50 puntos. Sigue tus invitados y puntos en la página de referencias.', c: 'Ver mis referencias →' },
    qa_new: { s: 'Nueva duda de un estudiante — {site}', t: 'Nueva duda en una lección', b: '{name} hizo una pregunta en el curso «{subject}». Responde en la lección para que el estudiante siga aprendiendo.', c: 'Responder la duda →' },
    as_graded: { s: 'Trabajo evaluado — {site}', t: 'Tu trabajo fue evaluado 📝', b: 'El trabajo «{subject}» fue evaluado — nota: {grade}. Abre la página de trabajos para ver la ficha completa y el comentario del formador.', c: 'Ver mi trabajo →' },
    inst_req: { s: 'Nueva solicitud de adhesión — {site}', t: 'Solicitud de adhesión a la institución', b: '{name} pidió entrar en la institución «{subject}». Aprueba o rechaza la solicitud en la gestión de miembros.', c: 'Gestionar miembros →' },
    live_soon: { s: 'Clase en vivo programada — {site}', t: 'Hay una clase en vivo en el calendario 🔴', b: 'El curso «{subject}» tiene una clase en vivo: «{title}», a las {when}. Entra en la página En vivo a esa hora — la cuenta atrás y la sala te esperan.', c: 'Abrir la página En vivo →' },
    path_cert: { s: 'Certificado de ruta emitido — {site}', t: 'Tu certificado de ruta está listo 🎓', b: 'Completaste la ruta «{subject}» — el certificado fue emitido con el código {code}. Verifícalo públicamente o descarga el PDF.', c: 'Ver mis certificados →' },
  },
  fr: {
    qa_answered: { s: 'Question répondue — {site}', t: 'Votre question a reçu une réponse', b: 'Le formateur a répondu à votre question « {subject} ». Ouvrez la leçon pour lire la réponse complète.', c: 'Voir la réponse →' },
    kyc_ok: { s: 'Vérification approuvée — {site}', t: 'Identité vérifiée ✓', b: 'Votre vérification a été approuvée. Vous obtenez le badge vérifié sur votre profil et des retraits à limite réduite.', c: 'Ouvrir mon tableau de bord →' },
    kyc_no: { s: 'Vérification refusée — {site}', t: 'Vérification refusée', b: "La vérification d'identité n'a pas été approuvée cette fois. Vous pouvez revoir vos informations et la soumettre à nouveau.", c: 'Soumettre à nouveau →' },
    inst_ok: { s: 'Adhésion approuvée — {site}', t: 'Bienvenue dans l’institution', b: 'Votre adhésion à l’institution « {subject} » a été approuvée — les commissions et activités de l’institution sont visibles.', c: 'Ouvrir mon espace →' },
    inst_no: { s: 'Demande d’adhésion refusée — {site}', t: 'Demande d’adhésion refusée', b: 'Votre demande pour rejoindre « {subject} » a été refusée. Contactez l’institution pour plus de détails.', c: 'Voir les institutions →' },
    material_ok: { s: 'Matériel approuvé — {site}', t: 'Votre matériel est en vente', b: '« {subject} » a été approuvé et est désormais disponible dans la boutique de matériaux. Bonnes ventes !', c: 'Voir mes matériels →' },
    material_no: { s: 'Matériel non approuvé — {site}', t: 'Matériel non approuvé', b: '« {subject} » n’a pas passé la modération. Revoyez la description et la qualité du fichier, puis soumettez à nouveau.', c: 'Revoir le matériel →' },
    mat_sale: { s: 'Nouvel achat de votre matériel — {site}', t: 'Nouvel achat en attente', b: '« {subject} » a un achat en attente de votre approbation. Confirmez le justificatif pour que l’acheteur reçoive le fichier.', c: 'Ouvrir les matériels →' },
    mat_ready: { s: 'Achat approuvé — {site}', t: 'Le matériel est prêt à télécharger', b: 'L’achat de « {subject} » a été approuvé — le fichier est disponible dans votre espace matériaux.', c: 'Télécharger →' },
    ad_ok: { s: 'Annonce approuvée — {site}', t: 'Annonce approuvée ✓', b: '« {subject} » a été approuvée et diffuse déjà des impressions. Suivez les résultats sur votre tableau.', c: 'Voir les campagnes →' },
    ad_no: { s: 'Annonce non approuvée — {site}', t: 'Annonce non approuvée', b: '« {subject} » n’a pas passé la modération. Revoyez le visuel (image et texte) puis soumettez à nouveau, sans frais.', c: 'Revoir l’annonce →' },
    partner_on: { s: 'Partenariat actif — {site}', t: 'Le partenariat est actif', b: 'Le partenariat « {subject} » a été activé — vous pouvez gérer campagnes, articles et rapports dans votre espace.', c: 'Ouvrir le tableau partenaire →' },
    path_ok: { s: 'Inscription au parcours confirmée — {site}', t: 'Parcours commencé', b: 'Vous avez commencé le parcours « {subject} » — les cours s’ouvrent dans l’ordre, un par un. Bonne route !', c: 'Voir le parcours →' },
    badge: { s: 'Nouveau badge débloqué — {site}', t: 'Badge débloqué 🏅', b: 'Vous avez obtenu le badge « {subject} ». Voyez-le sur votre profil et montrez-le à la communauté.', c: 'Voir les succès →' },
    ticket_done: { s: 'Demande résolue — {site}', t: 'Votre demande a été résolue', b: 'La demande « {subject} » a été marquée comme résolue par notre équipe. Si besoin, ouvrez une nouvelle demande.', c: 'Voir la demande →' },
    role_now: { s: 'Votre compte a été mis à jour — {site}', t: 'Nouveau rôle sur la plateforme', b: 'Votre compte est désormais : {role}. Les espaces correspondants sont déjà disponibles dans votre menu.', c: 'Explorer mon espace →' },
    status_suspended: { s: 'Compte suspendu — {site}', t: 'Compte suspendu', b: 'Votre compte a été suspendu par l’administration. Si vous pensez que c’est une erreur, contactez le support.', c: 'Contacter le support →' },
    status_active: { s: 'Compte réactivé — {site}', t: 'Compte réactivé ✓', b: 'Votre compte est de nouveau actif. Bon retour — reprenez exactement où vous en étiez.', c: 'Se connecter →' },
    course_done: { s: 'Cours terminé — {site}', t: 'Félicitations, cours terminé ! 🎉', b: 'Vous avez terminé toutes les leçons de « {subject} ». Émettez votre certificat avec son code de vérification unique.', c: 'Émettre le certificat →' },
    team_now: { s: 'Listé dans l\'équipe du projet — {site}', t: 'Vous faites partie de l\'équipe du projet', b: 'Vous avez été associé à l\'équipe du projet avec la fonction « {subject} » — votre nom apparaît déjà sur la page À propos de la plateforme et votre carte de membre est disponible.', c: 'Voir la page À propos →' },
    ref_new: { s: 'Invitation acceptée — {site}', t: 'Invitation acceptée 🎁', b: '{name} a créé son compte avec VOTRE code d\'invitation — vous avez gagné +50 points. Suivez vos invités et vos points sur la page des parrainages.', c: 'Voir mes parrainages →' },
    qa_new: { s: 'Nouvelle question d\'un étudiant — {site}', t: 'Nouvelle question dans une leçon', b: '{name} a posé une question dans le cours « {subject} ». Répondez dans la leçon pour que l\'étudiant continue d\'apprendre.', c: 'Répondre à la question →' },
    as_graded: { s: 'Devoir évalué — {site}', t: 'Votre devoir a été évalué 📝', b: 'Le devoir « {subject} » a été évalué — note : {grade}. Ouvrez la page des devoirs pour voir la fiche complète et les commentaires du formateur.', c: 'Voir mon devoir →' },
    inst_req: { s: 'Nouvelle demande d\'adhésion — {site}', t: 'Demande d\'adhésion à l\'institution', b: '{name} a demandé à rejoindre l\'institution « {subject} ». Approuvez ou refusez la demande dans la gestion des membres.', c: 'Gérer les membres →' },
    live_soon: { s: 'Classe en direct programmée — {site}', t: 'Une classe en direct est prévue 🔴', b: 'Le cours « {subject} » a une classe en direct : « {title} », à {when}. Ouvrez la page En direct à ce moment — le compte à rebours et la salle vous attendent.', c: 'Ouvrir la page En direct →' },
    path_cert: { s: 'Certificat de parcours émis — {site}', t: 'Votre certificat de parcours est prêt 🎓', b: 'Vous avez terminé le parcours « {subject} » — le certificat a été émis avec le code {code}. Vérifiez-le publiquement ou téléchargez le PDF.', c: 'Voir mes certificats →' },
  },
  de: {
    qa_answered: { s: 'Frage beantwortet — {site}', t: 'Deine Frage wurde beantwortet', b: 'Der Trainer hat deine Frage „{subject}“ beantwortet. Öffne die Lektion für die vollständige Antwort.', c: 'Antwort ansehen →' },
    kyc_ok: { s: 'Verifizierung genehmigt — {site}', t: 'Identität verifiziert ✓', b: 'Deine Verifizierung wurde genehmigt. Du erhältst das Verifizierungs-Badge und Auszahlungen mit niedrigerem Limit.', c: 'Mein Dashboard öffnen →' },
    kyc_no: { s: 'Verifizierung abgelehnt — {site}', t: 'Verifizierung abgelehnt', b: 'Die Identitätsprüfung wurde diesmal nicht genehmigt. Du kannst deine Daten prüfen und sie jederzeit erneut einreichen.', c: 'Erneut einreichen →' },
    inst_ok: { s: 'Mitgliedschaft genehmigt — {site}', t: 'Willkommen in der Institution', b: 'Deine Mitgliedschaft bei „{subject}“ wurde genehmigt — Provisionen und Aktivitäten der Institution sind jetzt sichtbar.', c: 'Meinen Bereich öffnen →' },
    inst_no: { s: 'Aufnahme abgelehnt — {site}', t: 'Aufnahmeantrag abgelehnt', b: 'Dein Antrag, „{subject}“ beizutreten, wurde abgelehnt. Kontaktiere die Institution für Details.', c: 'Institutionen ansehen →' },
    material_ok: { s: 'Material genehmigt — {site}', t: 'Dein Material ist im Verkauf', b: '„{subject}“ wurde genehmigt und ist jetzt im Materialshop verfügbar. Gute Verkäufe!', c: 'Meine Materialien ansehen →' },
    material_no: { s: 'Material nicht genehmigt — {site}', t: 'Material nicht genehmigt', b: '„{subject}“ hat die Moderation nicht bestanden. Prüfe Beschreibung und Dateiqualität und reiche es erneut ein.', c: 'Material prüfen →' },
    mat_sale: { s: 'Neuer Kauf deines Materials — {site}', t: 'Neuer ausstehender Kauf', b: 'Für „{subject}“ wartet ein Kauf auf deine Freigabe. Bestätige den Nachweis, damit der Käufer die Datei erhält.', c: 'Materialien öffnen →' },
    mat_ready: { s: 'Kauf genehmigt — {site}', t: 'Material steht zum Download bereit', b: 'Der Kauf von „{subject}“ wurde genehmigt — die Datei ist jetzt in deinem Materialbereich verfügbar.', c: 'Herunterladen →' },
    ad_ok: { s: 'Werbung genehmigt — {site}', t: 'Werbung genehmigt ✓', b: '„{subject}“ wurde genehmigt und liefert bereits Impressionen. Verfolge die Ergebnisse im Dashboard.', c: 'Kampagnen ansehen →' },
    ad_no: { s: 'Werbung nicht genehmigt — {site}', t: 'Werbung nicht genehmigt', b: '„{subject}“ hat die Moderation nicht bestanden. Prüfe Motiv (Bild und Text) und reiche kostenfrei erneut ein.', c: 'Werbung prüfen →' },
    partner_on: { s: 'Partnerschaft aktiv — {site}', t: 'Die Partnerschaft ist aktiv', b: 'Die Partnerschaft „{subject}“ wurde aktiviert — verwalte Kampagnen, Blogbeiträge und Berichte in deinem Bereich.', c: 'Partner-Dashboard öffnen →' },
    path_ok: { s: 'Einschreibung im Lernpfad bestätigt — {site}', t: 'Lernpfad gestartet', b: 'Du hast den Lernpfad „{subject}“ gestartet — die Kurse öffnen sich der Reihe nach, einer nach dem anderen.', c: 'Lernpfad ansehen →' },
    badge: { s: 'Neues Abzeichen freigeschaltet — {site}', t: 'Abzeichen freigeschaltet 🏅', b: 'Du hast das Abzeichen „{subject}“ verdient. Sieh es dir in deinem Profil an und zeig es der Community.', c: 'Erfolge ansehen →' },
    ticket_done: { s: 'Anfrage gelöst — {site}', t: 'Deine Anfrage wurde gelöst', b: 'Die Anfrage „{subject}“ wurde von unserem Team als gelöst markiert. Bei Bedarf öffne einfach eine neue Anfrage.', c: 'Anfrage ansehen →' },
    role_now: { s: 'Dein Konto wurde aktualisiert — {site}', t: 'Neue Rolle auf der Plattform', b: 'Dein Konto ist jetzt: {role}. Die entsprechenden Bereiche sind bereits in deinem Menü verfügbar.', c: 'Meinen Bereich entdecken →' },
    status_suspended: { s: 'Konto gesperrt — {site}', t: 'Konto gesperrt', b: 'Dein Konto wurde von der Verwaltung gesperrt. Wenn du glaubst, dass es ein Fehler ist, kontaktiere den Support.', c: 'Support kontaktieren →' },
    status_active: { s: 'Konto reaktiviert — {site}', t: 'Konto reaktiviert ✓', b: 'Dein Konto ist wieder aktiv. Willkommen zurück — mache genau dort weiter, wo du aufgehört hast.', c: 'Anmelden →' },
    course_done: { s: 'Kurs abgeschlossen — {site}', t: 'Glückwunsch, Kurs abgeschlossen! 🎉', b: 'Du hast alle Lektionen von „{subject}“ abgeschlossen. Stelle dein Zertifikat mit eindeutigem Prüfcode aus.', c: 'Zertifikat ausstellen →' },
    team_now: { s: 'Im Projektteam gelistet — {site}', t: 'Du gehörst zum Projektteam', b: 'Du wurdest mit der Funktion „{subject}“ dem Projektteam zugeordnet — dein Name erscheint bereits auf der Über-uns-Seite der Plattform und dein Mitgliedsausweis ist verfügbar.', c: 'Zur Über-uns-Seite →' },
    ref_new: { s: 'Einladung angenommen — {site}', t: 'Einladung angenommen 🎁', b: '{name} hat das Konto mit DEINEM Einladungscode erstellt — du hast +50 Punkte erhalten. Verfolge deine Eingeladenen und Punkte auf der Empfehlungsseite.', c: 'Meine Empfehlungen ansehen →' },
    qa_new: { s: 'Neue Frage eines Studierenden — {site}', t: 'Neue Frage in einer Lektion', b: '{name} hat im Kurs „{subject}“ eine Frage gestellt. Antworte in der Lektion, damit der Studierende weiterlernen kann.', c: 'Frage beantworten →' },
    as_graded: { s: 'Aufgabe bewertet — {site}', t: 'Deine Aufgabe wurde bewertet 📝', b: 'Die Aufgabe „{subject}“ wurde bewertet — Note: {grade}. Öffne die Aufgabenseite für das vollständige Blatt und das Feedback des Trainers.', c: 'Meine Aufgabe ansehen →' },
    inst_req: { s: 'Neuer Beitrittsantrag — {site}', t: 'Beitrittsantrag zur Institution', b: '{name} möchte der Institution „{subject}“ beitreten. Genehmige oder lehne den Antrag in der Mitgliederverwaltung ab.', c: 'Mitglieder verwalten →' },
    live_soon: { s: 'Live-Unterricht geplant — {site}', t: 'Ein Live-Unterricht steht im Kalender 🔴', b: 'Der Kurs „{subject}“ hat einen Live-Unterricht: „{title}“, um {when}. Öffne zur Zeitpunkt die Live-Seite — Countdown und Raum warten auf dich.', c: 'Live-Seite öffnen →' },
    path_cert: { s: 'Lernpfad-Zertifikat ausgestellt — {site}', t: 'Dein Lernpfad-Zertifikat ist fertig 🎓', b: 'Du hast den Lernpfad „{subject}“ abgeschlossen — das Zertifikat wurde mit dem Code {code} ausgestellt. Öffentlich prüfen oder das PDF herunterladen.', c: 'Meine Zertifikate ansehen →' },
  },
  ar: {
    qa_answered: { s: 'تم الرد على سؤالك — {site}', t: 'تم الرد على سؤالك', b: 'أجاب المدرّب عن سؤالك «{subject}». افتح الدرس لقراءة الإجابة كاملة.', c: 'عرض الإجابة ←' },
    kyc_ok: { s: 'تمت الموافقة على التحقق — {site}', t: 'تم التحقق من الهوية ✓', b: 'تمت الموافقة على تحققك. ستحصل على شارة التوثيق في ملفك الشخصي وسحوبات بحد أدنى مخفض.', c: 'فتح لوحتي ←' },
    kyc_no: { s: 'لم تتم الموافقة على التحقق — {site}', t: 'لم تتم الموافقة على التحقق', b: 'لم تتم الموافقة على التحقق من الهوية هذه المرة. يمكنك مراجعة بياناتك وإعادة الإرسال في أي وقت.', c: 'إعادة الإرسال ←' },
    inst_ok: { s: 'تمت الموافقة على العضوية — {site}', t: 'مرحباً بك في المؤسسة', b: 'تمت الموافقة على عضويتك في «{subject}» — أصبحت عمولات وأنشطة المؤسسة مرئية لك.', c: 'فتح منطقتي ←' },
    inst_no: { s: 'تم رفض طلب العضوية — {site}', t: 'تم رفض طلب العضوية', b: 'تم رفض طلبك للانضمام إلى «{subject}». تواصل مع المؤسسة لمزيد من التفاصيل.', c: 'استعراض المؤسسات ←' },
    material_ok: { s: 'تمت الموافقة على المادة — {site}', t: 'مادتك معروضة للبيع', b: 'تمت الموافقة على «{subject}» وأصبح متاحاً في متجر المواد. مبيعات موفقة!', c: 'عرض موادّي ←' },
    material_no: { s: 'لم تتم الموافقة على المادة — {site}', t: 'لم تتم الموافقة على المادة', b: 'لم تمرّ «{subject}» المراجعة. راجع الوصف وجودة الملف ثم أعد الإرسال.', c: 'مراجعة المادة ←' },
    mat_sale: { s: 'عملية شراء جديدة لمادتك — {site}', t: 'عملية شراء معلّقة', b: 'هناك عملية شراء لـ«{subject}» بانتظار موافقتك. أكّد إثبات الدفع ليستلم المشتري الملف.', c: 'فتح المواد ←' },
    mat_ready: { s: 'تمت الموافقة على الشراء — {site}', t: 'المادة جاهزة للتحميل', b: 'تمت الموافقة على شراء «{subject}» — الملف متاح الآن في منطقة المواد الخاصة بك.', c: 'تحميل ←' },
    ad_ok: { s: 'تمت الموافقة على الإعلان — {site}', t: 'تمت الموافقة على الإعلان ✓', b: 'تمت الموافقة على «{subject}» وهو يعرض الانطباعات بالفعل. تابع النتائج في لوحتك.', c: 'عرض الحملات ←' },
    ad_no: { s: 'لم تتم الموافقة على الإعلان — {site}', t: 'لم تتم الموافقة على الإعلان', b: 'لم تمرّ «{subject}» المراجعة. راجع المحتوى (الصورة والنص) وأعد الإرسال دون تكلفة.', c: 'مراجعة الإعلان ←' },
    partner_on: { s: 'الشراكة نشطة — {site}', t: 'الشراكة نشطة', b: 'تم تنشيط الشراكة «{subject}» — يمكنك الآن إدارة الحملات والمقالات والتقارير في منطقتك.', c: 'فتح لوحة الشريك ←' },
    path_ok: { s: 'تم تأكيد التسجيل في المسار — {site}', t: 'بدأت المسار', b: 'بدأت مسار «{subject}» — تُفتح الدورات بالترتيب، واحدة تلو الأخرى. رحلة موفقة!', c: 'عرض المسار ←' },
    badge: { s: 'شارة جديدة — {site}', t: 'شارة جديدة 🏅', b: 'حصلت على شارة «{subject}». شاهدها في ملفك الشخصي وأظهرها للمجتمع.', c: 'عرض الإنجازات ←' },
    ticket_done: { s: 'تم حل الطلب — {site}', t: 'تم حل طلبك', b: 'تم وسم الطلب «{subject}» كمحلول من فريقنا. إذا احتجت أي شيء آخر، افتح طلباً جديداً.', c: 'عرض الطلب ←' },
    role_now: { s: 'تم تحديث حسابك — {site}', t: 'دور جديد على المنصة', b: 'أصبح حسابك الآن: {role}. المناطق المقابلة متاحة بالفعل في قائمتك.', c: 'استكشاف منطقتي ←' },
    status_suspended: { s: 'تم تعليق الحساب — {site}', t: 'تم تعليق الحساب', b: 'تم تعليق حسابك من قبل الإدارة. إذا كنت تعتقد أن هذا خطأ، تواصل مع الدعم لاستعادة الوصول.', c: 'التواصل مع الدعم ←' },
    status_active: { s: 'تمت إعادة تنشيط الحساب — {site}', t: 'أعيد تنشيط الحساب ✓', b: 'حسابك نشط من جديد. مرحباً بعودتك — تابع من حيث توقفت تماماً.', c: 'تسجيل الدخول ←' },
    course_done: { s: 'اكتملت الدورة — {site}', t: 'تهانينا، اكتملت الدورة! 🎉', b: 'أكملت جميع دروس «{subject}». أصدر شهادتك برمز تحقق فريد.', c: 'إصدار الشهادة ←' },
    team_now: { s: 'ضمن فريق المشروع — {site}', t: 'أنت جزء من فريق المشروع', b: 'تم ربطك بفريق المشروع بالوظيفة «{subject}» — اسمك يظهر الآن في صفحة «من نحن» على المنصة وبطاقة عضويتك متاحة.', c: 'عرض صفحة «من نحن» ←' },
    ref_new: { s: 'تم قبول الدعوة — {site}', t: 'تم قبول الدعوة 🎁', b: 'أنشأ {name} الحساب برمز دعوتك — ربحت +50 نقطة. تابع مدعوينك ونقاطك في صفحة الإحالات.', c: 'عرض إحالاتي ←' },
    qa_new: { s: 'سؤال جديد من طالب — {site}', t: 'سؤال جديد في درس', b: 'طرح {name} سؤالاً في دورة «{subject}». أجب في الدرس ليتمكن الطالب من مواصلة التعلم.', c: 'الرد على السؤال ←' },
    as_graded: { s: 'تم تقييم الواجب — {site}', t: 'تم تقييم واجبك 📝', b: 'تم تقييم الواجب «{subject}» — الدرجة: {grade}. افتح صفحة الواجبات لعرض الورقة الكاملة وملاحظات المدرّب.', c: 'عرض واجبي ←' },
    inst_req: { s: 'طلب انضمام جديد — {site}', t: 'طلب انضمام إلى المؤسسة', b: 'طلب {name} الانضمام إلى مؤسسة «{subject}». وافق على الطلب أو ارفضه من إدارة الأعضاء.', c: 'إدارة الأعضاء ←' },
    live_soon: { s: 'تم تحديد موعد درس مباشر — {site}', t: 'درس مباشر على الجدول 🔴', b: 'لدورة «{subject}» درس مباشر: «{title}» في {when}. افتح صفحة المباشر في ذلك الوقت — العد التنازلي والغرفة بانتظارك.', c: 'افتح صفحة المباشر ←' },
    path_cert: { s: 'تم إصدار شهادة المسار — {site}', t: 'شهادة مسارك جاهزة 🎓', b: 'أكملت المسار «{subject}» — أُصدرت الشهادة بالرمز {code}. تحقق منها علنياً أو نزّل ملف PDF.', c: 'شهاداتي ←' },
  },
  sw: {
    qa_answered: { s: 'Swali limejibiwa — {site}', t: 'Swali lako limeshuliwa', b: 'Mwalimu amejibu swali lako «{subject}». Fungua somo usome jibu kamili.', c: 'Ona jibu →' },
    kyc_ok: { s: 'Uthibitisho umekubaliwa — {site}', t: 'Utambulisho umethibitishwa ✓', b: 'Uthibitisho wako umekubaliwa. Unapata beji ya uthibitisho kwenye wasifu na kutoa kwa kikomo kidogo.', c: 'Fungua dashibodi yangu →' },
    kyc_no: { s: 'Uthibitisho haujakubaliwa — {site}', t: 'Uthibitisho haujakubaliwa', b: 'Uthibitisho wa utambulisho haujakubaliwa wakati huu. Unaweza kupitia taarifa zako na kuwasilisha tena wakati wowote.', c: 'Wasilisha tena →' },
    inst_ok: { s: 'Uanachama umekubaliwa — {site}', t: 'Karibu katika taasisi', b: 'Uanachama wako katika «{subject}» umekubaliwa — kamari na shughuli za taasisi sasa zinaonekana kwako.', c: 'Fungua eneo langu →' },
    inst_no: { s: 'Ombi la uanachama limekataliwa — {site}', t: 'Ombi limekataliwa', b: 'Ombi lako la kujiunga na «{subject}» limekataliwa. Wasiliana na taasisi kwa maelezo zaidi.', c: 'Ona taasisi →' },
    material_ok: { s: 'Nyaraka imekubaliwa — {site}', t: 'Nyaraka yako ipo sokoni', b: '«{subject}» imekubaliwa na sasa ipo kwenye duka la nyaraka. Mauzo mema!', c: 'Ona nyaraka zangu →' },
    material_no: { s: 'Nyaraka haijakubaliwa — {site}', t: 'Nyaraka haijakubaliwa', b: '«{subject}» haipiti ulinzaji. Kagua maelezo na ubora wa faili kisha wasilisha tena.', c: 'Kagua nyaraka →' },
    mat_sale: { s: 'Ununuzi mpya wa nyaraka yako — {site}', t: 'Ununuzi mpya unasubiri', b: '«{subject}» una ununuzi unasubiri idhini yako. Thibitisha uthibitisho wa malipo ili mnunuzi apate faili.', c: 'Fungua nyaraka →' },
    mat_ready: { s: 'Ununuzi umekubaliwa — {site}', t: 'Nyaraka tayari kupakuliwa', b: 'Ununuzi wa «{subject}» umekubaliwa — faili lipo kwenye eneo lako la nyaraka.', c: 'Pakua →' },
    ad_ok: { s: 'Tangazo limekubaliwa — {site}', t: 'Tangazo limekubaliwa ✓', b: '«{subject}» limekubaliwa na tayari linapata maonesho. Fuata matokeo kwenye dashibodi.', c: 'Ona kampeni →' },
    ad_no: { s: 'Tangazo halijakubaliwa — {site}', t: 'Tangazo halijakubaliwa', b: '«{subject}» halipiti ulinzaji. Kagua maudhui (picha na maandishi) kisha wasilisha tena bila malipo.', c: 'Kagua tangazo →' },
    partner_on: { s: 'Ushirikiano unafanya kazi — {site}', t: 'Ushirikiano huu unafanya kazi', b: 'Ushirikiano «{subject}» umeanzishwa — sasa unaweza kudhibiti kampeni, makala na ripoti kwenye eneo lako.', c: 'Fungua dashibodi ya mshirika →' },
    path_ok: { s: 'Usajili wa njia umethibitishwa — {site}', t: 'Njia imeanza', b: 'Umeanza njia ya «{subject}» — kozi zinafungwa kwa mpangilio, moja baada ya jingine. Safari njema!', c: 'Ona njia →' },
    badge: { s: 'Beji mpya — {site}', t: 'Beji mpya 🏅', b: 'Umepata beji ya «{subject}». Ione kwenye wasifu wako uionyeshe kwa jumuiya.', c: 'Ona mafanikio →' },
    ticket_done: { s: 'Ombi lime suluhishwa — {site}', t: 'Ombi lako limesuluhishwa', b: 'Ombi «{subject}» limehifadhiwa kama limeluliwa na timu yetu. Ukihitaji kitu kingine, fungua ombi jipya.', c: 'Ona ombi →' },
    role_now: { s: 'Akaunti yako imesasishwa — {site}', t: 'Wadhifa mpya kwenye jukwaa', b: 'Akaunti yako sasa ni: {role}. Maeneo husika tayari yapo kwenye menyu yako.', c: 'Chunguza eneo langu →' },
    status_suspended: { s: 'Akaunti imesimamishwa — {site}', t: 'Akaunti imesimamishwa', b: 'Akaunti yako imesimamishwa na utawala. Ukiwa na imani kuwa hili ni makosa, wasiliana na usaidizi.', c: 'Wasiliana na usaidizi →' },
    status_active: { s: 'Akaunti imerejeshwa — {site}', t: 'Akaunti imerejeshwa ✓', b: 'Akaunti yako iko hai tena. Karibu tena — endelea pale ulipoacha.', c: 'Ingia →' },
    course_done: { s: 'Kozi imekamilika — {site}', t: 'Hongera, kozi imekamilika! 🎉', b: 'Umekamilisha somo zote za «{subject}». To cheti chako chenye msimbo wa kipekee wa uthibitisho.', c: 'Toa cheti →' },
    team_now: { s: 'Umeorodheshwa kwenye timu ya mradi — {site}', t: 'Wewe ni sehemu ya timu ya mradi', b: 'Umeunganishwa na timu ya mradi kwa wadhifa wa «{subject}» — jina lako linaonekana tayari kwenye ukurasa wa Kuhusu wa jukwaa na kadi yako ya uwanachama ipo.', c: 'Ona ukurasa wa Kuhusu →' },
    ref_new: { s: 'Mwaliko umekubaliwa — {site}', t: 'Mwaliko umekubaliwa 🎁', b: '{name} alifungua akaunti kwa MSIMBO wako wa mwaliko — umepata pointi +50. Fuata walioalikwa na pointi zako kwenye ukurasa wa rufaa.', c: 'Ona rufaa zangu →' },
    qa_new: { s: 'Swali jipya la mwanafunzi — {site}', t: 'Swali jipya kwenye somo', b: '{name} aliuliza swali kwenye kozi ya «{subject}». Jibu kwenye somo ili mwanafunzi aendelee kujifunza.', c: 'Jibu swali →' },
    as_graded: { s: 'Kazi imepatiwa alama — {site}', t: 'Kazi yako imepatiwa alama 📝', b: 'Kazi ya «{subject}» imepatiwa alama — alama: {grade}. Fungua ukurasa wa kazi kuona jedwali kamili na maoni ya mwalimu.', c: 'Ona kazi yangu →' },
    inst_req: { s: 'Ombi jipya la uanachama — {site}', t: 'Ombi la kujiunga na taasisi', b: '{name} aliomba kujiunga na taasisi ya «{subject}». Idhini au kataa ombi kwenye usimamizi wa wanachama.', c: 'Simamia wanachama →' },
    live_soon: { s: 'Darasa la moja kwa moja limewekwa — {site}', t: 'Darasa la moja kwa moja kwenye kalenda 🔴', b: 'Kozi ya «{subject}» ina darasa la moja kwa moja: «{title}», saa {when}. Fungua ukurasa wa Moja kwa moja wakati huo — kaunta na chumba vinakusubiri.', c: 'Fungua ukurasa wa Moja kwa moja →' },
    path_cert: { s: 'Cheti cha njia kimetolewa — {site}', t: 'Cheti chako cha njia kiko tayari 🎓', b: 'Ulikamilisha njia ya «{subject}» — cheti kilitolewa kwa kode {code}. Thibitisha hadharani au pakua PDF.', c: 'Vyeti vyangu →' },
  },
  zh: {
    qa_answered: { s: '问题已回复 — {site}', t: '您的问题已得到回复', b: '讲师已回复您的提问「{subject}」。打开课程查看完整回答。', c: '查看回答 →' },
    kyc_ok: { s: '认证已通过 — {site}', t: '身份认证已通过 ✓', b: '您的认证已通过。您将获得个人资料上的认证徽章，并可以以更低的门槛提现。', c: '打开我的面板 →' },
    kyc_no: { s: '认证未通过 — {site}', t: '认证未通过', b: '本次身份认证未通过。您可以核对资料后随时重新提交。', c: '重新提交 →' },
    inst_ok: { s: '加入申请已通过 — {site}', t: '欢迎加入机构', b: '您加入「{subject}」的申请已通过 — 机构的佣金与活动现已对您可见。', c: '打开我的区域 →' },
    inst_no: { s: '加入申请被拒绝 — {site}', t: '加入申请被拒绝', b: '您加入「{subject}」的申请被拒绝。如需详情请联系该机构。', c: '浏览机构 →' },
    material_ok: { s: '资料已通过 — {site}', t: '您的资料已上架', b: '「{subject}」已通过审核，现已在资料商店上架。祝销售顺利！', c: '查看我的资料 →' },
    material_no: { s: '资料未通过 — {site}', t: '资料未通过审核', b: '「{subject}」未通过审核。请检查描述与文件质量后重新提交。', c: '检查资料 →' },
    mat_sale: { s: '您的资料有新订单 — {site}', t: '新订单待确认', b: '「{subject}」有一笔订单等待您的批准。请确认付款凭证，买家即可获取文件。', c: '打开资料 →' },
    mat_ready: { s: '订单已批准 — {site}', t: '资料可以下载了', b: '「{subject}」的订单已批准 — 文件现已在您的资料区可用。', c: '下载 →' },
    ad_ok: { s: '广告已通过 — {site}', t: '广告已通过 ✓', b: '「{subject}」已通过并开始投放曝光。请在面板查看效果。', c: '查看广告系列 →' },
    ad_no: { s: '广告未通过 — {site}', t: '广告未通过审核', b: '「{subject}」未通过审核。请检查素材（图片与文字）后免费重新提交。', c: '检查广告 →' },
    partner_on: { s: '合作伙伴已激活 — {site}', t: '合作伙伴关系已激活', b: '合作伙伴「{subject}」已激活 — 您现在可以在自己的区域管理广告系列、文章与报告。', c: '打开合作伙伴面板 →' },
    path_ok: { s: '学习路径报名已确认 — {site}', t: '路径已开始', b: '您已开始「{subject}」学习路径 — 课程按顺序逐一解锁。祝学习愉快！', c: '查看路径 →' },
    badge: { s: '解锁新徽章 — {site}', t: '解锁新徽章 🏅', b: '您获得了「{subject}」徽章。在个人资料中查看并向社区展示。', c: '查看成就 →' },
    ticket_done: { s: '请求已解决 — {site}', t: '您的请求已解决', b: '我们的团队已将请求「{subject}」标记为已解决。如还需帮助，请提交新请求。', c: '查看请求 →' },
    role_now: { s: '您的账户已更新 — {site}', t: '平台角色已变更', b: '您的账户现在是：{role}。对应的区域已在菜单中开放。', c: '探索我的区域 →' },
    status_suspended: { s: '账户已被停用 — {site}', t: '账户已被停用', b: '您的账户已被管理员停用。如果您认为这是误判，请联系客服恢复访问。', c: '联系客服 →' },
    status_active: { s: '账户已恢复 — {site}', t: '账户已恢复 ✓', b: '您的账户已重新激活。欢迎回来 — 从上次中断的地方继续。', c: '登录 →' },
    course_done: { s: '课程已完成 — {site}', t: '恭喜，课程完成！🎉', b: '您已完成「{subject}」的全部课程。现在可申领带有唯一验证码的证书。', c: '申领证书 →' },
    team_now: { s: '已列入项目团队 — {site}', t: '您已成为项目团队的一员', b: '您已以「{subject}」职位加入项目团队 — 您的名字现已显示在平台的“关于”页面上，您的成员证章也已可用。', c: '查看“关于”页面 →' },
    ref_new: { s: '邀请已被接受 — {site}', t: '邀请已被接受 🎁', b: '{name} 使用您的邀请码注册了账户 — 您获得了 +50 积分。请在推荐页面查看您的邀请与积分。', c: '查看我的推荐 →' },
    qa_new: { s: '学生的新提问 — {site}', t: '课程中有新提问', b: '{name} 在课程「{subject}」中提出了问题。请在课程中回复，让学生继续学习。', c: '回复提问 →' },
    as_graded: { s: '作业已评分 — {site}', t: '您的作业已评分 📝', b: '作业「{subject}」已评分 — 成绩：{grade}。打开作业页面查看完整评分表和讲师反馈。', c: '查看我的作业 →' },
    inst_req: { s: '新的加入申请 — {site}', t: '机构加入申请', b: '{name} 申请加入机构「{subject}」。请在成员管理中批准或拒绝该申请。', c: '管理成员 →' },
    live_soon: { s: '已安排直播课 — {site}', t: '日历上有直播课 🔴', b: '课程「{subject}」有一节直播课：「{title}」，时间 {when}。届时打开直播页面——倒计时和教室都在等你。', c: '打开直播页面 →' },
    path_cert: { s: '已颁发学习路径证书 — {site}', t: '你的路径证书已就绪 🎓', b: '你完成了路径「{subject}」——证书已以编号 {code} 颁发。可公开验证或下载 PDF。', c: '查看我的证书 →' },
  },
}

/** Busca segura: idioma inválido → pt; evento inválido → nunca devolve undefined. */
export function mbOf(lang: MailLang | string | null | undefined, key: MbKey): MbEntry {
  const l = (Object.prototype.hasOwnProperty.call(MB, String(lang)) ? lang : 'pt') as MailLang
  return MB[l][key]
}

/** Rótulos de cargo para o e-mail «novo papel» — usados no mailer. */
const ROLE_LABELS: Record<MailLang, Record<string, string>> = {
  pt: { student: 'Estudante', instructor: 'Formador', admin: 'Administrador', organisation: 'Instituição', partner: 'Parceiro' },
  en: { student: 'Student', instructor: 'Instructor', admin: 'Administrator', organisation: 'Institution', partner: 'Partner' },
  es: { student: 'Estudiante', instructor: 'Formador', admin: 'Administrador', organisation: 'Institución', partner: 'Aliado' },
  fr: { student: 'Étudiant', instructor: 'Formateur', admin: 'Administrateur', organisation: 'Institution', partner: 'Partenaire' },
  de: { student: 'Studierende(r)', instructor: 'Trainer(in)', admin: 'Administrator(in)', organisation: 'Institution', partner: 'Partner' },
  ar: { student: 'طالب', instructor: 'مدرّب', admin: 'مدير', organisation: 'مؤسسة', partner: 'شريك' },
  sw: { student: 'Mwanafunzi', instructor: 'Mwalimu', admin: 'Msimamizi', organisation: 'Taasisi', partner: 'Mshirika' },
  zh: { student: '学生', instructor: '讲师', admin: '管理员', organisation: '机构', partner: '合作伙伴' },
}

export function roleI18n(lang: MailLang | string | null | undefined, role: string): string {
  const l = (Object.prototype.hasOwnProperty.call(ROLE_LABELS, String(lang)) ? lang : 'pt') as MailLang
  return ROLE_LABELS[l][role] || role
}
