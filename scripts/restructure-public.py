#!/usr/bin/env python3
# v3.1 reestruturação: extrai HomePage + SponsorsStrip de public.tsx
# (movidos para src/components/home/) e limpa imports órfãos.
import io

P = 'src/components/views/public.tsx'
with io.open(P, 'r', encoding='utf-8') as f:
    lines = f.readlines()

# sanity: confirmar âncoras antes de cortar
assert lines[55].startswith('export function HomePage'), lines[55][:60]
assert lines[490].startswith('export function SponsorsStrip'), lines[490][:60]
assert lines[503].rstrip() == '}', lines[503][:60]
# comentário de cabeçalho da secção (53-55) + HomePage (56-486) + gap/comentário/SponsorsStrip (487-504)
del lines[52:504]
s = ''.join(lines)

# limpar imports órfãos (só a HomePage/SponsorsStrip usavam)
s = s.replace("import { useRouter } from 'next/navigation' // v2.114: navegação interna (CTA descargas)\n", "")
s = s.replace("// v2.163 (EF): fundo «fluido» premium do herói (100% CSS — substitui o three.js)\nimport { FluidBackdrop } from '@/components/lms/fluid-backdrop'\n", "")
s = s.replace("import { LogoMarquee, LogoGrid, fetchBrandLogos, type BrandLogo } from '@/components/lms/logo-marquee'\n", "")
s = s.replace(
    "import { APP_BUNDLE, API_BASE, setAppSession, isWebsite, siteOrigin } from '@/lib/app-shell' // v2.27: app nativa; v2.114: isWebsite (CTA só no site); v2.160: siteOrigin (links partilhados)",
    "import { APP_BUNDLE, API_BASE, setAppSession, siteOrigin } from '@/lib/app-shell' // v2.27: app nativa; v2.160: siteOrigin (links partilhados)",
)

# nota de reestruturação no topo
s = s.replace(
    "// Carsai Academy — Páginas públicas\n",
    "// Carsai Academy — Páginas públicas\n// v3.1 (reestruturação): a HomePage e a SponsorsStrip mudaram para o\n// módulo dedicado '@/components/home' (herói 3D + secções modulares).\n",
    1,
)

with io.open(P, 'w', encoding='utf-8') as f:
    f.write(s)
print('OK — public.tsx linhas restantes:', len(lines))
