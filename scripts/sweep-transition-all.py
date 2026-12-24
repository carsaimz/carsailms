#!/usr/bin/env python3
# v3.0.0 — sweep `transition-all` → propriedades EXPLÍCITAS (Emil Kowalski /
# animation-performance Hard Rule 4: "Never transition: all — animates
# whatever changes next, including layout properties nobody intended").
import pathlib

EDITS = {
    "src/components/ui/button.tsx": [
        ("transition-all duration-200 ease-out active:scale-[0.97]",
         "transition-[color,background-color,border-color,box-shadow,transform,filter] duration-200 ease-out active:scale-[0.97]"),
    ],
    "src/components/ui/card.tsx": [
        ("transition-all duration-300 ease-out hover:shadow-",
         "transition-[transform,box-shadow,border-color] duration-300 ease-out hover:shadow-"),
    ],
    "src/components/ui/switch.tsx": [
        ("shadow-xs transition-all outline-none", "shadow-xs transition-colors outline-none"),
    ],
    "src/components/ui/accordion.tsx": [
        ("text-sm font-medium transition-all outline-none", "text-sm font-medium transition-colors outline-none"),
    ],
    "src/components/ui/toast.tsx": [
        ("shadow-lg transition-all data-[swipe=cancel]",
         "shadow-lg transition-[transform] data-[swipe=cancel]"),
    ],
    "src/components/ui/progress.tsx": [
        ("bg-primary h-full w-full flex-1 transition-all", "bg-primary h-full w-full flex-1 transition-[width]"),
    ],
    "src/components/ui/input-otp.tsx": [
        ("shadow-xs transition-all outline-none", "shadow-xs transition-[border-color,box-shadow] outline-none"),
    ],
    "src/components/ui/navigation-menu.tsx": [
        ("text-sm transition-all outline-none", "text-sm transition-colors outline-none"),
    ],
    "src/components/ui/sidebar.tsx": [
        ("-translate-x-1/2 transition-all ease-linear", "-translate-x-1/2 transition-colors ease-linear"),
    ],
    "src/components/lab/tools.tsx": [
        ("transition-all hover:border-primary/40 hover:shadow-md",
         "transition-[border-color,box-shadow] hover:border-primary/40 hover:shadow-md"),
    ],
    "src/components/lab/terminal.tsx": [
        ("bg-primary transition-all duration-300", "bg-primary transition-[width] duration-300"),
    ],
    "src/components/layout/chatbot-widget.tsx": [
        ("transition-all hover:scale-105", "transition-[transform,box-shadow] hover:scale-105"),
    ],
    "src/components/lms/design-preview-dialog.tsx": [
        ("border transition-all ${roleKey", "border transition-colors ${roleKey"),
    ],
    "src/components/lms/id-cards.tsx": [
        ("border p-1.5 text-center transition-all ${isActive",
         "border p-1.5 text-center transition-[border-color,box-shadow,background-color] ${isActive"),
    ],
    "src/components/lms/shared.tsx": [
        ("hover:shadow-xl hover:-translate-y-1 transition-all duration-300",
         "hover:shadow-xl hover:-translate-y-1 transition-[transform,box-shadow] duration-300"),
    ],
    "src/app/download-app/page.tsx": [
        ("transition-all duration-200 motion-reduce:hover:transform-none",
         "transition-[border-color,box-shadow,color] duration-200 motion-reduce:hover:transform-none"),
    ],
    "src/components/views/organisation.tsx": [
        ("bg-orange-500/70 transition-all", "bg-orange-500/70 transition-[width]"),
    ],
    "src/components/views/public.tsx": [
        ("text-left transition-all carsai-card-lift",
         "text-left transition-[border-color,box-shadow,background-color] carsai-card-lift"),
    ],
    "src/components/views/community.tsx": [
        ("rounded-full transition-all", "rounded-full transition-[width]"),
    ],
    "src/components/views/admin.tsx": [
        ("from-orange-600 to-orange-400 rounded-t-lg transition-all",
         "from-orange-600 to-orange-400 rounded-t-lg transition-[height]"),
        ("px-3 py-1 text-[11px] font-semibold border transition-all ${roleF",
         "px-3 py-1 text-[11px] font-semibold border transition-colors ${roleF"),
        ("relative rounded-xl border p-2 text-center transition-all",
         "relative rounded-xl border p-2 text-center transition-[border-color,box-shadow,background-color]"),
    ],
    "src/components/views/tools.tsx": [
        ("p-6 text-center transition-all hover:border-primary/40",
         "p-6 text-center transition-[border-color] hover:border-primary/40"),
        ("carsai-panel p-5 mb-3 transition-all hover:shadow-lg",
         "carsai-panel p-5 mb-3 transition-[box-shadow] hover:shadow-lg"),
        ("rounded-2xl border bg-card p-5 transition-all hover:border-primary/40 hover:shadow-md",
         "rounded-2xl border bg-card p-5 transition-[border-color,box-shadow] hover:border-primary/40 hover:shadow-md"),
    ],
    "src/components/views/docs.tsx": [
        ("hover:shadow-md hover:border-orange-500/40 transition-all group",
         "hover:shadow-md hover:border-orange-500/40 transition-[border-color,box-shadow] group"),
        ("group-hover:translate-x-0.5 transition-all", "group-hover:translate-x-0.5 transition-transform"),
    ],
    "src/components/views/gamification.tsx": [
        ("rounded-full transition-all ${d.claimed", "rounded-full transition-[width] ${d.claimed"),
        ("from-amber-400 to-orange-600 transition-all", "from-amber-400 to-orange-600 transition-[width]"),
    ],
    "src/components/views/home/ecosystem-3d.tsx": [
        ("group-hover:gap-2.5 transition-all", "group-hover:gap-2.5 transition-[gap]"),
    ],
}

root = pathlib.Path("/home/z/my-project")
total_ok = total_miss = 0
for rel, pairs in EDITS.items():
    p = root / rel
    txt = p.read_text(encoding="utf-8")
    for old, new in pairs:
        if old not in txt:
            print(f"MISS  {rel}: {old[:60]}")
            total_miss += 1
        else:
            txt = txt.replace(old, new)
            total_ok += 1
            print(f"OK    {rel}: {old[:60]}")
    p.write_text(txt, encoding="utf-8")
print(f"done ok={total_ok} miss={total_miss}")
