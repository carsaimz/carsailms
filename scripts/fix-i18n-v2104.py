#!/usr/bin/env python3
# v2.104.0 — CORREÇÃO da inserção i18n: o 1.º script usava re.search do início
# do ficheiro e o 1.º bloco de idioma apanhou substituições de outro idioma.
# Esta correção opera POR LINHA: cada bloco de idioma ocupa UMA linha — a
# âncora é o pc.printClosing (valor único por idioma, já correctamente
# inserido). Dentro da linha corrigimos conectores e inserimos st.up*.
import sys

BASE = '/home/z/my-project/src/lib/i18n'

# âncora pc.printClosing por idioma (linha) + valores correctos
FIX = [
    # (ficheiro, closing (âncora da linha), course, path, st.up* — None = já tem)
    ('dicts-1.ts',
     'E, para constar aos devidos fins, se lavrou o presente certificado.',
     'concluiu com aproveitamento o curso',
     'concluiu com aproveitamento a trilha de aprendizagem',
     None),
    ('dicts-1.ts',
     'In witness whereof, this certificate has been duly issued.',
     'has successfully completed the course',
     'has successfully completed the learning path',
     ('App update',
      'Check for a new version of the app and download it directly (installed app only).',
      'Check for updates',
      'You already have the latest version.',
      'New version available',
      'Download update',
      'Could not check for updates. Try again later.',
      'Download PDF')),
    ('dicts-1.ts',
     'Y para que así conste, se expide el presente certificado.',
     'ha completado satisfactoriamente el curso',
     'ha completado satisfactoriamente la trayectoria de aprendizaje',
     ('Actualización de la aplicación',
      'Comprueba si hay una versión nueva de la app y descárgala directamente (solo en la app instalada).',
      'Buscar actualizaciones',
      'Ya tienes la versión más reciente.',
      'Nueva versión disponible',
      'Descargar actualización',
      'No se pudieron verificar las actualizaciones. Inténtalo más tarde.',
      'Descargar PDF')),
    ('dicts-2.ts',
     'En foi de quoi, le présent certificat est délivré pour valoir ce que de droit.',
     'a validé avec succès le cours',
     "a validé avec succès le parcours d\\'apprentissage",
     None),
    ('dicts-2.ts',
     'Zur Beglaubigung wurde dieses Zeugnis hiermit ausgestellt.',
     'folgenden Kurs erfolgreich abgeschlossen hat:',
     'folgenden Lernpfad erfolgreich abgeschlossen hat:',
     ('App-Aktualisierung',
      'Prüfe auf eine neue Version der App und lade sie direkt herunter (nur in der installierten App).',
      'Nach Updates suchen',
      'Du hast bereits die neueste Version.',
      'Neue Version verfügbar',
      'Update herunterladen',
      'Updates konnten nicht geprüft werden. Bitte später erneut versuchen.',
      'PDF herunterladen')),
    ('dicts-2.ts',
     'وقد صدرت هذه الشهادة لتحصل بمقتضاها في جميع الأغراض الرسمية.',
     'لقد أتمّ بنجاح الدورة التالية',
     'لقد أتمّ بنجاح المسار التعليمي التالي',
     ('تحديث التطبيق',
      'تحقق من وجود إصدار جديد من التطبيق ونزّله مباشرة (في التطبيق المثبَّتة فقط).',
      'التحقق من التحديثات',
      'لديك أحدث إصدار بالفعل.',
      'إصدار جديد متاح',
      'تنزيل التحديث',
      'تعذّر التحقق من التحديثات. حاول لاحقاً.',
      'تنزيل PDF')),
    ('dicts-3.ts',
     'Na ili kudhibitisha hilo, cheti hiki kimetolewa rasmi.',
     'amekamilisha kwa mafanikio kozi ifuatayo',
     'amekamilisha kwa mafanikio njia ifuatayo ya kujifunza',
     None),
    ('dicts-3.ts',
     '特此发证，以资证明。',
     '已成功完成下列课程',
     '已成功完成下列学习路径',
     ('应用更新',
      '检查应用是否有新版本并直接下载（仅限已安装的应用）。',
      '检查更新',
      '你已经是最新版本。',
      '有新版本可用',
      '下载更新',
      '无法检查更新。请稍后再试。',
      '下载 PDF')),
]

fails = 0
for fname, closing, course, path, ups in FIX:
    p = f'{BASE}/{fname}'
    with open(p, encoding='utf-8') as f:
        lines = f.readlines()
    anchor = f"'pc.printClosing': '{closing}'"
    hits = [i for i, ln in enumerate(lines) if anchor in ln]
    if len(hits) != 1:
        print(f'❌ {fname}: âncora printClosing — {len(hits)} linhas')
        fails += 1
        continue
    i = hits[0]
    line = lines[i]
    # 1) conectores — substituição pontual DENTRO da linha
    def set_value(line: str, key: str, val: str) -> str:
        global fails
        import re
        m = re.search(rf"'{key}': '((?:[^'\\]|\\.)*)'", line)
        if not m:
            print(f'❌ {fname}:{i+1}: chave {key} ausente'); fails += 1; return line
        return line[:m.start(1)] + val + line[m.end(1):]
    line = set_value(line, 'pc.printCompletedCourse', course)
    line = set_value(line, 'pc.printCompletedPath', path)
    # 2) st.up* — inserir antes de pc.downloadPdf desta linha
    if "'st.upTitle':" not in line and ups:
        upTitle, upHint, upCheck, upToDate, upAvail, upDown, upFail, dl_val = ups
        anchor2 = f"'pc.downloadPdf': '{dl_val}'"
        if anchor2 not in line:
            print(f'❌ {fname}:{i+1}: âncora pc.downloadPdf ({dl_val}) ausente na linha'); fails += 1
        else:
            ins = (f"'st.upTitle': '{upTitle}', 'st.upHint': '{upHint}', 'st.upCheck': '{upCheck}', "
                   f"'st.upToDate': '{upToDate}', 'st.upAvailable': '{upAvail}', 'st.upDownload': '{upDown}', "
                   f"'st.upFail': '{upFail}', ")
            line = line.replace(anchor2, ins + anchor2, 1)
    lines[i] = line
    with open(p, 'w', encoding='utf-8') as f:
        f.writelines(lines)
    print(f'✅ {fname}:{i+1} corrigida')

if fails:
    print(f'\n❌ {fails} falha(s)'); sys.exit(1)
print('\n✅ correção v2.104 concluída')
