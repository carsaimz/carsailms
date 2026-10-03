#!/usr/bin/env python3
# v2.90.0 — insere chaves i18n do Lote AI (moderação IA do Q&A + importação
# de programa com IA) nos 8 idiomas, ancoradas APÓS 'qa.unansweredBadge'.
# Idempotente: se a chave já existir no ficheiro, SKIP.
import re, sys

KEYS = (
    'qaMod.aiFilter', 'qaMod.aiFlag',
    'qa.aiBadge', 'qa.aiShowFlagged', 'qa.aiHideFlagged', 'qa.aiFlag', 'qa.aiUnhide',
    'in.aiImport', 'in.aiImportSub', 'in.aiImportFile', 'in.aiImportPaste',
    'in.aiImportRun', 'in.aiImportWorking', 'in.aiImportDone', 'in.aiImportShort',
    'in.aiImportDraftTitle',
)

VALUES = {
    'PT': {
        'qaMod.aiFilter': 'Sinalizadas pela IA',
        'qaMod.aiFlag': 'Sinalizado pela IA',
        'qa.aiBadge': '{n} sinalizada(s) pela IA',
        'qa.aiShowFlagged': 'Mostrar sinalizadas',
        'qa.aiHideFlagged': 'Esconder sinalizadas',
        'qa.aiFlag': 'Sinalizada pela IA',
        'qa.aiUnhide': 'Mostrar novamente',
        'in.aiImport': 'Importar programa com IA',
        'in.aiImportSub': 'Envia um PDF, DOCX, TXT ou MD — ou cola o texto. A IA cria módulos e aulas em rascunho para rever antes de publicar.',
        'in.aiImportFile': 'Escolher ficheiro',
        'in.aiImportPaste': 'Ou cola o programa/apontamentos aqui (mín. 80 caracteres)…',
        'in.aiImportRun': 'Gerar rascunho do curso',
        'in.aiImportWorking': 'A ler e a gerar o programa com IA… (pode demorar ~30 s)',
        'in.aiImportDone': 'Curso criado com {m} módulos e {l} aulas — revê e publica!',
        'in.aiImportShort': 'Escolhe um ficheiro ou cola pelo menos 80 caracteres de texto',
        'in.aiImportDraftTitle': 'Curso importado por IA (rascunho)',
    },
    'EN': {
        'qaMod.aiFilter': 'AI-flagged',
        'qaMod.aiFlag': 'Flagged by AI',
        'qa.aiBadge': '{n} AI-flagged',
        'qa.aiShowFlagged': 'Show flagged',
        'qa.aiHideFlagged': 'Hide flagged',
        'qa.aiFlag': 'Flagged by AI',
        'qa.aiUnhide': 'Show again',
        'in.aiImport': 'Import syllabus with AI',
        'in.aiImportSub': 'Upload a PDF, DOCX, TXT or MD — or paste text. The AI creates draft modules and lessons for you to review before publishing.',
        'in.aiImportFile': 'Choose file',
        'in.aiImportPaste': 'Or paste the syllabus/notes here (min. 80 characters)…',
        'in.aiImportRun': 'Generate course draft',
        'in.aiImportWorking': 'Reading and generating the syllabus with AI… (may take ~30 s)',
        'in.aiImportDone': 'Course created with {m} modules and {l} lessons — review and publish!',
        'in.aiImportShort': 'Choose a file or paste at least 80 characters of text',
        'in.aiImportDraftTitle': 'AI-imported course (draft)',
    },
    'ES': {
        'qaMod.aiFilter': 'Señaladas por la IA',
        'qaMod.aiFlag': 'Señalado por la IA',
        'qa.aiBadge': '{n} señalada(s) por la IA',
        'qa.aiShowFlagged': 'Mostrar señaladas',
        'qa.aiHideFlagged': 'Ocultar señaladas',
        'qa.aiFlag': 'Señalada por la IA',
        'qa.aiUnhide': 'Mostrar de nuevo',
        'in.aiImport': 'Importar temario con IA',
        'in.aiImportSub': 'Sube un PDF, DOCX, TXT o MD — o pega el texto. La IA crea módulos y lecciones en borrador para revisar antes de publicar.',
        'in.aiImportFile': 'Elegir archivo',
        'in.aiImportPaste': 'O pega el temario/apuntes aquí (mín. 80 caracteres)…',
        'in.aiImportRun': 'Generar borrador del curso',
        'in.aiImportWorking': 'Leyendo y generando el temario con IA… (puede tardar ~30 s)',
        'in.aiImportDone': 'Curso creado con {m} módulos y {l} lecciones — ¡revisa y publica!',
        'in.aiImportShort': 'Elige un archivo o pega al menos 80 caracteres de texto',
        'in.aiImportDraftTitle': 'Curso importado por IA (borrador)',
    },
    'FR': {
        'qaMod.aiFilter': 'Signalées par l\'IA',
        'qaMod.aiFlag': 'Signalé par l\'IA',
        'qa.aiBadge': '{n} signalée(s) par l\'IA',
        'qa.aiShowFlagged': 'Afficher les signalées',
        'qa.aiHideFlagged': 'Masquer les signalées',
        'qa.aiFlag': 'Signalée par l\'IA',
        'qa.aiUnhide': 'Afficher à nouveau',
        'in.aiImport': 'Importer le programme avec l\'IA',
        'in.aiImportSub': 'Envoie un PDF, DOCX, TXT ou MD — ou colle le texte. L\'IA crée des modules et leçons en brouillon à réviser avant de publier.',
        'in.aiImportFile': 'Choisir un fichier',
        'in.aiImportPaste': 'Ou colle le programme/notes ici (min. 80 caractères)…',
        'in.aiImportRun': 'Générer le brouillon du cours',
        'in.aiImportWorking': 'Lecture et génération du programme avec l\'IA… (peut prendre ~30 s)',
        'in.aiImportDone': 'Cours créé avec {m} modules et {l} leçons — révise et publie !',
        'in.aiImportShort': 'Choisis un fichier ou colle au moins 80 caractères de texte',
        'in.aiImportDraftTitle': 'Cours importé par l\'IA (brouillon)',
    },
    'DE': {
        'qaMod.aiFilter': 'Von KI markiert',
        'qaMod.aiFlag': 'Von KI markiert',
        'qa.aiBadge': '{n} von der KI markiert',
        'qa.aiShowFlagged': 'Markierte anzeigen',
        'qa.aiHideFlagged': 'Markierte ausblenden',
        'qa.aiFlag': 'Von der KI markiert',
        'qa.aiUnhide': 'Wieder anzeigen',
        'in.aiImport': 'Lehrplan mit KI importieren',
        'in.aiImportSub': 'Lade eine PDF, DOCX, TXT oder MD hoch — oder füge Text ein. Die KI erstellt Entwurfsmodule und -lektionen zum Überprüfen vor der Veröffentlichung.',
        'in.aiImportFile': 'Datei wählen',
        'in.aiImportPaste': 'Oder Lehrplan/Notizen hier einfügen (min. 80 Zeichen)…',
        'in.aiImportRun': 'Kursentwurf erstellen',
        'in.aiImportWorking': 'Lehrplan wird mit KI gelesen und erstellt… (kann ~30 s dauern)',
        'in.aiImportDone': 'Kurs mit {m} Modulen und {l} Lektionen erstellt — prüfen und veröffentlichen!',
        'in.aiImportShort': 'Wähle eine Datei oder füge mindestens 80 Zeichen Text ein',
        'in.aiImportDraftTitle': 'KI-importierter Kurs (Entwurf)',
    },
    'AR': {
        'qaMod.aiFilter': 'مُعلَّمة بالذكاء الاصطناعي',
        'qaMod.aiFlag': 'مُعلَّمة بالذكاء الاصطناعي',
        'qa.aiBadge': '{n} مُعلَّمة بالذكاء الاصطناعي',
        'qa.aiShowFlagged': 'إظهار المُعلَّمة',
        'qa.aiHideFlagged': 'إخفاء المُعلَّمة',
        'qa.aiFlag': 'مُعلَّمة بالذكاء الاصطناعي',
        'qa.aiUnhide': 'إظهار مرة أخرى',
        'in.aiImport': 'استيراد المنهج بالذكاء الاصطناعي',
        'in.aiImportSub': 'أرسل ملف PDF أو DOCX أو TXT أو MD — أو الصق النص. ينشئ الذكاء الاصطناعي وحدات ودروساً كمسودة لمراجعتها قبل النشر.',
        'in.aiImportFile': 'اختيار ملف',
        'in.aiImportPaste': 'أو الصق المنهج/الملاحظات هنا (80 حرفاً على الأقل)…',
        'in.aiImportRun': 'إنشاء مسودة الدورة',
        'in.aiImportWorking': 'جارٍ قراءة المنهج وإنشائه بالذكاء الاصطناعي… (قد يستغرق ~30 ثانية)',
        'in.aiImportDone': 'تم إنشاء الدورة بـ {m} وحدات و{l} دروس — راجع وانشر!',
        'in.aiImportShort': 'اختر ملفاً أو الصق 80 حرفاً من النص على الأقل',
        'in.aiImportDraftTitle': 'دورة مستوردة بالذكاء الاصطناعي (مسودة)',
    },
    'SW': {
        'qaMod.aiFilter': 'Zilikooneshwa na AI',
        'qaMod.aiFlag': 'Imeoneshwa na AI',
        'qa.aiBadge': '{n} zilikooneshwa na AI',
        'qa.aiShowFlagged': 'Onyesha zilikooneshwa',
        'qa.aiHideFlagged': 'Ficha zilikooneshwa',
        'qa.aiFlag': 'Imeoneshwa na AI',
        'qa.aiUnhide': 'Onyesha tena',
        'in.aiImport': 'Ingiza mtaala kwa AI',
        'in.aiImportSub': 'Pakia PDF, DOCX, TXT au MD — au weka maandishi. AI hutengeneza moduli na masomo kama rasimu ukague kabla ya kuchapisha.',
        'in.aiImportFile': 'Chagua faili',
        'in.aiImportPaste': 'Au weka mtaala/madokezo hapa (angalau herufi 80)…',
        'in.aiImportRun': 'Tengeneza rasimu ya kozi',
        'in.aiImportWorking': 'Inasoma na kutengeneza mtaala kwa AI… (inaweza kuchukua ~sekunde 30)',
        'in.aiImportDone': 'Kozi imetengenezwa na moduli {m} na masomo {l} — kagua na chapisha!',
        'in.aiImportShort': 'Chagua faili au weka angalau herufi 80 za maandishi',
        'in.aiImportDraftTitle': 'Kozi ilyoingizwa kwa AI (rasimu)',
    },
    'ZH': {
        'qaMod.aiFilter': 'AI 标记的提问',
        'qaMod.aiFlag': 'AI 标记',
        'qa.aiBadge': '{n} 条被 AI 标记',
        'qa.aiShowFlagged': '显示被标记的',
        'qa.aiHideFlagged': '隐藏被标记的',
        'qa.aiFlag': '被 AI 标记',
        'qa.aiUnhide': '重新显示',
        'in.aiImport': '用 AI 导入课程大纲',
        'in.aiImportSub': '上传 PDF、DOCX、TXT 或 MD 文件 — 或直接粘贴文本。AI 会创建模块和课程的草稿，发布前供你审阅。',
        'in.aiImportFile': '选择文件',
        'in.aiImportPaste': '或在此粘贴大纲/笔记（至少 80 个字符）…',
        'in.aiImportRun': '生成课程草稿',
        'in.aiImportWorking': '正在用 AI 读取并生成课程大纲…（可能需要约 30 秒）',
        'in.aiImportDone': '课程已创建：{m} 个模块、{l} 节课 — 请审阅后发布！',
        'in.aiImportShort': '请选择文件或粘贴至少 80 个字符的文本',
        'in.aiImportDraftTitle': 'AI 导入的课程（草稿）',
    },
}

FILES = {
    'src/lib/i18n/dicts-1.ts': ['PT', 'EN', 'ES'],
    'src/lib/i18n/dicts-2.ts': ['FR', 'DE', 'AR'],
    'src/lib/i18n/dicts-3.ts': ['SW', 'ZH'],
}

def json_quote(s: str) -> str:
    # TS literal seguro: usa aspas duplas quando o texto tem plica (l'IA)
    if "'" in s:
        return '"' + s.replace('\\', '\\\\').replace('"', '\\"') + '"'
    return "'" + s.replace('\\', '\\\\') + "'"

BLOCK_RE = re.compile(r'^export const ([A-Z]{2}): Dict')
# as chaves qa.* vivem em linhas COMPACTAS (várias chaves por linha) —
# injectamos as novas ANTES de 'qa.instructorTitle' na mesma linha
ANCHOR_RE = re.compile(r"^(\s*)'qa\.instructorTitle':")

def kv_line(lang: str, ind: str) -> str:
    v = VALUES[lang]
    return ind + ', '.join(f"'{k}': {json_quote(v[k])}" for k in KEYS)

ok = True
for path, langs in FILES.items():
    if any(KEYS[0] in l for l in open(path, encoding='utf-8')):
        print(f'SKIP {path} (chaves já presentes)'); continue
    lines = open(path, encoding='utf-8').read().split('\n')
    out, cur = [], None
    n_ins = 0
    for ln in lines:
        m = BLOCK_RE.match(ln)
        if m: cur = m.group(1)
        mm = ANCHOR_RE.match(ln)
        if mm and cur in VALUES:
            ind = mm.group(1)
            out.append(f"{ln[:mm.end(1)]}{kv_line(cur, '')}, {ln.lstrip()}")
            n_ins += len(KEYS)
            continue
        out.append(ln)
    expected = len(langs) * len(KEYS)
    if n_ins != expected:
        print(f'ERRO {path}: inseridas {n_ins}, esperadas {expected}'); ok = False; continue
    open(path, 'w', encoding='utf-8').write('\n'.join(out))
    print(f'OK {path}: +{n_ins} chaves (blocos: {", ".join(langs)})')

sys.exit(0 if ok else 1)
