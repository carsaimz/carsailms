#!/usr/bin/env python3
# Carsai LMS — v2.46: 3 chaves novas (fluxo de inscrição a preço ZERO) × 8 línguas
# Padrão v2.43/v2.44: ancoragem na N-ésima ocorrência da chave 'ck.subtotal'
# (1 por objecto de língua, pela ordem PT, EN, ES | FR, DE, AR | SW, ZH)
import re, sys

KEYS = {
    'pt': {
        'ck.freeInfo': 'Este curso é gratuito — basta confirmar a inscrição para começar a aprender.',
        'ck.couponFree': 'O cupom cobre 100% do preço — confirma a inscrição e a factura fica a 0.',
        'ck.couponFreeTitle': 'Cupom 100% — inscrição gratuita',
    },
    'en': {
        'ck.freeInfo': 'This course is free — just confirm your enrolment to start learning.',
        'ck.couponFree': 'The coupon covers 100% of the price — confirm your enrolment and the invoice stays at 0.',
        'ck.couponFreeTitle': '100% coupon — free enrolment',
    },
    'es': {
        'ck.freeInfo': 'Este curso es gratuito: basta confirmar la inscripción para empezar a aprender.',
        'ck.couponFree': 'El cupón cubre el 100% del precio: confirma la inscripción y la factura queda a 0.',
        'ck.couponFreeTitle': 'Cupón del 100%: inscripción gratuita',
    },
    'fr': {
        'ck.freeInfo': 'Ce cours est gratuit — confirmez simplement votre inscription pour commencer à apprendre.',
        'ck.couponFree': 'Le coupon couvre 100 % du prix — confirmez votre inscription et la facture reste à 0.',
        'ck.couponFreeTitle': 'Coupon 100 % — inscription gratuite',
    },
    'de': {
        'ck.freeInfo': 'Dieser Kurs ist kostenlos — bestätige einfach die Einschreibung, um zu starten.',
        'ck.couponFree': 'Der Gutschein deckt 100 % des Preises ab — bestätige die Einschreibung, die Rechnung bleibt bei 0.',
        'ck.couponFreeTitle': '100 % Gutschein — kostenlose Einschreibung',
    },
    'ar': {
        'ck.freeInfo': 'هذه الدورة مجانية — أكّد التسجيل فقط لتبدأ التعلم.',
        'ck.couponFree': 'القسيمة تغطي 100% من السعر — أكّد التسجيل وستكون الفاتورة 0.',
        'ck.couponFreeTitle': 'قسيمة 100% — تسجيل مجاني',
    },
    'sw': {
        'ck.freeInfo': 'Kozi hii ni ya bure — thibitisha usajili tu uanze kujifunza.',
        'ck.couponFree': 'Kuponi inafunika 100% ya bei — thibitisha usajili na ankara itakuwa 0.',
        'ck.couponFreeTitle': 'Kuponi ya 100% — usajili wa bure',
    },
    'zh': {
        'ck.freeInfo': '本课程免费——只需确认报名即可开始学习。',
        'ck.couponFree': '优惠券覆盖100%的价格——确认报名后发票金额为0。',
        'ck.couponFreeTitle': '100%优惠券——免费报名',
    },
}

ORDER = ['pt', 'en', 'es', 'fr', 'de', 'ar', 'sw', 'zh']
FILES = [
    ('src/lib/i18n/dicts-1.ts', ['pt', 'en', 'es']),
    ('src/lib/i18n/dicts-2.ts', ['fr', 'de', 'ar']),
    ('src/lib/i18n/dicts-3.ts', ['sw', 'zh']),
]

def q(s: str) -> str:
    # escapar apóstrofos — os dicts usam aspas simples com \' quando preciso
    return s.replace('\\', '\\\\').replace("'", "\\'")

def line_for(lang: str) -> str:
    kv = ', '.join(f"'{k}': '{q(v)}'" for k, v in KEYS[lang].items())
    return f"  {kv},\n"

def main() -> int:
    base = 'src/lib/i18n/'
    ok = True
    for rel, langs in FILES:
        path = base + rel.split('/')[-1]
        with open(path, encoding='utf-8') as f:
            lines = f.readlines()
        anchors = [i for i, l in enumerate(lines) if "'ck.subtotal':" in l]
        if len(anchors) != len(langs):
            print(f"ERRO {path}: {len(anchors)} âncoras ck.subtotal, esperado {len(langs)}")
            ok = False
            continue
        # inserir de baixo para cima para não invalidar os índices
        for lang, ai in sorted(zip(langs, anchors), key=lambda x: -x[1]):
            if f"'ck.freeInfo':" in ''.join(lines):
                pass  # (verificação global abaixo)
            lines.insert(ai + 1, line_for(lang))
        with open(path, 'w', encoding='utf-8') as f:
            f.writelines(lines)
        print(f"{path}: inserido {len(langs)} blocos ({', '.join(langs)})")
    return 0 if ok else 1

if __name__ == '__main__':
    sys.exit(main())
