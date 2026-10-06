#!/usr/bin/env python3
# v2.104.0 — i18n (dono: «Torne textos no certificado mais formal e profissional»
# + «Adicione verificação de atualização e download direto no app»):
#   ~ pc.printCertifies / pc.printCompletedCourse / pc.printCompletedPath
#     — registo FORMAL (pt «Certificamos que»/«com aproveitamento», en
#     «has successfully completed», es «ha completado satisfactoriamente»,
#     fr «a validé avec succès»; de/sw/ar/zh já formais — ficam)
#   + pc.printClosing ×8 — fórmula de encerramento («E, para constar aos
#     devidos fins, se lavrou o presente certificado.»)
#   + st.up{Title,Hint,Check,ToDate,Available,Download,Fail} ×8 — secção de
#     atualização da app (só na app instalada)
#   ~ pc.printSubtitle / pc.printSubtitleCourse (pt) — Capitalização formal
# LIÇÕES respeitadas: âncora = chave+valor com valor ÚNICO por idioma,
# substituição in-place por par `'key': 'value'`, idempotência por chave
# (2.ª corrida = SKIP), scanner que respeita \' francês (âncoras sem \').
import sys

BASE = '/home/z/my-project/src/lib/i18n'

# (ficheiro, valor do âncora pc.printCertifies, certifies, course, path,
#  closing, upTitle, upHint, upCheck, upToDate, upAvailable, upDownload, upFail)
LANGS = [
    ('dicts-1.ts',
     'Certifica-se de que',
     'Certificamos que',
     'concluiu com aproveitamento o curso',
     'concluiu com aproveitamento a trilha de aprendizagem',
     'E, para constar aos devidos fins, se lavrou o presente certificado.',
     'Atualização da aplicação',
     'Verifica se há uma versão nova da app e descarrega-a directamente (só na app instalada).',
     'Verificar atualizações',
     'Já tens a versão mais recente.',
     'Nova versão disponível',
     'Baixar atualização',
     'Não foi possível verificar atualizações. Tenta mais tarde.'),
    ('dicts-1.ts',
     'This is to certify that',
     'This is to certify that',
     'has successfully completed the course',
     'has successfully completed the learning path',
     'In witness whereof, this certificate has been duly issued.',
     'App update',
     'Check for a new version of the app and download it directly (installed app only).',
     'Check for updates',
     'You already have the latest version.',
     'New version available',
     'Download update',
     'Could not check for updates. Try again later.'),
    ('dicts-1.ts',
     'Se certifica que',
     'Certificamos que',
     'ha completado satisfactoriamente el curso',
     'ha completado satisfactoriamente la trayectoria de aprendizaje',
     'Y para que así conste, se expide el presente certificado.',
     'Actualización de la aplicación',
     'Comprueba si hay una versión nueva de la app y descárgala directamente (solo en la app instalada).',
     'Buscar actualizaciones',
     'Ya tienes la versión más reciente.',
     'Nueva versión disponible',
     'Descargar actualización',
     'No se pudieron verificar las actualizaciones. Inténtalo más tarde.'),
    ('dicts-2.ts',
     'Ce certificat atteste que',
     'Ce certificat atteste que',
     'a validé avec succès le cours',
     "a validé avec succès le parcours d\\'apprentissage",
     'En foi de quoi, le présent certificat est délivré pour valoir ce que de droit.',
     "Mise à jour de l\\'application",
     "Vérifie s\\'il existe une nouvelle version de l\\'app et télécharge-la directement (application installée uniquement).",
     'Rechercher des mises à jour',
     'Vous avez déjà la dernière version.',
     'Nouvelle version disponible',
     'Télécharger la mise à jour',
     'Impossible de vérifier les mises à jour. Réessayez plus tard.'),
    ('dicts-2.ts',
     'Hiermit wird bestätigt, dass',
     'Hiermit wird bestätigt, dass',
     'folgenden Kurs erfolgreich abgeschlossen hat:',
     'folgenden Lernpfad erfolgreich abgeschlossen hat:',
     'Zur Beglaubigung wurde dieses Zeugnis hiermit ausgestellt.',
     'App-Aktualisierung',
     'Prüfe auf eine neue Version der App und lade sie direkt herunter (nur in der installierten App).',
     'Nach Updates suchen',
     'Du hast bereits die neueste Version.',
     'Neue Version verfügbar',
     'Update herunterladen',
     'Updates konnten nicht geprüft werden. Bitte später erneut versuchen.'),
    ('dicts-2.ts',
     'تشهد المنصة بأن',
     'تشهد المنصة بأن',
     'لقد أتمّ بنجاح الدورة التالية',
     'لقد أتمّ بنجاح المسار التعليمي التالي',
     'وقد صدرت هذه الشهادة لتحصل بمقتضاها في جميع الأغراض الرسمية.',
     'تحديث التطبيق',
     'تحقق من وجود إصدار جديد من التطبيق ونزّله مباشرة (في التطبيق المثبَّتة فقط).',
     'التحقق من التحديثات',
     'لديك أحدث إصدار بالفعل.',
     'إصدار جديد متاح',
     'تنزيل التحديث',
     'تعذّر التحقق من التحديثات. حاول لاحقاً.'),
    ('dicts-3.ts',
     'Imethibitishwa kuwa',
     'Imethibitishwa kuwa',
     'amekamilisha kwa mafanikio kozi ifuatayo',
     'amekamilisha kwa mafanikio njia ifuatayo ya kujifunza',
     'Na ili kudhibitisha hilo, cheti hiki kimetolewa rasmi.',
     'Sasisho la programu',
     'Angalia kama kuna toleo jipya la programu na lipakua moja kwa moja (programu iliyosakinishwa pekee).',
     'Angalia masasisho',
     'Una toleo la hivi punde tayari.',
     'Toleo jipya linapatikana',
     'Pakua sasisho',
     'Ilikuwa haiwezekani kuangalia masasisho. Jaribu tena baadaye.'),
    ('dicts-3.ts',
     '兹证明',
     '兹证明',
     '已成功完成下列课程',
     '已成功完成下列学习路径',
     '特此发证，以资证明。',
     '应用更新',
     '检查应用是否有新版本并直接下载（仅限已安装的应用）。',
     '检查更新',
     '你已经是最新版本。',
     '有新版本可用',
     '下载更新',
     '无法检查更新。请稍后再试。'),
]

# pc.downloadPdf: valor ÚNICO por idioma — âncora para as st.up*
DL_ANCHOR = [
    ('dicts-1.ts', 'Descarregar PDF'),
    ('dicts-1.ts', 'Download PDF'),
    ('dicts-1.ts', 'Descargar PDF'),
    ('dicts-2.ts', 'Télécharger le PDF'),
    ('dicts-2.ts', 'PDF herunterladen'),
    ('dicts-2.ts', 'تنزيل PDF'),
    ('dicts-3.ts', 'Pakua PDF'),
    ('dicts-3.ts', '下载 PDF'),
]

# PT: capitalização formal dos subtítulos do fallback HTML
PT_SUBS = [
    ("'pc.printSubtitle': 'Certificado de conclusão de trilha'",
     "'pc.printSubtitle': 'Certificado de Conclusão de Trilha'"),
    ("'pc.printSubtitleCourse': 'Certificado de conclusão de curso'",
     "'pc.printSubtitleCourse': 'Certificado de Conclusão de Curso'"),
]

fails = 0

def sub_once(src: str, old: str, new: str, label: str, langfile: str):
    """Substituição EXACTA — 0 ocorrências aborta (exceto quando new já lá está)."""
    global fails
    n = src.count(old)
    if n == 1:
        return src.replace(old, new)
    if new in src and n == 0:
        print(f'  SKIP {label} (já presente)')
        return src
    print(f'  ❌ {langfile}: {label} — {n} ocorrências (esperado 1)')
    fails += 1
    return src

for (fname, anchor_val, cert, course, path, closing,
     upTitle, upHint, upCheck, upToDate, upAvail, upDown, upFail), (dfname, dl_val) in zip(LANGS, DL_ANCHOR):
    assert fname == dfname
    pathf = f'{BASE}/{fname}'
    with open(pathf, encoding='utf-8') as f:
        src = f.read()

    # 1) frase formal + pc.printClosing inserido a seguir ao certifies
    src = sub_once(src,
        f"'pc.printCertifies': '{anchor_val}'",
        f"'pc.printCertifies': '{cert}', 'pc.printClosing': '{closing}'",
        'pc.printCertifies+printClosing', fname)
    # 2) conectores formais
    src = sub_once(src, "'pc.printCompletedCourse':",
                   "'pc.printCompletedCourse':", 'noop-guard', fname) if False else src
    import re
    def repl_value(src, key, newval, label):
        m = re.search(rf"'{re.escape(key)}': '((?:[^'\\]|\\.)*)'", src)
        if not m:
            print(f'  ❌ {fname}: {label} — chave não encontrada'); globals().__setitem__('fails', globals()['fails'] + 1); return src
        old_full = f"'{key}': '{m.group(1)}'"
        new_full = f"'{key}': '{newval}'"
        if old_full == new_full:
            print(f'  SKIP {label} (igual)'); return src
        if src.count(old_full) != 1:
            print(f'  ❌ {fname}: {label} — {src.count(old_full)} ocorrências'); globals().__setitem__('fails', globals()['fails'] + 1); return src
        return src.replace(old_full, new_full)

    src = repl_value(src, 'pc.printCompletedCourse', course, 'pc.printCompletedCourse')
    src = repl_value(src, 'pc.printCompletedPath', path, 'pc.printCompletedPath')

    # 3) st.up* antes de pc.downloadPdf (âncora única por idioma)
    if "'st.upTitle':" in src:
        print(f'  SKIP st.up* ({fname}, já presente)')
    else:
        anchor = f"'pc.downloadPdf': '{dl_val}'"
        if src.count(anchor) != 1:
            print(f'  ❌ {fname}: âncora pc.downloadPdf — {src.count(anchor)} ocorrências')
            fails += 1
        else:
            ups = (f"'st.upTitle': '{upTitle}', 'st.upHint': '{upHint}', 'st.upCheck': '{upCheck}', "
                   f"'st.upToDate': '{upToDate}', 'st.upAvailable': '{upAvail}', 'st.upDownload': '{upDown}', "
                   f"'st.upFail': '{upFail}', ")
            src = src.replace(anchor, ups + anchor)
            print(f'  ✅ st.up* ×7 ({fname})')

    # 4) subtítulos PT em capitalização formal
    if fname == 'dicts-1.ts':
        for old, new in PT_SUBS:
            src = sub_once(src, old, new, f'subtitle {new[:40]}…', fname)

    with open(pathf, 'w', encoding='utf-8') as f:
        f.write(src)

if fails:
    print(f'\n❌ {fails} falha(s) — nada gravado? (ver acima)')
    sys.exit(1)
print('\n✅ v2.104 i18n: frase formal ×8 + pc.printClosing ×8 + st.up* ×7 ×8 + subtítulos PT')
