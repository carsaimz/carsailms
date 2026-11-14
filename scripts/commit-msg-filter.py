#!/usr/bin/env python
"""msg-filter for filter-branch: strip attribution phrases from two commit bodies."""
import sys

F6 = """feat(chatbot): the bot runs LFM2.5-230M on the device — zero server load

v2.163.0 (Lote EE): the CarsaiBot gains a lightweight on-device brain —
LFM2.5-230M Heretic (GGUF Q4_K_M, ~146 MB) runs 100% in the browser/WebView
via llama.cpp WASM (wllama 3.13.0): the GGUF downloads once from the
HuggingFace CDN, stays in the browser cache and never touches the repo
(GitHub blocks >100 MB) or the server (which only hands the compact context
via /api/chat-context) — zero server load.
- src/lib/local-ai.ts finally written — the interrupted session had left
  the widget importing this module without shipping it (and .gitignore's
  bare local-* pattern was swallowing the file; now anchored to the root)
- streaming answers token by token, Liquid AI's own generation settings
  (temperature 0.1, top_k 50), cache_prompt between turns, abortable
  download, unload on close, mode persisted across visits
- escalation to humans (v2.162 ED) also works in local mode
"""

BE = """refactor(ui): premium fluid backdrop replaces the three.js hero

v2.163.0 (Lote EF): the design goes premium with a fluid look, and the
decorative animations leave the platform (only loading feedback stays).
- hero-scene.tsx (the three.js swarm) deleted; three/@types/three leave
  the dependency surface
- new FluidBackdrop: 100% CSS — three brand gradient blobs + film grain
  à la Linear/Vercel; no filter:blur, zero JavaScript; drift only on
  >=1024px, static on mobile/lite/reduced-motion; ember + light tones
- decorative animations retired: parallax layers, floating icons, rising
  bubbles, spinning guilloché, pop-in stars, the scroll reveal system
  (content is simply there) and the floating hero logo
- kept on purpose: typewriter caret, pop-in on tabs/bars, skeletons,
  spinners and hover/focus micro-feedback
"""

import os
commit = os.environ.get('GIT_COMMIT', '')
if commit == 'f6f5b53611f50a1319658d4455eff8dde0ae15b5':
    sys.stdout.write(F6)
elif commit == '1be26d36343547912b8e9ade27e70f10b1422b5e':
    sys.stdout.write(BE)
else:
    sys.stdout.write(sys.stdin.read())
