# -*- coding: utf-8 -*-
"""v2.76.1 — insere docs.courses.t1/b1/t2/b2 ×8 línguas (32 entradas).
Âncora: linha 'docs.courses.open' de cada secção de língua, por ordem:
dicts-1 (PT, EN, ES), dicts-2 (FR, DE, AR), dicts-3 (SW, ZH)."""
import io, re

# corpo = linhas com \n literal (passos numerados no UI)
DATA = {
 'PT': {
  't1': 'O que cada guia mostra',
  'b1': 'Cada curso do catálogo tem um guia gerado automaticamente a partir da sua ficha.\\nO cartão mostra categoria, carga horária, número de aulas, alunos, avaliação e preço.\\nAo expandir, vê a descrição completa, o formador, o nível e o certificado.\\nÉ a forma mais rápida de comparar cursos antes de se inscrever.',
  't2': 'Como usar o guia',
  'b2': 'Abra /docs e escolha «Guia por curso» na barra lateral.\\nToque no cartão do curso para expandir todos os detalhes.\\nUse «Ver curso» para ir directamente à página de inscrição.\\nA pesquisa no topo do hub encontra qualquer curso pelo título ou pelo conteúdo.',
 },
 'EN': {
  't1': 'What each guide shows',
  'b1': 'Every course in the catalogue has a guide generated automatically from its details.\\nThe card shows category, workload, number of lessons, students, rating and price.\\nExpand it to see the full description, the instructor, the level and the certificate.\\nIt is the fastest way to compare courses before enrolling.',
  't2': 'How to use the guide',
  'b2': 'Open /docs and choose "Course guide" in the sidebar.\\nTap the course card to expand all the details.\\nUse "View course" to go straight to the enrolment page.\\nThe search at the top of the hub finds any course by title or content.',
 },
 'ES': {
  't1': 'Qué muestra cada guía',
  'b1': 'Cada curso del catálogo tiene una guía generada automáticamente a partir de su ficha.\\nLa tarjeta muestra categoría, carga horaria, número de lecciones, alumnos, valoración y precio.\\nAl expandirla verá la descripción completa, el formador, el nivel y el certificado.\\nEs la forma más rápida de comparar cursos antes de inscribirse.',
  't2': 'Cómo usar la guía',
  'b2': 'Abra /docs y elija «Guía por curso» en la barra lateral.\\nToque la tarjeta del curso para expandir todos los detalles.\\nUse «Ver curso» para ir directamente a la página de inscripción.\\nLa búsqueda en la parte superior del hub encuentra cualquier curso por título o contenido.',
 },
 'FR': {
  't1': 'Ce que montre chaque guide',
  'b1': "Chaque cours du catalogue dispose d\\'un guide généré automatiquement à partir de sa fiche.\\nLa carte affiche la catégorie, la charge horaire, le nombre de leçons, les apprenants, la note et le prix.\\nDépliez-la pour voir la description complète, le formateur, le niveau et le certificat.\\nC\\'est le moyen le plus rapide de comparer les cours avant de vous inscrire.",
  't2': 'Comment utiliser le guide',
  'b2': "Ouvrez /docs et choisissez « Guide par cours » dans la barre latérale.\\nTouchez la carte du cours pour déplier tous les détails.\\nUtilisez « Voir le cours » pour aller directement à la page d\\'inscription.\\nLa recherche en haut du hub retrouve n\\'importe quel cours par titre ou par contenu.",
 },
 'DE': {
  't1': 'Was jeder Guide zeigt',
  'b1': 'Jeder Kurs im Katalog hat einen automatisch aus seinen Details erzeugten Guide.\\nDie Karte zeigt Kategorie, Zeitaufwand, Anzahl der Lektionen, Teilnehmer, Bewertung und Preis.\\nBeim Aufklappen sehen Sie die vollständige Beschreibung, den Trainer, das Niveau und das Zertifikat.\\nSo vergleichen Sie am schnellsten Kurse, bevor Sie sich anmelden.',
  't2': 'So verwenden Sie den Guide',
  'b2': 'Öffnen Sie /docs und wählen Sie in der Seitenleiste «Kurs-Guide».\\nTippen Sie auf die Kurskarte, um alle Details aufzuklappen.\\nMit «Kurs ansehen» gelangen Sie direkt zur Anmeldeseite.\\nDie Suche oben im Hub findet jeden Kurs nach Titel oder Inhalt.',
 },
 'AR': {
  't1': 'ما يعرضه كل دليل',
  'b1': 'لكل دورة في الكتالوج دليل يُنشأ تلقائياً من بياناتها.\\nتعرض البطاقة الفئة وعدد الساعات وعدد الدروس وعدد الطلاب والتقييم والسعر.\\nوعند توسيع البطاقة ترى الوصف الكامل والمدرب والمستوى والشهادة.\\nإنها أسرع طريقة لمقارنة الدورات قبل التسجيل.',
  't2': 'كيفية استخدام الدليل',
  'b2': 'افتح /docs واختر «دليل حسب الدورة» من الشريط الجانبي.\\nاضغط على بطاقة الدورة لتوسيع جميع التفاصيل.\\nاستخدم «عرض الدورة» للانتقال مباشرة إلى صفحة التسجيل.\\nالبحث في أعلى المركز يجد أي دورة بالعنوان أو بالمحتوى.',
 },
 'SW': {
  't1': 'Mwongozo wa kila kozi unaonyesha nini',
  'b1': 'Kila kozi ya katalogi ina mwongozo unaozalishwa kiotomatiki kutoka kwa maelezo yake.\\nKadi inaonyesha aina, muda wa masomo, idadi ya masomo, wanafunzi, ukadiriaji na bei.\\nUkifungua kadi, unaona maelezo kamili, fundishi, kiwango na cheti.\\nNi njia ya haraka zaidi ya kulinganisha kozi kabla ya kujiandikisha.',
  't2': 'Jinsi ya kutumia mwongozo',
  'b2': 'Fungua /docs na chagua «Mwongozo wa kozi» kwenye upau wa kando.\\nGusa kadi ya kozi kufungua maelezo yote.\\nTumia «Ona kozi» kwenda moja kwa moja kwenye ukurasa wa kujiandikisha.\\nUtafutaji juu ya hub unapata kozi yoyote kwa kichwa au kwa maudhui.',
 },
 'ZH': {
  't1': '每个指南展示的内容',
  'b1': '目录中的每个课程都有一个根据课程资料自动生成的指南。\\n卡片显示分类、学时、课节数、学员数、评分和价格。\\n展开卡片可查看完整描述、讲师、级别和证书。\\n这是报名前快速比较各课程的最佳方式。',
  't2': '如何使用指南',
  'b2': '打开 /docs，在侧边栏选择「课程指南」。\\n点按课程卡片即可展开全部详情。\\n使用「查看课程」直接前往报名页面。\\n顶部的搜索可按标题或内容找到任何课程。',
 },
}

FILES = [  # (ficheiro, línguas por ordem de ocorrência)
    ('src/lib/i18n/dicts-1.ts', ['PT', 'EN', 'ES']),
    ('src/lib/i18n/dicts-2.ts', ['FR', 'DE', 'AR']),
    ('src/lib/i18n/dicts-3.ts', ['SW', 'ZH']),
]

ANCHOR = "  'docs.courses.open':"

def entries(lang):
    d = DATA[lang]
    return [
        f"  'docs.courses.t1': '{d['t1']}',",
        f"  'docs.courses.b1': '{d['b1']}',",
        f"  'docs.courses.t2': '{d['t2']}',",
        f"  'docs.courses.b2': '{d['b2']}',",
    ]

for path, langs in FILES:
    with io.open(path, 'r', encoding='utf-8') as f:
        lines = f.read().split('\n')
    if "  'docs.courses.t1':" in lines:
        print(f'SKIP {path}: t1 já presente'); continue
    # índices das âncoras por ordem — 1 por língua
    idxs = [i for i, l in enumerate(lines) if l.startswith(ANCHOR)]
    if len(idxs) != len(langs):
        raise SystemExit(f'{path}: {len(idxs)} âncoras, esperava {len(langs)}')
    # inserir por baixo para cima (índices estáveis)
    for lang, i in zip(reversed(langs), reversed(idxs)):
        lines[i + 1:i + 1] = entries(lang)
        print(f'OK   {path}: {lang} +4 entradas (após linha {i + 1})')
    with io.open(path, 'w', encoding='utf-8') as f:
        f.write('\n'.join(lines))
print('Feito — 32 entradas inseridas (4 chaves × 8 línguas)')
