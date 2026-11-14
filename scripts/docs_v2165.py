#!/usr/bin/env python3
# Carsai LMS — v2.165.0 (Lote EI): entradas em CHANGELOG ×2 e ROADMAP ×2.
import io

def insert_before(path, anchor, block):
    s = io.open(path, encoding='utf-8').read()
    assert anchor in s, f'âncora não encontrada em {path}'
    s = s.replace(anchor, block + anchor, 1)
    io.open(path, 'w', encoding='utf-8').write(s)
    print(f'{path}: inserido ✓')

CHANGELOG_EN = '''## [v2.165.0] — 2026-11-14

*Lote EI: the server-side brain actually LOADS in the serverless runtime — the missing tracing file fixed, CPU-only binaries, and an honest error with the real reason when the configured provider fails*

### Fixed

- **AI: the local GGUF now loads in the serverless runtime.** The chatbot's server brain died on import with `ENOENT …/llama/binariesGithubRelease.json` — the package reads that JSON at TOP-LEVEL on import and the file was missing from the function tracing (only `dist/**` and the CPU binary travelled), so every local-model call collapsed into the misleading «No AI provider is configured» and the connection test reported «working» merely from the idle status. The file is now traced into all six routes that can reach the local provider (`/api/chat`, `/api/chat-test`, `/api/qa-suggest`, `/api/quiz-gen`, `/api/syllabus-import`, `/api/discord/interactions`) through a shared trace list — verified in the built trace files (JSON + the native addon + its shared libraries present, ≈41 MB per function).
- **AI: CPU-only on the server, no build attempts.** `getLlama({ gpu: false, build: 'never' })` — the CUDA/Vulkan probe is skipped entirely (no GPU in the serverless) and a missing prebuilt binary now yields a clear error instead of the runtime trying to compile llama.cpp inside the lambda (impossible).
- **AI: the connection test reports success only after a real generation.** The status probe no longer counts as «working» while the model is merely idle — the panel's working target now reflects an actual answer from the model.
- **ui: honest chatbot error when the configured provider fails.** The chat stream carries the real failure reason (`no_provider:<reason>`) and the widget shows it translated in all 8 languages (new key `cb.providerFail`) instead of the generic «No AI provider is configured» message — the admin sees the actual cause directly in the chat.

### Quality

- tsc 0; eslint clean on touched files; i18n audit 0 missing (1 new key ×8); deep-links 23/23; mail-basic 1289/1289; the `node-llama-cpp` import verified against the real package (89 exports); production build OK with the six-route tracing confirmed in the `.nft.json` files.

'''

CHANGELOG_PT = '''## [v2.165.0] — 2026-11-14

*Lote EI: o cérebro do servidor CARREGA a sério no runtime serverless — o ficheiro de tracing em falta corrigido, binários CPU-only, e um erro honesto com o motivo real quando o provedor configurado falha*

### Fixed

- **ia: o GGUF local agora carrega no runtime serverless.** O cérebro do chatbot morria no import com `ENOENT …/llama/binariesGithubRelease.json` — o pacote lê esse JSON EM TOP-LEVEL no import e o ficheiro não viajava no tracing da função (só `dist/**` e o binário CPU iam), por isso qualquer chamada ao modelo local caía no enganoso «Nenhum provedor de IA está configurado» e o teste de ligação reportava «a funcionar» apenas pelo estado idle. O ficheiro agora viaja nas seis rotas que podem chegar ao provedor local (`/api/chat`, `/api/chat-test`, `/api/qa-suggest`, `/api/quiz-gen`, `/api/syllabus-import`, `/api/discord/interactions`) através de uma lista de trace partilhada — verificado nos ficheiros de trace construídos (JSON + o addon nativo + as bibliotecas partilhadas presentes, ≈41 MB por função).
- **ia: CPU-only no servidor, sem tentativas de compilação.** `getLlama({ gpu: false, build: 'never' })` — a sonda CUDA/Vulkan é saltada por completo (não há GPU no serverless) e um pré-compilado em falta dá agora um erro claro em vez de o runtime tentar compilar o llama.cpp dentro do lambda (impossível).
- **ia: o teste de ligação só reporta sucesso após uma geração real.** A sonda de estado deixou de contar como «a funcionar» com o modelo apenas idle — o alvo «a funcionar» do painel passa a reflectir uma resposta efectiva do modelo.
- **ui: erro honesto do chatbot quando o provedor configurado falha.** O stream do chat leva o motivo real da falha (`no_provider:<motivo>`) e o widget mostra-o traduzido nas 8 línguas (chave nova `cb.providerFail`) em vez do genérico «Nenhum provedor de IA está configurado» — o administrador vê a causa real directamente no chat.

### Quality

- tsc 0; eslint limpo nos ficheiros tocados; auditoria i18n 0 em falta (1 chave nova ×8); deep-links 23/23; mail-basic 1289/1289; o import do `node-llama-cpp` verificado contra o pacote real (89 exports); build de produção OK com o tracing das seis rotas confirmado nos `.nft.json`.

'''

ROADMAP_EN = '''### v2.165.0 — 2026-11-14 (Lote EI — the server brain actually LOADS: the missing tracing file fixed, CPU-only binaries, honest errors when the configured provider fails)
- [x] **EI — the local GGUF loads in the serverless runtime (the ENOENT fix)**: the production probe showed `Failed to load external module node-llama-cpp… ENOENT …/llama/binariesGithubRelease.json` — the package's dist reads that JSON at TOP-LEVEL on import and the file was not in the serverless tracing (only `dist/**` and the CPU binary travelled), so EVERY import died: the chat fell into «No AI provider is configured» even with the model configured, and the connection test only showed the real failure on the deep attempt. The file now travels with all six routes that can reach the local provider (`chat`, `chat-test`, `qa-suggest`, `quiz-gen`, `syllabus-import`, `discord/interactions`) via a shared trace list — verified in the built `.nft.json` (JSON + `llama-addon.node` + the `.so` set present, ≈41 MB per function)
- [x] **EI — CPU-only on the server**: `getLlama({ gpu: false, build: 'never' })` — skips the CUDA/Vulkan probe entirely (no GPU in the serverless) and refuses to compile llama.cpp inside the lambda (impossible) — a missing prebuilt binary now yields a clear error instead of a doomed build attempt
- [x] **EI — honest error when the configured provider fails**: the chat stream carries the REAL failure reason (`no_provider:<reason>`) and the widget shows it translated in all 8 languages (new key `cb.providerFail`) instead of the misleading «No AI provider is configured» — the admin sees the actual cause (e.g. the ENOENT) directly in the chat
- [x] **EI — the connection test only reports success after a REAL generation**: the status probe no longer counts as «working» while the model is merely idle — the panel's «working via» now reflects an actual answer from the model
- [x] **Quality** — tsc 0; eslint clean on touched files; i18n audit 0 missing (1 new key ×8); deep-links 23/23; mail-basic 1289/1289; the `node-llama-cpp` import verified against the real package; build OK with the six-route tracing confirmed in the `.nft.json` files

'''

ROADMAP_PT = '''### v2.165.0 — 2026-11-14 (Lote EI — o cérebro do servidor CARREGA a sério: ficheiro de tracing em falta corrigido, binários CPU-only, erros honestos quando o provedor configurado falha)
- [x] **EI — o GGUF local carrega no runtime serverless (a correcção do ENOENT)**: a sonda em produção mostrava `Failed to load external module node-llama-cpp… ENOENT …/llama/binariesGithubRelease.json` — o dist do pacote lê esse JSON EM TOP-LEVEL no import e o ficheiro não viajava no tracing do serverless (só `dist/**` e o binário CPU iam), por isso TODO import morria: o chat caía no «Nenhum provedor de IA está configurado» mesmo com o modelo configurado, e o teste de ligação só mostrava a falha real na tentativa profunda. O ficheiro agora viaja com as seis rotas que podem chegar ao provedor local (`chat`, `chat-test`, `qa-suggest`, `quiz-gen`, `syllabus-import`, `discord/interactions`) através de uma lista de trace partilhada — verificado nos `.nft.json` construídos (JSON + `llama-addon.node` + o conjunto `.so` presentes, ≈41 MB por função)
- [x] **EI — CPU-only no servidor**: `getLlama({ gpu: false, build: 'never' })` — salta por completo a sonda CUDA/Vulkan (não há GPU no serverless) e recusa compilar o llama.cpp dentro do lambda (impossível) — um pré-compilado em falta dá agora um erro claro em vez de uma tentativa de build condenada
- [x] **EI — erro honesto quando o provedor configurado falha**: o stream do chat leva o motivo REAL da falha (`no_provider:<motivo>`) e o widget mostra-o traduzido nas 8 línguas (chave nova `cb.providerFail`) em vez do enganoso «Nenhum provedor de IA está configurado» — o administrador vê a causa real (ex.: o ENOENT) directamente no chat
- [x] **EI — o teste de ligação só reporta sucesso após uma GERAÇÃO real**: a sonda de estado deixou de contar como «a funcionar» com o modelo apenas idle — o «Ligação a funcionar via» do painel passa a reflectir uma resposta efectiva do modelo
- [x] **Quality** — tsc 0; eslint limpo nos ficheiros tocados; auditoria i18n 0 em falta (1 chave nova ×8); deep-links 23/23; mail-basic 1289/1289; o import do `node-llama-cpp` verificado contra o pacote real; build OK com o tracing das seis rotas confirmado nos `.nft.json`

'''

insert_before('CHANGELOG.md', '## [v2.164.0] — 2026-11-14', CHANGELOG_EN)
insert_before('CHANGELOG.pt.md', '## [v2.164.0] — 2026-11-14', CHANGELOG_PT)
insert_before('ROADMAP.md', '### v2.164.0 — 2026-11-14 (Lote EG–EH', ROADMAP_EN)
insert_before('ROADMAP.pt.md', '### v2.164.0 — 2026-11-14 (Lote EG–EH', ROADMAP_PT)
