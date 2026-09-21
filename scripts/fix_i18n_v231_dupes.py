#!/usr/bin/env python3
# v2.31 fix: remove chaves shop.shape* duplicadas do bloco v2.31
# (já existem na secção v2.26 de cosméticos avançados)
import re

TARGETS = [
    ('src/lib/i18n/dicts-1.ts', 'PT'),
    ('src/lib/i18n/dicts-1.ts', 'EN'),
    ('src/lib/i18n/dicts-1.ts', 'ES'),
    ('src/lib/i18n/dicts-2.ts', 'FR'),
    ('src/lib/i18n/dicts-2.ts', 'DE'),
    ('src/lib/i18n/dicts-2.ts', 'AR'),
    ('src/lib/i18n/dicts-3.ts', 'SW'),
    ('src/lib/i18n/dicts-3.ts', 'ZH'),
]

for path, const in TARGETS:
    src = open(path).read()
    marker = f'export const {const}: Dict = {{\n'
    start = src.index(marker)
    nxt = src.find('export const', start + len(marker))
    end = nxt if nxt > 0 else len(src)
    seg = src[start:end]
    blk_start = seg.find('// v2.31 —')
    blk_end = seg.find("'set.premCouponDiscount'")
    if blk_start < 0 or blk_end < 0:
        print(f'{const}: bloco v2.31 não encontrado — skip')
        continue
    region = seg[blk_start:blk_end]
    removed = len(re.findall(r"'shop\.shape(?:_[a-z]+)?':", region))
    region = re.sub(r"'shop\.shape(?:_[a-z]+)?': '[^']*',\s*", '', region)
    seg = seg[:blk_start] + region + seg[blk_end:]
    src = src[:start] + seg + src[end:]
    open(path, 'w').write(src)
    print(f'{const}: {removed} chaves shape removidas do bloco v2.31')
print('Concluído.')
