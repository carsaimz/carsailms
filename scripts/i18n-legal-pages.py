# -*- coding: utf-8 -*-
"""v2.164 (EH): legal pages content — n.dmca/n.cookies + dm.* (8 sections) + ck.* (6 sections) ×8 languages."""
import io, re

S = {}

# ─── PT ───
S['pt'] = {
    'n.dmca': 'DMCA', 'n.cookies': 'Cookies',
    'dm.updated': 'Documento actualizado em Novembro de 2026.',
    'dm.t1': 'Compromisso com os direitos de autor',
    'dm.b1': 'O Carsai LMS respeita os direitos de propriedade intelectual de terceiros e espera o mesmo de todos os seus utilizadores. Não é permitido publicar cursos, materiais, imagens, vídeos, áudio ou textos cujos direitos não pertencem ao autor ou que não estejam devidamente licenciados. Respondemos a notificações válidas de remoção ao abrigo do Digital Millennium Copyright Act (DMCA, 17 U.S.C. § 512) e segundo princípios equivalentes noutras jurisdições, aplicando-as a qualquer conteúdo carregado para a plataforma (aulas, materiais, imagens de perfil, publicações do blog e documentos).',
    'dm.t2': 'Agente designado para direitos de autor',
    'dm.b2': 'As notificações de violação de direitos de autor devem ser enviadas ao agente designado: carsaimozambique@gmail.com, com o assunto «DMCA». Em alternativa, o titular pode abrir um ticket de suporte dentro da plataforma. Para uma resposta mais rápida, indique sempre o URL exacto do conteúdo em causa.',
    'dm.t3': 'Elementos de uma notificação válida',
    'dm.b3': 'Para ser processada, a notificação deve incluir: (1) identificação da obra protegida que alega estar violada; (2) identificação do material alegadamente infractor, com o URL exacto onde se encontra na plataforma; (3) os seus dados de contacto (nome completo, morada, telefone e e-mail); (4) uma declaração de que acredita, de boa-fé, que a utilização não é autorizada pelo titular, pelo seu agente ou pela lei; (5) uma declaração, sob pena de perjúrio, de que a informação é exacta e de que é o titular dos direitos ou está autorizado a agir em seu nome; e (6) a sua assinatura física ou eletrónica.',
    'dm.t4': 'O que acontece depois de recebermos uma notificação',
    'dm.b4': 'Recebida uma notificação com todos os elementos, avaliamo-la num prazo razoável. Se for considerada válida, o conteúdo é removido ou o acesso é desactivado, o responsável pelo conteúdo é notificado da remoção e do motivo, e o caso é registado para efeitos da política de reincidentes. A notificação e o resultado podem ser partilhados com o responsável pelo conteúdo para que possa exercer o seu direito de resposta.',
    'dm.t5': 'Contra-notificação',
    'dm.b5': 'O utilizador cujo conteúdo foi removido pode enviar uma contra-notificação ao agente designado, indicando: a identificação do conteúdo removido e o local onde aparecia; os seus dados de contacto; uma declaração, sob pena de perjúrio, de que acredita de boa-fé que a remoção resultou de erro ou de identificação enganosa; e o consentimento à jurisdição do tribunal competente. Recebida uma contra-notificação válida, enviamo-la ao autor da notificação original e o conteúdo pode ser reposto em 10 a 14 dias úteis, salvo se esse autor notificar que iniciou uma acção judicial.',
    'dm.t6': 'Infractores reincidentes',
    'dm.b6': 'Em caso de violações repetidas de direitos de autor, terminamos as contas dos utilizadores responsáveis e recusamos novos registos das mesmas pessoas ou organizações, de acordo com a política de reincidentes da plataforma.',
    'dm.t7': 'Falsas notificações',
    'dm.b7': 'Sob o DMCA (17 U.S.C. § 512(f)), quem envia intencionalmente uma notificação ou contra-notificação sabidamente falsa pode responder por danos, incluindo custas judiciais e honorários de advogados. Pedimos a todos os remetentes que verifiquem os factos antes de submeter.',
    'dm.t8': 'Contacto',
    'dm.b8': 'Envie notificações, contra-notificações e questões sobre direitos de autor para carsaimozambique@gmail.com (assunto: «DMCA») ou abra um ticket de suporte na plataforma. Respondemos normalmente dentro de 5 dias úteis.',
    'ck.updated': 'Documento actualizado em Novembro de 2026.',
    'ck.t1': 'O que são cookies',
    'ck.b1': 'Cookies são pequenos ficheiros que um site guarda no seu navegador ou aparelho para funcionar correctamente e lembrar escolhas entre visitas. A plataforma também usa armazenamento local do navegador (localStorage) para guardar preferências e caches de leitura — os dois mecanismos funcionam de forma semelhante.',
    'ck.t2': 'Os cookies que utilizamos',
    'ck.b2': 'Utilizamos duas categorias: (1) cookies e armazenamento ESSENCIAIS — sessão e autenticação (manter-se ligado), segurança e funcionamento do serviço; não podem ser desligados, porque sem eles não é possível iniciar sessão ou manter a conta segura; e (2) de PREFERÊNCIA — lembram as suas escolhas na plataforma: idioma, tema/ambiente visual, modo leve, posição do chatbot e outras configurações da área «Definições».',
    'ck.t3': 'Serviços de terceiros',
    'ck.b3': 'Quando usamos serviços de terceiros, cada um pode definir os seus próprios cookies nos seus domínios: Google Fonts (tipografia), Firebase (notificações push), processadores de pagamento (Stripe, PayPal, M-Pesa, e-Mola) no decurso do checkout, e a tradução temporária de conteúdos via Google Translate quando escolhe um idioma não português. Estas integrações não nos dão acesso aos cookies de terceiros nem vice-versa.',
    'ck.t4': 'Publicidade e rastreamento',
    'ck.b4': 'Não colocamos cookies de publicidade rastreadora próprios. A área de anúncios da plataforma apresenta conteúdo sponsorizado dentro do site sem trackers próprios; qualquer anúncio externo obedece à política de cookies do respectivo fornecedor, que pode ser consultada no anúncio.',
    'ck.t5': 'Como controlar os cookies',
    'ck.b5': 'Todos os navegadores modernos permitem bloquear ou eliminar cookies nas definições de privacidade. Bloquear os cookies essenciais impede o início de sessão e o funcionamento da conta; pode eliminar cookies de preferência a qualquer momento sem perder dados — as escolhas são simplesmente repostas quando voltar a ajustá-las. As preferências da plataforma podem também ser alteradas a qualquer momento em «Definições».',
    'ck.t6': 'Alterações e contacto',
    'ck.b6': 'Podemos actualizar esta Política para reflectir alterações no serviço ou na lei; a versão vigente está sempre nesta página. Para questões sobre cookies ou privacidade, contacte: carsaimozambique@gmail.com (assunto: «Privacidade»).',
}

# ─── EN ───
S['en'] = {
    'n.dmca': 'DMCA', 'n.cookies': 'Cookie Policy',
    'dm.updated': 'Document updated in November 2026.',
    'dm.t1': 'Commitment to copyright',
    'dm.b1': 'Carsai LMS respects the intellectual property rights of others and expects the same from all its users. Publishing courses, materials, images, videos, audio or texts whose rights do not belong to the author or that are not properly licensed is not allowed. We respond to valid takedown notices under the Digital Millennium Copyright Act (DMCA, 17 U.S.C. § 512) and equivalent principles in other jurisdictions, applying them to any content uploaded to the platform (lessons, materials, profile images, blog posts and documents).',
    'dm.t2': 'Designated copyright agent',
    'dm.b2': 'Copyright infringement notices must be sent to the designated agent: carsaimozambique@gmail.com, with the subject «DMCA». Alternatively, the rights holder can open a support ticket inside the platform. For a faster response, always include the exact URL of the content in question.',
    'dm.t3': 'Elements of a valid notice',
    'dm.b3': 'To be processed, the notice must include: (1) identification of the copyrighted work claimed to have been infringed; (2) identification of the allegedly infringing material, with the exact URL where it is found on the platform; (3) your contact details (full name, address, telephone and e-mail); (4) a statement that you believe, in good faith, that the use is not authorised by the rights holder, its agent or the law; (5) a statement, under penalty of perjury, that the information is accurate and that you are the rights holder or authorised to act on their behalf; and (6) your physical or electronic signature.',
    'dm.t4': 'What happens after we receive a notice',
    'dm.b4': 'Once a notice with all the elements is received, we review it within a reasonable time. If it is considered valid, the content is removed or access is disabled, the person responsible for the content is notified of the removal and its reason, and the case is recorded for the repeat-infringer policy. The notice and the outcome may be shared with the content owner so they can exercise the right of response.',
    'dm.t5': 'Counter-notice',
    'dm.b5': 'The user whose content was removed may send a counter-notice to the designated agent, indicating: identification of the removed content and the place where it appeared; their contact details; a statement, under penalty of perjury, that they believe in good faith that the removal resulted from mistake or misidentification; and consent to the jurisdiction of the competent court. Once a valid counter-notice is received, we forward it to the original notifier and the content may be restored in 10 to 14 business days, unless that notifier informs us that court action has been filed.',
    'dm.t6': 'Repeat infringers',
    'dm.b6': 'In the event of repeated copyright violations, we terminate the accounts of the responsible users and refuse new registrations from the same people or organisations, in accordance with the repeat-infringer policy of the platform.',
    'dm.t7': 'False notices',
    'dm.b7': 'Under the DMCA (17 U.S.C. § 512(f)), anyone who knowingly sends a materially false notice or counter-notice may be liable for damages, including court costs and legal fees. We ask all senders to verify the facts before submitting.',
    'dm.t8': 'Contact',
    'dm.b8': 'Send notices, counter-notices and copyright questions to carsaimozambique@gmail.com (subject: «DMCA») or open a support ticket on the platform. We usually reply within 5 business days.',
    'ck.updated': 'Document updated in November 2026.',
    'ck.t1': 'What cookies are',
    'ck.b1': 'Cookies are small files a website stores in your browser or device to work correctly and remember choices between visits. The platform also uses browser local storage (localStorage) to save preferences and read caches — the two mechanisms work in a similar way.',
    'ck.t2': 'The cookies we use',
    'ck.b2': 'We use two categories: (1) ESSENTIAL cookies and storage — session and authentication (staying signed in), security and service operation; they cannot be switched off, because without them it is impossible to sign in or keep the account safe; and (2) PREFERENCE cookies — they remember your choices on the platform: language, visual theme/environment, lite mode, chatbot position and other settings from the «Settings» area.',
    'ck.t3': 'Third-party services',
    'ck.b3': 'When we use third-party services, each one may set its own cookies on its domains: Google Fonts (typography), Firebase (push notifications), payment processors (Stripe, PayPal, M-Pesa, e-Mola) during checkout, and the temporary translation of content via Google Translate when you choose a non-Portuguese language. These integrations do not give us access to third-party cookies, nor the other way around.',
    'ck.t4': 'Advertising and tracking',
    'ck.b4': 'We do not set our own tracking advertising cookies. The ads area of the platform shows sponsored content inside the site without our own trackers; any external ad follows the cookie policy of its provider, which can be consulted on the ad itself.',
    'ck.t5': 'How to control cookies',
    'ck.b5': 'All modern browsers let you block or delete cookies in the privacy settings. Blocking essential cookies prevents sign-in and the account from working; you can delete preference cookies at any time without losing data — choices are simply set again when you adjust them. Platform preferences can also be changed at any time in «Settings».',
    'ck.t6': 'Changes and contact',
    'ck.b6': 'We may update this Policy to reflect changes in the service or the law; the current version is always on this page. For questions about cookies or privacy, contact: carsaimozambique@gmail.com (subject: «Privacy»).',
}

# ─── ES ───
S['es'] = {
    'n.dmca': 'DMCA', 'n.cookies': 'Política de cookies',
    'dm.updated': 'Documento actualizado en noviembre de 2026.',
    'dm.t1': 'Compromiso con los derechos de autor',
    'dm.b1': 'Carsai LMS respeta los derechos de propiedad intelectual de terceros y espera lo mismo de todos sus usuarios. No está permitido publicar cursos, materiales, imágenes, vídeos, audio o textos cuyos derechos no pertenezcan al autor o que no estén debidamente licenciados. Respondemos a notificaciones válidas de retirada conforme al Digital Millennium Copyright Act (DMCA, 17 U.S.C. § 512) y principios equivalentes en otras jurisdicciones, aplicándolos a cualquier contenido subido a la plataforma (lecciones, materiales, imágenes de perfil, publicaciones del blog y documentos).',
    'dm.t2': 'Agente designado para derechos de autor',
    'dm.b2': 'Las notificaciones de infracción de derechos de autor deben enviarse al agente designado: carsaimozambique@gmail.com, con el asunto «DMCA». Como alternativa, el titular puede abrir un ticket de soporte dentro de la plataforma. Para una respuesta más rápida, incluya siempre el URL exacto del contenido en cuestión.',
    'dm.t3': 'Elementos de una notificación válida',
    'dm.b3': 'Para ser procesada, la notificación debe incluir: (1) identificación de la obra protegida que alega estar infringida; (2) identificación del material presuntamente infractor, con el URL exacto donde se encuentra en la plataforma; (3) sus datos de contacto (nombre completo, dirección, teléfono y correo electrónico); (4) una declaración de que cree, de buena fe, que el uso no está autorizado por el titular, su agente o la ley; (5) una declaración, bajo pena de perjurio, de que la información es exacta y de que es el titular de los derechos o está autorizado a actuar en su nombre; y (6) su firma física o electrónica.',
    'dm.t4': 'Qué ocurre después de recibir una notificación',
    'dm.b4': 'Recibida una notificación con todos los elementos, la evaluamos en un plazo razonable. Si se considera válida, el contenido se elimina o el acceso se desactiva, se notifica al responsable del contenido la retirada y su motivo, y el caso se registra a efectos de la política de reincidentes. La notificación y el resultado pueden compartirse con el responsable del contenido para que pueda ejercer su derecho de respuesta.',
    'dm.t5': 'Contranotificación',
    'dm.b5': 'El usuario cuyo contenido fue retirado puede enviar una contranotificación al agente designado, indicando: la identificación del contenido retirado y el lugar donde aparecía; sus datos de contacto; una declaración, bajo pena de perjurio, de que cree de buena fe que la retirada se debió a un error o a una identificación equivocada; y el consentimiento a la jurisdicción del tribunal competente. Recibida una contranotificación válida, la reenviamos al autor de la notificación original y el contenido puede restablecerse en 10 a 14 días hábiles, salvo que ese autor nos informe de que inició una acción judicial.',
    'dm.t6': 'Infractores reincidentes',
    'dm.b6': 'En caso de violaciones repetidas de derechos de autor, terminamos las cuentas de los usuarios responsables y rechazamos nuevos registros de las mismas personas u organizaciones, conforme a la política de reincidentes de la plataforma.',
    'dm.t7': 'Notificaciones falsas',
    'dm.b7': 'Bajo el DMCA (17 U.S.C. § 512(f)), quien envíe intencionalmente una notificación o contranotificación sabidamente falsa puede responder por daños, incluidos costas judiciales y honorarios de abogados. Pedimos a todos los remitentes que verifiquen los hechos antes de enviar.',
    'dm.t8': 'Contacto',
    'dm.b8': 'Envíe notificaciones, contranotificaciones y preguntas sobre derechos de autor a carsaimozambique@gmail.com (asunto: «DMCA») o abra un ticket de soporte en la plataforma. Respondemos normalmente dentro de 5 días hábiles.',
    'ck.updated': 'Documento actualizado en noviembre de 2026.',
    'ck.t1': 'Qué son las cookies',
    'ck.b1': 'Las cookies son pequeños archivos que un sitio guarda en su navegador o dispositivo para funcionar correctamente y recordar elecciones entre visitas. La plataforma también usa el almacenamiento local del navegador (localStorage) para guardar preferencias y cachés de lectura — los dos mecanismos funcionan de forma similar.',
    'ck.t2': 'Las cookies que utilizamos',
    'ck.b2': 'Usamos dos categorías: (1) cookies y almacenamiento ESENCIALES — sesión y autenticación (mantener la sesión iniciada), seguridad y funcionamiento del servicio; no pueden desactivarse, porque sin ellos no es posible iniciar sesión ni mantener la cuenta segura; y (2) de PREFERENCIA — recuerdan sus elecciones en la plataforma: idioma, tema/entorno visual, modo ligero, posición del chatbot y otras configuraciones del área «Ajustes».',
    'ck.t3': 'Servicios de terceros',
    'ck.b3': 'Cuando usamos servicios de terceros, cada uno puede definir sus propias cookies en sus dominios: Google Fonts (tipografía), Firebase (notificaciones push), procesadores de pago (Stripe, PayPal, M-Pesa, e-Mola) durante el checkout, y la traducción temporal de contenidos vía Google Translate cuando elige un idioma no portugués. Estas integraciones no nos dan acceso a las cookies de terceros ni viceversa.',
    'ck.t4': 'Publicidad y rastreo',
    'ck.b4': 'No colocamos cookies propias de publicidad rastreadora. El área de anuncios de la plataforma muestra contenido patrocinado dentro del sitio sin trackers propios; cualquier anuncio externo obedece a la política de cookies de su proveedor, que puede consultarse en el anuncio.',
    'ck.t5': 'Cómo controlar las cookies',
    'ck.b5': 'Todos los navegadores modernos permiten bloquear o eliminar cookies en los ajustes de privacidad. Bloquear las cookies esenciales impide iniciar sesión y el funcionamiento de la cuenta; puede eliminar cookies de preferencia en cualquier momento sin perder datos — las elecciones simplemente se restablecen cuando vuelva a ajustarlas. Las preferencias de la plataforma también pueden cambiarse en cualquier momento en «Ajustes».',
    'ck.t6': 'Cambios y contacto',
    'ck.b6': 'Podemos actualizar esta Política para reflejar cambios en el servicio o en la ley; la versión vigente está siempre en esta página. Para preguntas sobre cookies o privacidad, contacte: carsaimozambique@gmail.com (asunto: «Privacidad»).',
}

# ─── FR ───
S['fr'] = {
    'n.dmca': 'DMCA', 'n.cookies': 'Politique de cookies',
    'dm.updated': 'Document mis à jour en novembre 2026.',
    'dm.t1': 'Engagement en matière de droits dauteur',
    'dm.b1': 'Carsai LMS respecte les droits de propriété intellectuelle des tiers et attend la même chose de tous ses utilisateurs. Il est interdit de publier des cours, des supports, des images, des vidéos, des contenus audio ou des textes dont les droits ne appartiennent pas au titre de lauteur ou qui ne sont pas correctement licenciés. Nous répondons aux avis de retrait valides en vertu du Digital Millennium Copyright Act (DMCA, 17 U.S.C. § 512) et selon des principes équivalents dans les autres juridictions, en les appliquant à tout contenu téléversé sur la plateforme (leçons, supports, images de profil, articles du blog et documents).',
    'dm.t2': 'Agent désigné pour les droits dauteur',
    'dm.b2': 'Les avis de violation de droits dauteur doivent être envoyés à lagent désigné : carsaimozambique@gmail.com, avec le sujet « DMCA ». En alternative, le titulaire peut ouvrir un ticket de support dans la plateforme. Pour une réponse plus rapide, indiquez toujours le URL exact du contenu concerné.',
    'dm.t3': 'Éléments dun avis valide',
    'dm.b3': 'Pour être traité, lavis doit inclure : (1) lidentification de loeuvre protégée prétendument violée ; (2) lidentification du matériel prétendument contrefaisant, avec le URL exact où il se trouve sur la plateforme ; (3) vos coordonnées (nom complet, adresse, téléphone et courriel) ; (4) une déclaration selon laquelle vous croyez, de bonne foi, que lutilisation nest pas autorisée par le titulaire, son agent ou la loi ; (5) une déclaration, sous peine de parjure, que les informations sont exactes et que vous êtes le titulaire des droits ou autorisé à agir en son nom ; et (6) votre signature physique ou électronique.',
    'dm.t4': 'Ce qui se passe après la réception dun avis',
    'dm.b4': 'Une fois un avis complet reçu, nous lévaluons dans un délai raisonnable. Sil est jugé valide, le contenu est retiré ou son accès est désactivé, le responsable du contenu est informé du retrait et de son motif, et le cas est enregistré aux fins de la politique des récidivistes. Lavis et le résultat peuvent être partagés avec le responsable du contenu pour quil puisse exercer son droit de réponse.',
    'dm.t5': 'Contre-avis',
    'dm.b5': 'Lutilisateur dont le contenu a été retiré peut envoyer un contre-avis à lagent désigné, en indiquant : lidentification du contenu retiré et lendroit où il apparaissait ; ses coordonnées ; une déclaration, sous peine de parjure, quil croit de bonne foi que le retrait résulte dune erreur ou dune identification erronée ; et le consentement à la compétence du tribunal compétent. Après réception dun contre-avis valide, nous le transmettons à lauteur de lavis original et le contenu peut être rétabli en 10 à 14 jours ouvrables, sauf si cet auteur nous informe quune action en justice a été engagée.',
    'dm.t6': 'Récidivistes',
    'dm.b6': 'En cas de violations répétées de droits dauteur, nous clôturons les comptes des utilisateurs responsables et refusons de nouveaux enregistrements des mêmes personnes ou organisations, conformément à la politique de récidive de la plateforme.',
    'dm.t7': 'Avis mensongers',
    'dm.b7': 'En vertu du DMCA (17 U.S.C. § 512(f)), quiconque envoie sciemment un avis ou un contre-avis matériellement faux peut être tenu responsable de dommages-intérêts, y compris les frais de justice et les honoraires davocat. Nous demandons à tous les expéditeurs de vérifier les faits avant de soumettre.',
    'dm.t8': 'Contact',
    'dm.b8': 'Envoyez les avis, contre-avis et questions de droits dauteur à carsaimozambique@gmail.com (sujet : « DMCA ») ou ouvrez un ticket de support dans la plateforme. Nous répondons généralement dans les 5 jours ouvrables.',
    'ck.updated': 'Document mis à jour en novembre 2026.',
    'ck.t1': 'Que sont les cookies',
    'ck.b1': 'Les cookies sont de petits fichiers quun site enregistre dans votre navigateur ou appareil pour fonctionner correctement et mémoriser les choix entre les visites. La plateforme utilise aussi le stockage local du navigateur (localStorage) pour garder les préférences et les caches de lecture — les deux mécanismes fonctionnent de façon similaire.',
    'ck.t2': 'Les cookies que nous utilisons',
    'ck.b2': 'Nous utilisons deux catégories : (1) les cookies et le stockage ESSENTIELS — session et authentification (rester connecté), sécurité et fonctionnement du service ; ils ne peuvent pas être désactivés, car sans eux la connexion et la sécurité du compte sont impossibles ; et (2) les cookies de PRÉFÉRENCE — ils mémorisent vos choix dans la plateforme : langue, thème/environnement visuel, mode léger, position du chatbot et autres réglages de la zone « Paramètres ».',
    'ck.t3': 'Services tiers',
    'ck.b3': 'Lorsque nous utilisons des services tiers, chacun peut définir ses propres cookies sur ses domaines : Google Fonts (typographie), Firebase (notifications push), processeurs de paiement (Stripe, PayPal, M-Pesa, e-Mola) pendant le paiement, et la traduction temporaire des contenus via Google Translate lorsque vous choisissez une langue non portugaise. Ces intégrations ne nous donnent pas accès aux cookies tiers, ni réciproquement.',
    'ck.t4': 'Publicité et suivi',
    'ck.b4': 'Nous ne plaçons pas de cookies publicitaires de suivi qui nous soient propres. La zone annonces de la plateforme affiche du contenu sponsorisé dans le site sans trackers internes ; toute annonce externe obéit à la politique de cookies de son fournisseur, consultable sur la annonce.',
    'ck.t5': 'Comment contrôler les cookies',
    'ck.b5': 'Tous les navigateurs modernes permettent de bloquer ou supprimer les cookies dans les paramètres de confidentialité. Bloquer les cookies essentiels empêche la connexion et le fonctionnement du compte ; vous pouvez supprimer les cookies de préférence à tout moment sans perdre de données — les choix sont simplement réenregistrés lorsque vous les ajustez à nouveau. Les préférences de la plateforme se modifient aussi à tout moment dans « Paramètres ».',
    'ck.t6': 'Modifications et contact',
    'ck.b6': 'Nous pouvons mettre à jour cette Politique pour refléter les changements du service ou de la loi ; la version en vigueur est toujours sur cette page. Pour toute question sur les cookies ou la confidentialité, contactez : carsaimozambique@gmail.com (sujet : « Confidentialité »).',
}

# ─── DE ───
S['de'] = {
    'n.dmca': 'DMCA', 'n.cookies': 'Cookie-Richtlinie',
    'dm.updated': 'Dokument aktualisiert im November 2026.',
    'dm.t1': 'Bekenntnis zum Urheberrecht',
    'dm.b1': 'Carsai LMS respektiert die geistigen Eigentumsrechte Dritter und erwartet dasselbe von allen Nutzern. Es ist nicht erlaubt, Kurse, Materialien, Bilder, Videos, Audio oder Texte zu veröffentlichen, deren Rechte nicht beim Autor liegen oder die nicht ordnungsgemäss lizenziert sind. Wir antworten auf gültige Entfernungsmitteilungen nach dem Digital Millennium Copyright Act (DMCA, 17 U.S.C. § 512) und nach gleichwertigen Grundsätzen in anderen Rechtsordnungen und wenden sie auf alle Inhalte an, die auf die Plattform hochgeladen werden (Lektionen, Materialien, Profilbilder, Blogbeiträge und Dokumente).',
    'dm.t2': 'Beauftragter für Urheberrecht',
    'dm.b2': 'Mitteilungen über Urheberrechtsverletzungen sind an den beauftragten Agenten zu richten: carsaimozambique@gmail.com, mit dem Betreff «DMCA». Alternativ kann der Rechteinhaber ein Support-Ticket innerhalb der Plattform eröffnen. Für eine schnellere Antwort geben Sie immer den genauen URL des betreffenden Inhalts an.',
    'dm.t3': 'Elemente einer gültigen Mitteilung',
    'dm.b3': 'Um bearbeitet zu werden, muss die Mitteilung enthalten: (1) Identifikation des angeblich verletzten urheberrechtlich geschützten Werks; (2) Identifikation des angeblich rechtsverletzenden Materials, mit dem genauen URL, wo es auf der Plattform zu finden ist; (3) Ihre Kontaktdaten (vollständiger Name, Adresse, Telefon und E-Mail); (4) eine Erklärung, dass Sie gutgläubig glauben, dass die Nutzung nicht vom Rechteinhaber, seinem Agenten oder dem Gesetz autorisiert ist; (5) eine Erklärung unter Strafandrohung des Meineids, dass die Informationen korrekt sind und dass Sie der Rechteinhaber sind oder befugt sind, in dessen Namen zu handeln; und (6) Ihre physische oder elektronische Unterschrift.',
    'dm.t4': 'Was nach Eingang einer Mitteilung geschieht',
    'dm.b4': 'Nach Eingang einer Mitteilung mit allen Elementen prüfen wir sie innerhalb einer angemessenen Frist. Wird sie als gültig erachtet, wird der Inhalt entfernt oder der Zugang deaktiviert, der für den Inhalt Verantwortliche über die Entfernung und ihren Grund informiert und der Fall für die Wiederholungsrichtlinie protokolliert. Die Mitteilung und das Ergebnis können mit dem Inhaltsverantwortlichen geteilt werden, damit er sein Recht auf Antwort ausüben kann.',
    'dm.t5': 'Gegenmitteilung',
    'dm.b5': 'Der Nutzer, dessen Inhalt entfernt wurde, kann eine Gegenmitteilung an den beauftragten Agenten senden, mit Angabe von: Identifikation des entfernten Inhalts und dem Ort, an dem er erschien; seinen Kontaktdaten; einer Erklärung unter Meineidandrohung, dass er gutgläubig glaubt, dass die Entfernung auf einem Irrtum oder einer Fehlidentifikation beruhte; und der Zustimmung zur Gerichtsbarkeit des zuständigen Gerichts. Nach Eingang einer gültigen Gegenmitteilung leiten wir sie an den ursprünglichen Anmelder weiter, und der Inhalt kann innerhalb von 10 bis 14 Werktagen wiederhergestellt werden, es sei denn, dieser Anmelder teilt uns mit, dass gerichtliche Schritte eingeleitet wurden.',
    'dm.t6': 'Wiederholungstäter',
    'dm.b6': 'Bei wiederholten Urheberrechtsverletzungen kündigen wir die Konten der verantwortlichen Nutzer und lehnen neue Registrierungen derselben Personen oder Organisationen ab, gemäss der Wiederholungsrichtlinie der Plattform.',
    'dm.t7': 'Falsche Mitteilungen',
    'dm.b7': 'Nach dem DMCA (17 U.S.C. § 512(f)) kann jeder, der wissentlich eine materiell falsche Mitteilung oder Gegenmitteilung sendet, für Schäden haftbar gemacht werden, einschliesslich Gerichtskosten und Anwaltsgebühren. Wir bitten alle Absender, die Fakten vor dem Absenden zu prüfen.',
    'dm.t8': 'Kontakt',
    'dm.b8': 'Senden Sie Mitteilungen, Gegenmitteilungen und Fragen zum Urheberrecht an carsaimozambique@gmail.com (Betreff: «DMCA») oder eröffnen Sie ein Support-Ticket auf der Plattform. Wir antworten in der Regel innerhalb von 5 Werktagen.',
    'ck.updated': 'Dokument aktualisiert im November 2026.',
    'ck.t1': 'Was Cookies sind',
    'ck.b1': 'Cookies sind kleine Dateien, die eine Website in Ihrem Browser oder Gerät speichert, um korrekt zu funktionieren und Entscheidungen zwischen Besuchen zu merken. Die Plattform nutzt auch den lokalen Speicher des Browsers (localStorage), um Präferenzen und Lesecaches zu speichern — beide Mechanismen funktionieren ähnlich.',
    'ck.t2': 'Die Cookies, die wir verwenden',
    'ck.b2': 'Wir verwenden zwei Kategorien: (1) ESSENZIELLE Cookies und Speicher — Sitzung und Authentifizierung (angemeldet bleiben), Sicherheit und Betrieb des Dienstes; sie können nicht abgeschaltet werden, denn ohne sie ist keine Anmeldung oder kontosicherheit möglich; und (2) PRÄFERENZ-Cookies — sie merken sich Ihre Entscheidungen auf der Plattform: Sprache, visuelles Thema/Umfeld, Leichtmodus, Chatbot-Position und andere Einstellungen aus dem Bereich «Einstellungen».',
    'ck.t3': 'Dienste von Drittanbietern',
    'ck.b3': 'Wenn wir Dienste von Drittanbietern nutzen, kann jeder seine eigenen Cookies auf seinen Domänen setzen: Google Fonts (Typografie), Firebase (Push-Benachrichtigungen), Zahlungsabwickler (Stripe, PayPal, M-Pesa, e-Mola) während des Checkouts und die temporäre Übersetzung von Inhalten über Google Translate, wenn Sie eine nicht-portugiesische Sprache wählen. Diese Integrationen geben uns keinen Zugriff auf Cookies von Drittanbietern und umgekehrt.',
    'ck.t4': 'Werbung und Tracking',
    'ck.b4': 'Wir setzen keine eigenen Tracking-Werbe-Cookies. Der Anzeigenbereich der Plattform zeigt gesponserte Inhalte innerhalb der Seite ohne eigene Tracker; jede externe Anzeige folgt der Cookie-Richtlinie ihres Anbieters, die in der Anzeige eingesehen werden kann.',
    'ck.t5': 'Wie Sie Cookies steuern',
    'ck.b5': 'Alle modernen Browser erlauben das Blockieren oder Löschen von Cookies in den Privatsphäre-Einstellungen. Das Blockieren essenzieller Cookies verhindert die Anmeldung und das Funktionieren des Kontos; Präferenz-Cookies können jederzeit ohne Datenverlust gelöscht werden — Entscheidungen werden einfach neu gesetzt, wenn Sie sie wieder anpassen. Plattformeinstellungen lassen sich auch jederzeit in «Einstellungen» ändern.',
    'ck.t6': 'Änderungen und Kontakt',
    'ck.b6': 'Wir können diese Richtlinie aktualisieren, um Änderungen am Dienst oder am Gesetz widerzuspiegeln; die geltende Version ist immer auf dieser Seite. Bei Fragen zu Cookies oder Datenschutz kontaktieren Sie: carsaimozambique@gmail.com (Betreff: «Datenschutz»).',
}

# ─── AR ───
S['ar'] = {
    'n.dmca': 'DMCA', 'n.cookies': 'سياسة الكوكيز',
    'dm.updated': 'تم تحديث المستند في نوفمبر 2026.',
    'dm.t1': 'التزامنا بحقوق النشر',
    'dm.b1': 'يحترم Carsai LMS حقوق الملكية الفكرية للغير ويتوقع الأمر نفسه من جميع مستخدميه. لا يُسمح بنشر دورات أو مواد أو صور أو فيديو أو صوت أو نصوص لا تنتمي حقوقها إلى المؤلف أو غير مرخّصة بشكل صحيح. نستجيب لطلبات الإزالة الصالحة بموجب قانون الألفية الرقمية لحقوق الطبع والنشر (DMCA، 17 U.S.C. § 512) وبمبادئ معادلة في ولايات أخرى، ونطبّقها على أي محتوى يُرفع إلى المنصة (الدروس، المواد، صور الملف الشخصي، مقالات المدونة والمستندات).',
    'dm.t2': 'الوكيل المعيّن لحقوق النشر',
    'dm.b2': 'يجب إرسال إشعارات انتهاك حقوق النشر إلى الوكيل المعيّن: carsaimozambique@gmail.com، مع الموضوع «DMCA». كبديل، يمكن لمالك الحق فتح تذكرة دعم داخل المنصة. للحصول على رد أسرع، أدرج دائماً رابط URL الدقيق للمحتوى المعني.',
    'dm.t3': 'عناصر الإشعار الصحيح',
    'dm.b3': 'كي تتم معالجة الإشعار، يجب أن يتضمن: (1) تعريف العمل المحمي المزعم انتهاكه؛ (2) تعريف المواد المزعم انتهاكها، مع رابط URL الدقيق لمكان وجودها في المنصة؛ (3) بيانات التواصل الخاصة بك (الاسم الكامل، العنوان، الهاتف والبريد الإلكتروني)؛ (4) إقرار بأنك تعتقد بحسن نية أن الاستخدام غير مصرّح به من مالك الحق أو وكيله أو بموجب القانون؛ (5) إقرار، تحت طائلة عذوبة الزيف، بأن المعلومات صحيحة وأنك مالك الحق أو مصرّح لك بالتصرف نيابة عنه؛ و(6) توقيعك اليدوي أو الإلكتروني.',
    'dm.t4': 'ما يحدث بعد استلام الإشعار',
    'dm.b4': 'بعد استلام إشعار بكل عناصره، نقيّمه في مدة معقولة. إذا اعتُبر صحيحاً، يُزال المحتوى أو يُعطَّل الوصول إليه، ويُبلَّغ المسؤول عن المحتوى بالإزالة وسببها، ويُسجَّل الحالة لأغراض سياسة المخالفين المتكررين. يمكن مشاركة الإشعار والنتيجة مع المسؤول عن المحتوى ليتمكن من ممارسة حقه في الرد.',
    'dm.t5': 'الإشعار المضاد',
    'dm.b5': 'يمكن للمستخدم الذي أُزيل محتواه إرسال إشعار مضاد إلى الوكيل المعيّن، يتضمن: تعريف المحتوى المزال والمكان الذي ظهر فيه؛ بيانات التواصل الخاصة به؛ إقراراً تحت طائلة عذوبة الزيف بأنه يعتقد بحسن نية أن الإزالة نتجت عن خطأ أو تعريف خاطئ؛ والموافقة على ولاية المحكمة المختصة. بعد استلام إشعار مضاد صحيح، نحوّله إلى مرسل الإشعار الأصلي، ويمكن إعادة المحتوى خلال 10 إلى 14 يوم عمل، ما لم يبلّغنا ذلك المرسل بأنه اتخذ إجراءً قضائياً.',
    'dm.t6': 'المخالفون المتكررون',
    'dm.b6': 'في حال تكرار انتهاكات حقوق النشر، نُنهي حسابات المستخدمين المسؤولين ونرفض تسجيلات جديدة من الأشخاص أو المنظمات نفسها، وفق سياسة المخالفين المتكررين للمنصة.',
    'dm.t7': 'الإشعارات الكاذبة',
    'dm.b7': 'بموجب DMCA (17 U.S.C. § 512(f))، قد يكون من يرسل عمداً إشعاراً أو إشعاراً مضاداً معلوماً الكذب مسؤولاً عن الأضرار، بما في ذلك مصاريف الدعاوى وأتعاب المحامين. نطلب من جميع المرسلين التحقق من الوقائع قبل الإرسال.',
    'dm.t8': 'التواصل',
    'dm.b8': 'أرسل الإشعارات والإشعارات المضادة وأسئلة حقوق النشر إلى carsaimozambique@gmail.com (الموضوع: «DMCA») أو افتح تذكرة دعم في المنصة. نرد عادةً خلال 5 أيام عمل.',
    'ck.updated': 'تم تحديث المستند في نوفمبر 2026.',
    'ck.t1': 'ما هي الكوكيز',
    'ck.b1': 'الكوكيز ملفات صغيرة يخزّنها الموقع في متصفحك أو جهازك ليعمل بشكل صحيح ويتذكر اختياراتك بين الزيارات. تستخدم المنصة أيضاً التخزين المحلي للمتصفح (localStorage) لحفظ التفضيلات وذاكرة القراءة المؤقتة — والآليتان تعملان بطريقة متشابهة.',
    'ck.t2': 'الكوكيز التي نستخدمها',
    'ck.b2': 'نستخدم فئتين: (1) كوكيز وتخزين أساسي — الجلسة والمصادقة (البقاء مسجلاً للدخول) والأمان وتشغيل الخدمة؛ لا يمكن إيقافها، لأنه بدونها لا يمكن تسجيل الدخول أو الحفاظ على أمان الحساب؛ و(2) كوكيز التفضيلات — تتذكر اختياراتك في المنصة: اللغة، الثيم/البيئة المرئية، الوضع الخفيف، موضع المساعد وغيرها من إعدادات منطقة «الإعدادات».',
    'ck.t3': 'خدمات الغير',
    'ck.b3': 'عند استخدامنا لخدمات الغير، قد يضبط كل منهم كوكيزه الخاصة على نطاقاته: Google Fonts (الخطوط)، Firebase (الإشعارات الفورية)، معالجات الدفع (Stripe، PayPal، M-Pesa، e-Mola) أثناء الدفع، والترجمة المؤقتة للمحتوى عبر Google Translate عند اختيار لغة غير البرتغالية. هذه التكاملات لا تمنحنا وصولاً إلى كوكيز الغير ولا العكس.',
    'ck.t4': 'الإعلانات والتتبع',
    'ck.b4': 'لا نضع كوكيز إعلانية تتبعية خاصة بنا. تعرض منطقة الإعلانات في المنصة محتوى مُموّلاً داخل الموقع دون متتبعات خاصة بنا؛ أي إعلان خارجي يتبع سياسة الكوكيز لمزوّده، ويمكن الاطلاع عليها في الإعلان نفسه.',
    'ck.t5': 'كيف تتحكم في الكوكيز',
    'ck.b5': 'تتيح جميع المتصفحات الحديثة حظر الكوكيز أو حذفها في إعدادات الخصوصية. حظر الكوكيز الأساسية يمنع تسجيل الدخول وعمل الحساب؛ يمكنك حذف كوكيز التفضيلات في أي وقت دون فقدان بيانات — تُعاد الاختيارات ببساطة عند ضبطها مجدداً. ويمكن تغيير تفضيلات المنصة في أي وقت من «الإعدادات».',
    'ck.t6': 'التعديلات والتواصل',
    'ck.b6': 'قد نحدّث هذه السياسة لتعكس تغييرات في الخدمة أو القانون؛ والنسخة السارية تكون دائماً على هذه الصفحة. للاستفسارات عن الكوكيز أو الخصوصية، تواصل مع: carsaimozambique@gmail.com (الموضوع: «الخصوصية»).',
}

# ─── SW ───
S['sw'] = {
    'n.dmca': 'DMCA', 'n.cookies': 'Sera za Kuki',
    'dm.updated': 'Nyaraka imehaririwa Novemba 2026.',
    'dm.t1': 'Dhamira ya haki za malezi (copyright)',
    'dm.b1': 'Carsai LMS inaheshimu haki za mali mila ya akili za wengine na inatarajia jambo hilo kutoka kwa watumiaji wake wote. Si ridhaa kuchapisha kozi, vifaa, picha, video, sauti au maandishi ambayo haki hazipo kwa mwandishi au ambayo hayajaidhinishwa ipasavyo. Tunajibu arifa halali za kuondolewa chini ya Digital Millennium Copyright Act (DMCA, 17 U.S.C. § 512) na kanuni sawa katika mamlaka mengine, tukizitumia kwa maudhui yote yaliyopakiwa kwenye jukwaa (masomo, vifaa, picha za wasifu, machapisho ya blogi na hati).',
    'dm.t2': 'Mwakilishi teule wa copyright',
    'dm.b2': 'Arifa za ukiukaji wa haki za malezi zinapelekwa kwa mwakilishi teule: carsaimozambique@gmail.com, kichwa «DMCA». Kwa mbadala, mmiliki wa haki anaweza kufungua tiketi ya usaidizi ndani ya jukwaa. Kwa majibu ya haraka, weka kila wakati URL kamili ya maudhui husika.',
    'dm.t3': 'Vipengele vya arifa halali',
    'dm.b3': 'Ili ichakatwe, arifa lazima iwe na: (1) utambulisho wa kazi iliyolindwa inayodaiwa kukiukwa; (2) utambulisho wa kifaa kinachodaiwa kukiuki haki, pamoja na URL kamili pale ilipo kwenye jukwaa; (3) maelezo yako ya mawasiliano (jina kamili, anwani, simu na barua pepe); (4) tamko kwamba unaamini kwa nia njema kwamba matumizi hayakubaliwi na mmiliki, wakala wake au sheria; (5) tamko, chini ya hatma ya uongo-kiza, kwamba maelezo ni sahihi na kwamba wewe ni mmiliki wa haki au umeruhusiwa kucheza kwa niaba yake; na (6) sahihi yako ya kawaida au kielektroniki.',
    'dm.t4': 'Kinachotokea baada ya kupokea arifa',
    'dm.b4': 'Baada ya kupokea arifa yenye vipengele vyote, tunaichunguza ndani ya muda wenye busara. Ikikubaliwa kuwa halali, maudhui huondolewa au ufikiaji unazimwa, mwanzilishi wa maudhui huarifiwa kuhusu uondolewaji na sababu yake, na kesi huandikwa kwa ajili ya sera ya warudiarudi. Arifa na matokeo yanaweza kushirikishwa na mmiliki wa maudhui ili atimize haki yake ya kujibu.',
    'dm.t5': 'Arifa-nyingine (counter-notice)',
    'dm.b5': 'Mtumiaji ambao maudhui yake yiliondolewa wanaweza kutuma arifa-nyingine kwa mwakilishi teule, wakitaja: utambulisho wa maudhui yaliyoondolewa na mahali yalipoonekana; maelezo yao ya mawasiliano; tamko, chini ya hatma ya uongo-kiza, kwamba wanaamini kwa nia njema kuondolewa kulitokana na makosa au utambulisho mbaya; na ridhaa ya mamlaka ya mahakama yenye uwezo. Baada ya kupokea arifa-nyingine halali, tunaipeleka kwa mtumaji wa awali na maudhui yanaweza kurejeshwa ndani ya siku 10 hadi 14 za kazi, isipokuwa kama mtumaji huyo atatuambia kwamba hatua ya mahakama imeanza.',
    'dm.t6': 'Warudiarudi',
    'dm.b6': 'Kwa ukiukaji unaojirudia wa haki za malezi, tunafunga akaunti za watumiaji wahusika na tunakataa usajili mpya wa watu au mashirika hayo hayo, kwa mujibu wa sera ya warudiarudi ya jukwaa.',
    'dm.t7': 'Arifa za uongo',
    'dm.b7': 'Chini ya DMCA (17 U.S.C. § 512(f)), mtu yeyote anayetuma kwa makusudi arifa au arifa-nyingine yenye uongo uliojulikana anaweza kulaumiwa dhulma, ikiwemo gharama za mahakama na malipo ya mawakili. Tunaomba watumaji wote kuhakiki ukweli kabla ya kutuma.',
    'dm.t8': 'Mawasiliano',
    'dm.b8': 'Tuma arifa, arifa-nyingine na maswali ya haki za malezi kwa carsaimozambique@gmail.com (kichwa: «DMCA») au fungua tiketi ya usaidizi kwenye jukwaa. Tunajibu kwa kawaida ndani ya siku 5 za kazi.',
    'ck.updated': 'Nyaraka imehaririwa Novemba 2026.',
    'ck.t1': 'Kuki ni nini',
    'ck.b1': 'Kuki ni faili ndogo wavuti huhifadhi katika kivinjari au kifaa chako ili kufanya kazi vizuri na kukumbuka chaguo lako kati ya matembezi. Jukwaa pia litumia hifadhi ya ndani ya kivinjari (localStorage) kuhifadhi mapendeleo na kache za usoma — mbinu zote mbili hufanya kazi kwa mfano mmoja.',
    'ck.t2': 'Kuki tunazotumia',
    'ck.b2': 'Tunatumia makundi mawili: (1) kuki na hifadhi ya LAZIMA — kikao na uthibitisho (kubaki umeingia), usalama na uendeshaji wa huduma; haziwezi kuzimwa, kwa sababu bila hazi kuingia au kusalamishisha akaunti hakunawezekana; na (2) kuki za MAPENDELEO — hukumbuka chaguo lako kwenye jukwaa: lugha, mandhari/mazingira ya kuona, hali nyepesi, nafasi ya chatbot na mipangilio mingine ya eneo «Mipangilio».',
    'ck.t3': 'Huduma za watu wengine',
    'ck.b3': 'Tunapotumia huduma za watu wengine, kila mmoja anaweza kuweka kuki zake kwenye kikoa chake: Google Fonts (typografia), Firebase (arifa za push), wasindaji wa malipo (Stripe, PayPal, M-Pesa, e-Mola) wakati wa malipo, na tafsiri ya muda wa maudhui kwa Google Translate unapochagua lugha isiyokuwa Kireno. Muunganisho huu hautupi sisi ufikiaji wa kuki za watu wengine wala kinyume chake.',
    'ck.t4': 'Matangazo na ufuatiliaji',
    'ck.b4': 'Hatueki kuki za kutangaza zisizo za ufuatiliaji za kwetu. Eneo la matangazo la jukwaa linaonyesha maudhui ya wadhamini ndani ya tovuti bila vifuatiliaji vyetu; tangazo la nje lolote linafuata sera ya kuki ya mtoa huduma wake, inayopatikana kwenye tangazo hilo.',
    'ck.t5': 'Jinsi ya kudhibiti kuki',
    'ck.b5': 'Vivinjari vyote vya kisasa vinaruhusu kuzuia au kufuta kuki katika mipangilio ya faragha. Kuzuia kuki za lazima kunazuia kuingia na kufanya kazi kwa akaunti; unaweza kufuta kuki za mapendeleo wakati wowote bila kupoteza data — chaguo huwekwa upya tu unaporekebisha tena. Mapendeleo ya jukwaa yanaweza kubadilishwa wakati wowote katika «Mipangilio».',
    'ck.t6': 'Mabadiliko na mawasiliano',
    'ck.b6': 'Tunaweza kuhariri Sera hii kubainisha mabadiliko ya huduma au sheria; toleo linalotumika liko kila wakati kwenye ukurasa huu. Kwa maswali kuhusu kuki au faragha, wasiliana: carsaimozambique@gmail.com (kichwa: «Faragha»).',
}

# ─── ZH ───
S['zh'] = {
    'n.dmca': 'DMCA', 'n.cookies': 'Cookie 政策',
    'dm.updated': '文件更新于 2026 年 11 月。',
    'dm.t1': '对版权的承诺',
    'dm.b1': 'Carsai LMS 尊重他人的知识产权，并期望所有用户同样如此。不允许发布其权利不属于作者或未获适当授权的课程、资料、图片、视频、音频或文本。我们依据《数字千年版权法》（DMCA，17 U.S.C. § 512）以及其他司法辖区的同等原则，对有效的下架通知作出回应，并适用于上传到平台的任何内容（课程、资料、头像图片、博客文章和文档）。',
    'dm.t2': '指定的版权代理人',
    'dm.b2': '版权侵权通知应发送至指定代理人：carsaimozambique@gmail.com，主题为 «DMCA»。权利人也可以在平台内开立支持工单。为了更快获得回复，请务必附上相关内容的确切 URL。',
    'dm.t3': '有效通知的要素',
    'dm.b3': '要获得处理，通知必须包含：(1) 被指侵权的受保护作品的识别信息；(2) 被指侵权材料的识别信息，以及其在平台上的确切 URL；(3) 您的联系方式（全名、地址、电话和电子邮件）；(4) 一份声明，表明您本着善意相信该使用未经权利人、其代理人或法律授权；(5) 一份在伪证罪处罚下的声明，表明信息准确，且您是权利人或获授权代表其行事；以及 (6) 您的实体或电子签名。',
    'dm.t4': '收到通知后会发生什么',
    'dm.b4': '在收到包含全部要素的通知后，我们会在合理时间内进行评估。如认定有效，内容将被移除或禁用访问，内容负责人会收到移除通知及其原因，且该案件会为累犯政策进行记录。通知及其结果可能与内容负责人共享，以便其行使回应权。',
    'dm.t5': '反通知',
    'dm.b5': '内容被移除的用户可向指定代理人发送反通知，说明：被移除内容的识别信息及其出现的位置；其联系方式；一份在伪证罪处罚下的声明，表明其本着善意相信移除系因错误或错误识别所致；以及同意有管辖权法院的司法管辖。收到有效的反通知后，我们会将其转给原通知人，除非该通知人告知已提起司法程序，内容可在 10 至 14 个工作日内恢复。',
    'dm.t6': '累犯',
    'dm.b6': '对于重复的版权侵权行为，我们将终止相关用户的账户，并拒绝同一人员或组织的新注册，依照平台的累犯政策执行。',
    'dm.t7': '虚假通知',
    'dm.b7': '根据 DMCA（17 U.S.C. § 512(f)），故意发送实质性虚假通知或反通知的人可能须承担损害赔偿责任，包括诉讼费用和律师费。我们请所有发送者在提交前核实事实。',
    'dm.t8': '联系方式',
    'dm.b8': '请将通知、反通知和版权问题发送至 carsaimozambique@gmail.com（主题：«DMCA»），或在平台内开立支持工单。我们通常在 5 个工作日内回复。',
    'ck.updated': '文件更新于 2026 年 11 月。',
    'ck.t1': '什么是 Cookie',
    'ck.b1': 'Cookie 是网站存储在您的浏览器或设备中的小文件，用于正确运行并记住访问之间的选择。平台还使用浏览器本地存储（localStorage）保存偏好和读取缓存——两种机制的工作方式类似。',
    'ck.t2': '我们使用的 Cookie',
    'ck.b2': '我们使用两类：(1) 必要的 Cookie 和存储——会话与身份验证（保持登录）、安全和服务运行；无法关闭，因为没有它们就无法登录或保障账户安全；以及 (2) 偏好 Cookie——记住您在平台上的选择：语言、视觉主题/环境、轻量模式、聊天机器人位置以及 «设置» 区域的其他配置。',
    'ck.t3': '第三方服务',
    'ck.b3': '当我们使用第三方服务时，每一项都可能在其自己的域名上设置自己的 Cookie：Google Fonts（字体）、Firebase（推送通知）、支付处理方（Stripe、PayPal、M-Pesa、e-Mola）在结账期间，以及当您选择非葡萄牙语语言时通过 Google Translate 对内容进行临时翻译。这些集成不会让我们访问第三方 Cookie，反之亦然。',
    'ck.t4': '广告与跟踪',
    'ck.b4': '我们不设置自己的跟踪广告 Cookie。平台的广告区在站内展示赞助内容，没有我们自己的跟踪器；任何外部广告遵循其提供者的 Cookie 政策，可在广告本身上查阅。',
    'ck.t5': '如何控制 Cookie',
    'ck.b5': '所有现代浏览器都允许在隐私设置中阻止或删除 Cookie。阻止必要的 Cookie 会阻止登录和账户运行；您可以随时删除偏好 Cookie 而不丢失数据——调整时只需重新设置选择。平台偏好也可以随时在 «设置» 中更改。',
    'ck.t6': '变更与联系',
    'ck.b6': '我们可能更新本政策以反映服务或法律的变化；现行版本始终在本页面上。有关 Cookie 或隐私的问题，请联系：carsaimozambique@gmail.com（主题：«隐私»）。',
}

DICT = {
    'pt': '/home/z/my-project/src/lib/i18n/dict-pt.ts',
    'en': '/home/z/my-project/src/lib/i18n/dict-en.ts',
    'es': '/home/z/my-project/src/lib/i18n/dict-es.ts',
    'fr': '/home/z/my-project/src/lib/i18n/dict-fr.ts',
    'de': '/home/z/my-project/src/lib/i18n/dict-de.ts',
    'ar': '/home/z/my-project/src/lib/i18n/dict-ar.ts',
    'sw': '/home/z/my-project/src/lib/i18n/dict-sw.ts',
    'zh': '/home/z/my-project/src/lib/i18n/dict-zh.ts',
}

# insert AFTER 'pv.updated' entry line; nav keys go after the 'n.privacy' chunk line
for lang, path in DICT.items():
    text = io.open(path, encoding='utf-8').read()
    entries = S[lang]
    blocks = {
        'nav': "  'n.dmca': '" + entries['n.dmca'] + "', 'n.cookies': '" + entries['n.cookies'] + "',",
    }
    legal_lines = []
    for k, v in entries.items():
        if k in ('n.dmca', 'n.cookies'):
            continue
        legal_lines.append(f"  '{k}': '{v}',")
    # find 'pv.updated' line; insert legal block after it
    lines = text.split('\n')
    out = []
    inserted_nav = 0
    inserted_legal = 0
    for line in lines:
        out.append(line)
        m = re.match(r"^\s*'pv\.updated':\s*'(?:[^']|\\')*'", line)
        if m:
            out.extend(legal_lines)
            inserted_legal = len(legal_lines)
        m2 = re.search(r"'n\.terms':\s*'(?:[^']|\\')*'", line) and re.search(r"'n\.privacy':\s*'(?:[^']|\\')*'", line)
        if m2 and inserted_nav == 0:
            out.append(blocks['nav'])
            inserted_nav = 1
    if inserted_legal == 0 or inserted_nav == 0:
        print(f"{lang}: WARNING inserted legal={inserted_legal} nav={inserted_nav}")
    io.open(path, 'w', encoding='utf-8').write('\n'.join(out))
    print(f"{lang}: legal={inserted_legal} nav={inserted_nav}")
