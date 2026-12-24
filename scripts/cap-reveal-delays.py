#!/usr/bin/env python3
# v3.0.0 — cap dos delays de stagger nos Reveal (máx. 80ms, escadinha 40ms).
# Emil Kowalski / choreograph: product UI stagger 30-80ms, total <300ms.
# O dono reportou que a informação demorava a aparecer — delays de 90-340ms
# eram o segundo maior contribuinte (depois das durações de 0.62/0.72s).
import pathlib

# (ficheiro, [(old, new), ...]) — substituições literais, uma passagem por ficheiro
CAP = "Math.min"
EDITS = {
    "src/components/views/home/hero-section.tsx": [
        ('<Reveal dir="left" delay={80}>', '<Reveal dir="left" delay={40}>'),
        ('<Reveal dir="left" delay={120}>', '<Reveal dir="left" delay={60}>'),
        ('<Reveal dir="right" delay={220}>', '<Reveal dir="right" delay={70}>'),
        ('<Reveal dir="up" delay={320}>', '<Reveal dir="up" delay={80}>'),
        ('<Reveal dir="zoom" delay={340}', '<Reveal dir="zoom" delay={80}'),
    ],
    "src/components/views/home/stats-band.tsx": [
        ("delay={i * 80}", "delay={Math.min(i * 40, 80)}"),
    ],
    "src/components/views/home/featured-courses.tsx": [
        ("delay={i * 100}", "delay={Math.min(i * 40, 80)}"),
    ],
    "src/components/views/home/latest-posts.tsx": [
        ("delay={(i % 3) * 100}", "delay={(i % 3) * 40}"),
    ],
    "src/components/views/home/why-section.tsx": [
        ("delay={i * 110}", "delay={Math.min(i * 40, 80)}"),
    ],
    "src/components/views/home/ecosystem-3d.tsx": [
        ("delay={idx * 100}", "delay={Math.min(idx * 40, 80)}"),
    ],
    "src/components/views/public.tsx": [
        ("delay={(i % 9) * 60}", "delay={Math.min((i % 9) * 40, 80)}"),
        ("delay={(i % 9) * 50}", "delay={Math.min((i % 9) * 40, 80)}"),
        ("delay={i * 110}", "delay={Math.min(i * 40, 80)}"),
        ("delay={i * 100}", "delay={Math.min(i * 40, 80)}"),
        ("delay={(i % 2) * 90}", "delay={(i % 2) * 40}"),
        ("delay={i * 90}", "delay={Math.min(i * 40, 80)}"),
        ("delay={(i % 5) * 70}", "delay={Math.min((i % 5) * 40, 80)}"),
    ],
    "src/components/views/paths.tsx": [
        ("delay={(i % 9) * 60}", "delay={Math.min((i % 9) * 40, 80)}"),
    ],
    "src/components/views/community.tsx": [
        ("delay={(ti % 9) * 50}", "delay={Math.min((ti % 9) * 40, 80)}"),
        ("delay={(pi % 4) * 60}", "delay={(pi % 4) * 40}"),
    ],
    "src/components/views/organisation.tsx": [
        ('<Reveal dir="up" delay={60}>', '<Reveal dir="up" delay={40}>'),
        ('<Reveal dir="up" delay={120}>', '<Reveal dir="up" delay={80}>'),
    ],
    "src/components/views/partner.tsx": [
        ('<Reveal dir="up" delay={60}>', '<Reveal dir="up" delay={40}>'),
        ('<Reveal dir="up" delay={120}>', '<Reveal dir="up" delay={80}>'),
    ],
}

root = pathlib.Path("/home/z/my-project")
for rel, pairs in EDITS.items():
    p = root / rel
    txt = p.read_text(encoding="utf-8")
    for old, new in pairs:
        if old not in txt:
            print(f"MISS  {rel}: {old}")
        else:
            txt = txt.replace(old, new)
            print(f"OK    {rel}: {old} -> {new}")
    p.write_text(txt, encoding="utf-8")
print("done")
