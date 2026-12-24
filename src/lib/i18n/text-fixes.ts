// Carsai Academy — Correcções de texto do produto, aplicadas SOBRE os dicionários
//
// Regras do dono (textos públicos/anúncios):
//   1. NÚMEROS REAIS em todo o site — a home usa agora a vista `public_stats`
//      (a mesma fonte do Sobre e de /status); nada de valores decorativos.
//   2. NADA de «milhares de estudantes» — a plataforma não tem essa escala.
//   3. «Certificado verificável» em vez de «Certificado reconhecido» — os
//      Termos de uso deixam claro que o certificado NÃO é diploma académico
//      nem credencial regulada; o que a plataforma garante é a verificação
//      pública por número de série (/verify/<serial>).
//
// Porquê uma camada em vez de editar os 8 dict-*.ts (~2 MB): as correcções
// valem para os 8 idiomas em TODAS as vias de leitura — cliente eager
// (dicts-client), cliente lazy (dicts-loaders) e servidor (dicts) — e
// sobrevivem à regeneração dos dicionários pelo pipeline de traduções
// (scripts/i18n_*). Quando o pipeline incorporar os novos textos, basta
// esvaziar TEXT_FIXES: nenhum consumidor muda.
import type { Dict } from './dicts-types'

const TEXT_FIXES: Record<string, Record<string, string>> = {
  pt: {
    'h.why2t': 'Certificado verificável',
    'h.ctaSub': 'Crie a sua conta gratuita e junte-se à comunidade de estudantes moçambicanos.',
    'bi.sub': 'Ensine o que domina, alcance estudantes em Moçambique e no exterior e ganhe receita com cada inscrição — numa plataforma pensada para o contexto local, com pagamentos móveis e suporte em português.',
  },
  en: {
    'h.why2t': 'Verifiable certificate',
    'h.ctaSub': 'Create your free account and join the community of Mozambican students.',
    'bi.sub': 'Teach what you master, reach students in Mozambique and abroad and earn revenue with each enrollment — on a platform designed for the local context, with mobile payments and Portuguese support.',
  },
  es: {
    'h.why2t': 'Certificado verificable',
    'h.ctaSub': 'Crea tu cuenta gratuita y únete a la comunidad de estudiantes mozambiqueños.',
    'bi.sub': 'Enseña lo que dominas, llega a estudiantes en Mozambique y en el extranjero y gana ingresos con cada inscripción — en una plataforma diseñada para el contexto local, con pagos móviles y soporte en portugués.',
  },
  fr: {
    'h.why2t': 'Certificat vérifiable',
    'h.ctaSub': "Créez votre compte gratuit et rejoignez la communauté d'étudiants mozambicains.",
    'bi.sub': "Enseignez ce que vous maîtrisez, touchez des élèves au Mozambique et à l'étranger et gagnez de l'argent avec chaque inscription — sur une plateforme conçue pour le contexte local, avec des paiements mobiles et un support en portugais.",
  },
  de: {
    'h.why2t': 'Überprüfbares Zertifikat',
    'h.ctaSub': 'Erstellen Sie Ihr kostenloses Konto und werden Sie Teil der Community mosambikanischer Studenten.',
    'bi.sub': 'Lehre, was du beherrschst, erreiche Schüler in Mosambik und im Ausland und verdiene mit jeder Anmeldung Einnahmen – auf einer Plattform, die für den lokalen Kontext entwickelt wurde, mit mobilen Zahlungen und Portugiesisch-Support.',
  },
  ar: {
    'h.why2t': 'شهادة قابلة للتحقق',
    'h.ctaSub': 'أنشئ حسابك المجاني وانضم إلى مجتمع الطلاب الموزمبيقيين.',
    'bi.sub': 'علم ما تتميز به، ووصل إلى الطلاب في موزمبيق وخارجها، واكسب من كل التسجيلات — على منصة مصممة للسياق المحلي، مع الدفع عبر الهاتف المحمول والدعم بالبرتغالية.',
  },
  sw: {
    'h.why2t': 'Cheti kinachothibitishwa',
    'h.ctaSub': 'Fungua akaunti yako bure na ujiunge na jumuiya ya wanafunzi wa Msumbiji.',
    'bi.sub': 'Fundisha unachofundisha, fikia wanafunzi nchini Msumbiji na nje ya nchi na panda mapato kwa kila usajili — kwenye platformu iliyoundwa kwa muktadha wa ndani, na malipo ya simu na msaada wa Kireno.',
  },
  zh: {
    'h.why2t': '可验证证书',
    'h.ctaSub': '创建免费账户，加入莫桑比克学员社区。',
    'bi.sub': '教授您擅长的内容，接触莫桑比克及全球各地的学生，并通过每次注册获得收入——这是一个为本地环境设计的平台，支持移动支付和葡萄牙语支持。',
  },
}

/** Aplica as correcções ao dicionário do idioma (devolve uma cópia — nunca muta o original). */
export function applyTextFixes(lang: string, dict: Dict): Dict {
  const fixes = TEXT_FIXES[lang]
  return fixes ? { ...dict, ...fixes } : dict
}
