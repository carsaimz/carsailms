#!/usr/bin/env python3
# mail-strings.ts: adiciona lb_li4 (terminal Alpine REAL na app) às 8 línguas
# + campo no interface. Inserido depois de lb_li3 em cada bloco.
import sys

PATH = '/home/z/my-project/src/lib/mail-strings.ts'
src = open(PATH, encoding='utf-8').read()

LI4 = {
 'pt': 'Terminal Alpine REAL na app Android — instala o Alpine Linux (proot, sem root) num toque e usa comandos verdadeiros',
 'en': 'REAL Alpine terminal in the Android app — install Alpine Linux (proot, no root) with one tap and use real commands',
 'es': 'Terminal Alpine REAL en la app Android — instala Alpine Linux (proot, sin root) con un toque y usa comandos reales',
 'fr': 'Terminal Alpine RÉEL dans l\'app Android — installe Alpine Linux (proot, sans root) en un geste et utilise de vraies commandes',
 'de': 'ECHTES Alpine-Terminal in der Android-App — Alpine Linux (proot, ohne Root) mit einem Tipp installieren und echte Befehle nutzen',
 'ar': 'طرفية Alpine حقيقية في تطبيق أندرويد — ثبت Alpine Linux (proot، بدون root) بنقرة واحدة واستخدم أوامر حقيقية',
 'sw': 'Terminal ya Alpine HALISI ndani ya app ya Android — sakinisha Alpine Linux (proot, bila root) kwa gusa moja na tumia amri halisi',
 'zh': 'Android 应用内的真实 Alpine 终端——一键安装 Alpine Linux（proot，无需 root），使用真实命令',
}

# 1. interface: lb_li3 → lb_li3 + lb_li4
iface_old = "  lb_li1: string; lb_li2: string; lb_li3: string; lb_b2: string; lb_cta: string"
iface_new = "  lb_li1: string; lb_li2: string; lb_li3: string; lb_li4: string; lb_b2: string; lb_cta: string"
assert iface_old in src, 'interface anchor ausente'
src = src.replace(iface_old, iface_new, 1)

# 2. valores: inserir lb_li4 a seguir de cada lb_li3 (por língua, pela ordem do ficheiro)
import re
blocks = list(re.finditer(r"  lb_li3: '[^']*',\n", src))
assert len(blocks) == 8, f'lb_li3 ×{len(blocks)} — esperava 8'
langs = ['pt','en','es','fr','de','ar','sw','zh']  # ordem dos blocos no ficheiro
# inserir de trás para a frente para manter os offsets
for m, lang in zip(reversed(blocks), reversed(langs)):
    val = LI4[lang].replace("'", "\\'")
    ins = f"  lb_li4: '{val}',\n"
    src = src[:m.end()] + ins + src[m.end():]

open(PATH, 'w', encoding='utf-8').write(src)
print('lb_li4 adicionado ×8 + interface')
