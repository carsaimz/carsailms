#!/usr/bin/env python3
"""Inject harvested + hand-written PT values for missing keys into dict-pt.ts."""
import json, re

harvested = json.load(open('/tmp/harvested.json'))
extra = {
  'ac.deleteQ': 'Apagar este registo?',
  'ad.chatbotLog': 'Registo do assistente',
  'ad.donationsMgmt': 'Gestão de doações',
  'apost.deleteQ': 'Apagar este artigo?',
  'au.deleteQ': 'Apagar esta conta?',
  'ins.navAdmin': 'Instituições',
  'ky.navAdmin': 'Verificações',
  'lp.deleteQ': 'Apagar esta trilha?',
  'mt.deleteQ': 'Apagar este material?',
  'mt.navAdmin': 'Materiais',
  'n.coursesMgmt': 'Gestão de cursos',
  'n.instructorsMgmt': 'Gestão de formadores',
  'org.navAudits': 'Auditorias',
  'org.navComm': 'Comunidade',
  'org.navCourses': 'Cursos',
  'org.navEarnings': 'Ganhos',
  'org.navLessons': 'Aulas',
  'org.navMembers': 'Membros',
  'org.navSettings': 'Definições',
  'pt.navAds': 'Anúncios',
  'pt.navBlog': 'Blogue',
  'qaMod.title': 'Perguntas e respostas',
  'wd.navAdmin': 'Levantamentos',
}
allv = {**harvested, **extra}
have = set(re.findall(r"'([a-z0-9_.]+)'\s*:", open('src/lib/i18n/dict-pt.ts', encoding='utf-8').read()))
new = {k: v for k, v in allv.items() if k not in have}

def esc(s):
    return s.replace('\\', '\\\\').replace("'", "\\'")

block = '\n/* novo front-end v3: chaves em falta (fallbacks oficiais) */\n'
block += ''.join(f"  '{k}': '{esc(v)}',\n" for k, v in sorted(new.items()))
src = open('src/lib/i18n/dict-pt.ts', encoding='utf-8').read()
src = src.rstrip()[:-1] + block + '}\n' if src.rstrip().endswith('}') else src + block
open('src/lib/i18n/dict-pt.ts', 'w', encoding='utf-8').write(src)
print('injectadas:', len(new))
