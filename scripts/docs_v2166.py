#!/usr/bin/env python3
# Carsai LMS — v2.166.0 (Lote EJ): README, CHANGELOG ×2, ROADMAP ×2.
import io, re

def insert_before(path, anchor, block):
    s = io.open(path, encoding='utf-8').read()
    if block.strip()[:30] in s:
        print(f'{path}: já inserido — salto')
        return
    assert anchor in s, f'âncora não encontrada em {path}'
    s = s.replace(anchor, block + anchor, 1)
    io.open(path, 'w', encoding='utf-8').write(s)
    print(f'{path}: inserido ✓')

def replace_line(path, startswith_marker, new_line, contains=None):
    lines = io.open(path, encoding='utf-8').read().split('\n')
    # idempotente: já substituído?
    if any(new_line[:40] in l for l in lines):
        print(f'{path}: já substituído — salto')
        return
    for i, l in enumerate(lines):
        if l.startswith(startswith_marker) and (contains is None or contains in l):
            lines[i] = new_line
            io.open(path, 'w', encoding='utf-8').write('\n'.join(lines))
            print(f'{path}: linha substituída ✓')
            return
    raise SystemExit(f'marcador não encontrado em {path}: {startswith_marker[:60]}')

# ── README.md: substitui o destaque v2.164 (cérebro no servidor) pelo novo ──
replace_line('README.md',
    '- **The AI brain now runs on the SERVER',
    '- **Multi-provider AI chatbot with priority + fallback (v2.166)** — the chatbot config moved to a **provider list in the database**: in Settings → Chatbot the admin adds several providers (Z.ai, OpenAI, Groq, OpenRouter, Google Gemini or any OpenAI-compatible custom endpoint), each with its **default endpoint and model pre-filled and editable**, an API key and an active toggle; **one provider is the priority** and the chat answers through it first — when it fails, the other active providers with a key answer in list order (**fallback**); every provider has its own test button (latency + real error), the diagnostic tab tests them all, and the environment-variable keys (ZAI_*/OPENROUTER_*/GROQ_*/OPENAI_*/GEMINI_API_KEY) are no longer needed — everything lives in the database. The server-side GGUF brain (v2.164) was retired after being unreliable in the serverless runtime.',
    contains='(v2.164)')
replace_line('README.md',
    '- **AI assistant** —',
    '- **AI assistant** — floating chatbot with platform context and conversation memory; **multi-provider with priority + fallback** (Z.ai/GLM, OpenAI, Groq, OpenRouter, Gemini, custom OpenAI-compatible endpoints — endpoint/model pre-filled and editable, all configured in the database).')

# ── README.pt.md ──
replace_line('README.pt.md',
    '- **O cérebro de IA agora corre no SERVIDOR',
    '- **Chatbot IA multi-provedor com prioritário + fallback (v2.166)** — a configuração do chatbot passou a uma **lista de provedores na base de dados**: em Definições → Chatbot o admin adiciona vários provedores (Z.ai, OpenAI, Groq, OpenRouter, Google Gemini ou um endpoint personalizado OpenAI-compatível), cada um com **endpoint e modelo por omissão pré-preenchidos e editáveis**, chave da API e interruptor activo; **um provedor é o prioritário** e o chat responde por ele primeiro — quando falha, os outros activos com chave respondem pela ordem da lista (**fallback**); cada provedor tem o seu botão de teste (latência + erro real), o diagnóstico testa todos em lote, e as chaves por variáveis de ambiente (ZAI_*/OPENROUTER_*/GROQ_*/OPENAI_*/GEMINI_API_KEY) deixaram de ser necessárias — tudo vive na base de dados. O cérebro GGUF no servidor (v2.164) foi retirado após se mostrar instável no runtime serverless.',
    contains='(v2.164)')
replace_line('README.pt.md',
    '- **Assistente de IA** —',
    '- **Assistente de IA** — chatbot flutuante com contexto da plataforma e memória de conversa; **multi-provedor com prioritário + fallback** (Z.ai/GLM, OpenAI, Groq, OpenRouter, Gemini, endpoints OpenAI-compatíveis personalizados — endpoint/modelo pré-preenchidos e editáveis, tudo configurado na base de dados).')

# ── CHANGELOG.md ──
CHANGELOG_EN = '''## [v2.166.0] — 2026-11-14

*Lote EJ: the chatbot becomes MULTI-PROVIDER — a provider list in the database with one PRIORITY and automatic fallback, per-provider tests, z.ai as a plain database provider with no environment variables — and the server GGUF brain retires after being unreliable in production*

### Added

- **AI: multi-provider chatbot with priority + fallback.** The provider config moved from a single «provider + key» pair to a **list** in the database (`site_settings.chatbot_providers`): each entry = one provider (Z.ai, OpenAI, Groq, OpenRouter, Google Gemini or any OpenAI-compatible custom endpoint) with a name, endpoint, API key, model and an active toggle. Every kind brings its **default endpoint and model** (both editable). One provider is the **priority** (`chatbot_active_provider`): the chat streams through it first and, when it fails, the other active providers with a key filled in answer in list order (**fallback**). A per-provider timeout (45 s) plus a global time budget keep the chat responsive even when several providers fail; the provider that actually answered names the footer («Powered by CarsaiBot · …»), the chat logs and the Discord bot (which follows the same chain). The admin editor (Settings → Chatbot) stacks every action vertically: test / set as priority / move up / move down / remove, with an add-provider picker.
- **AI: a test for every provider.** Each provider card has its own test button showing real latency and the real error (missing key, HTTP status, empty answer); the diagnostic box tests all configured providers in batch (priority first) and «working» only appears after a real answer. The chat-test endpoint accepts a provider id to test one entry in place.
- **general: automatic migration.** On first read, a database that still has the old single «provider + key» config seeds the new list from it (the retired «local» provider is not migrated) — nothing to redo by hand.

### Changed

- **AI: z.ai is now a plain database provider.** Base URL (`https://api.z.ai/api/paas/v4`) + API key stored in the database like every other provider (default model `glm-4.5-flash`); the environment-variable chain (`ZAI_*`, `OPENROUTER_API_KEY`, `GROQ_API_KEY`, `OPENAI_API_KEY`, `GEMINI_API_KEY`) left the chat, the AI routes (quiz generation, Q&A suggestions, syllabus import, content generation), the moderation and the embeddings — everything follows the same priority → fallback chain. The key-less built-in SDK stays only as the zero-config fallback for z.ai.
- **security: provider API keys are stripped for non-admin users.** The provider list carries the keys inside its JSON — the settings GET now removes them for non-admin clients (a `has_key` flag remains); the admin editor keeps them editable.

### Removed

- **AI: the server GGUF brain retires.** The «local» provider (LFM2.5-230M via `node-llama-cpp`) left the platform — in the serverless runtime it answered with long delays or not at all. The dependency, the serverless tracing config for it, the chatbot UI fields, the diagnostic attempts and the widget engine label are gone; `@wllama/wllama` had already left in v2.164 — the platform runs AI through the configured providers only.

### Quality

- tsc 0; eslint clean on touched files; i18n audit 0 missing (13 new `ad.prov*` keys, 4 rewritten and the `ad.local*` trio retired ×8); deep-links 23/23; mail-basic 1289/1289; production build OK.

'''

CHANGELOG_PT = '''## [v2.166.0] — 2026-11-14

*Lote EJ: o chatbot fica MULTI-PROVEDOR — lista de provedores na base de dados com um PRIORITÁRIO e fallback automático, teste por provedor, z.ai como provedor normal da base de dados sem variáveis de ambiente — e o cérebro GGUF no servidor sai após se mostrar instável em produção*

### Added

- **ia: chatbot multi-provedor com prioritário + fallback.** A configuração passou de um par «provedor + chave» para uma **lista** na base de dados (`site_settings.chatbot_providers`): cada entrada = um provedor (Z.ai, OpenAI, Groq, OpenRouter, Google Gemini ou um endpoint personalizado OpenAI-compatível) com nome, endpoint, chave da API, modelo e interruptor activo. Cada tipo traz **endpoint e modelo por omissão** (editáveis). Um provedor é o **prioritário** (`chatbot_active_provider`): o chat responde por ele primeiro e, quando falha, os outros activos com chave preenchida respondem pela ordem da lista (**fallback**). Um timeout por provedor (45 s) e um orçamento global de tempo mantêm o chat responsivo mesmo quando vários provedores falham; o provedor que realmente respondeu dá o nome ao rodapé («Powered by CarsaiBot · …»), aos registos do chat e ao bot do Discord (que segue a mesma cadeia). O editor no painel (Definições → Chatbot) empilha todas as acções: testar / definir como prioritário / mover para cima / mover para baixo / remover, com um selector para adicionar provedor.
- **ia: um teste para cada provedor.** Cada cartão de provedor tem o próprio botão de teste com latência real e o erro real (falta de chave, estado HTTP, resposta vazia); a caixa de diagnóstico testa todos os provedores configurados em lote (prioritário primeiro) e «a funcionar» só aparece após uma resposta real. O endpoint de diagnóstico aceita o id de um provedor para o testar isoladamente.
- **geral: migração automática.** Na primeira leitura, uma base de dados que ainda tenha a configuração antiga «provedor + chave» semeia a nova lista a partir dela (o provedor «local», retirado, não é migrado) — nada para refazer à mão.

### Changed

- **ia: z.ai passou a provedor normal da base de dados.** Base URL (`https://api.z.ai/api/paas/v4`) + chave da API guardadas na base de dados como nos outros provedores (modelo por omissão `glm-4.5-flash`); a cadeia por variáveis de ambiente (`ZAI_*`, `OPENROUTER_API_KEY`, `GROQ_API_KEY`, `OPENAI_API_KEY`, `GEMINI_API_KEY`) saiu do chat, das rotas de IA (geração de quizzes, sugestões de Q&A, importação de programas, geração de conteúdo), da moderação e dos embeddings — tudo segue a mesma cadeia prioritário → fallback. A SDK integrada sem chave fica apenas como fallback de custo zero do z.ai.
- **segurança: as chaves das APIs dos provedores não chegam a utilizadores não-admin.** A lista de provedores leva as chaves dentro do JSON — o GET de definições agora remove-as para clientes não-admin (fica uma bandeira `has_key`); o editor do admin mantém-nas editáveis.

### Removed

- **ia: o cérebro GGUF no servidor sai.** O provedor «local» (LFM2.5-230M via `node-llama-cpp`) deixou a plataforma — no runtime serverless respondia com demoras longas ou não respondia. A dependência, a configuração de tracing serverless para ele, os campos da UI do chatbot, as tentativas do diagnóstico e o rótulo do motor no widget saíram; o `@wllama/wllama` já tinha saído na v2.164 — a plataforma corre IA apenas pelos provedores configurados.

### Quality

- tsc 0; eslint limpo nos ficheiros tocados; auditoria i18n 0 em falta (13 chaves novas `ad.prov*`, 4 reescritas e o trio `ad.local*` retirado ×8); deep-links 23/23; mail-basic 1289/1289; build de produção OK.

'''

# ── ROADMAP ──
ROADMAP_EN = '''### v2.166.0 — 2026-11-14 (Lote EJ — the chatbot becomes MULTI-PROVIDER: provider list in the DB with priority + fallback and per-provider tests, z.ai as a plain DB provider, the server GGUF brain retires)
- [x] **EJ — MULTI-PROVIDER structure**: the provider config is now a LIST in the database (`site_settings.chatbot_providers`): entries of Z.ai, OpenAI, Groq, OpenRouter, Google Gemini or any OpenAI-compatible custom endpoint, each with name, endpoint, API key, model and active toggle; every kind brings its DEFAULT endpoint and model (editable); ONE provider is the PRIORITY (`chatbot_active_provider`) — the chat answers through it first and, when it fails, the other ACTIVE providers with a key filled in answer in list order (fallback); per-provider timeout (45 s) + global time budget keep the chat responsive; the provider that answered names the widget footer, the chat logs and the Discord bot (same chain); the admin editor stacks all actions vertically (test / priority / up / down / remove) with an add-provider picker
- [x] **EJ — a test for EVERY provider**: per-card test button with real latency and the real error (missing key, HTTP status, empty answer); the diagnostic box tests all configured providers in batch (priority first) and only says «working» after a real answer; the chat-test endpoint accepts a provider id for isolated tests
- [x] **EJ — z.ai becomes a normal provider**: base URL (`https://api.z.ai/api/paas/v4`) + key in the DATABASE like the others (default model `glm-4.5-flash`); the environment-variable chain (`ZAI_*`, `OPENROUTER_API_KEY`, `GROQ_API_KEY`, `OPENAI_API_KEY`, `GEMINI_API_KEY`) left the chat, the AI routes, the moderation and the embeddings; the key-less built-in SDK stays only as the zero-config fallback for z.ai
- [x] **EJ — the server GGUF brain retires**: the «local» provider (LFM2.5-230M via node-llama-cpp) left the platform after being unreliable in production — long delays or no answer; the dependency, its serverless tracing config, the chatbot UI fields, the diagnostic attempts and the widget engine label are gone
- [x] **EJ — settings privacy**: the API keys travel INSIDE the provider-list JSON — the settings GET strips them for non-admin clients (`has_key` flag only); automatic migration seeds the new list from the legacy single provider+key on first read (the «local» provider is not migrated)
- [x] **Quality** — tsc 0; eslint clean on touched files; i18n audit 0 missing (13 new `ad.prov*` keys + 4 rewritten + `ad.local*` retired ×8); deep-links 23/23; mail-basic 1289/1289; production build OK

'''

ROADMAP_PT = '''### v2.166.0 — 2026-11-14 (Lote EJ — o chatbot fica MULTI-PROVEDOR: lista de provedores na BD com prioritário + fallback e teste por provedor, z.ai como provedor normal da BD, o cérebro GGUF no servidor sai)
- [x] **EJ — estrutura MULTI-PROVEDOR**: a configuração de provedores passou a ser uma LISTA na base de dados (`site_settings.chatbot_providers`): entradas de Z.ai, OpenAI, Groq, OpenRouter, Google Gemini ou um endpoint personalizado OpenAI-compatível, cada uma com nome, endpoint, chave da API, modelo e interruptor activo; cada tipo traz endpoint e modelo POR OMISSÃO (editáveis); UM provedor é o PRIORITÁRIO (`chatbot_active_provider`) — o chat responde por ele primeiro e, quando falha, os outros ACTIVOS com chave preenchida respondem pela ordem da lista (fallback); timeout por provedor (45 s) + orçamento global de tempo mantêm o chat responsivo; o provedor que respondeu dá o nome ao rodapé do widget, aos registos do chat e ao bot do Discord (mesma cadeia); o editor no painel empilha todas as acções (testar / prioritário / cima / baixo / remover) com um selector para adicionar provedor
- [x] **EJ — um teste para CADA provedor**: botão de teste por cartão com latência real e o erro real (falta de chave, estado HTTP, resposta vazia); a caixa de diagnóstico testa todos os provedores configurados em lote (prioritário primeiro) e só diz «a funcionar» após uma resposta real; o endpoint de diagnóstico aceita o id de um provedor para testes isolados
- [x] **EJ — z.ai passou a provedor normal**: base URL (`https://api.z.ai/api/paas/v4`) + chave na BASE DE DADOS como nos outros (modelo por omissão `glm-4.5-flash`); a cadeia por variáveis de ambiente (`ZAI_*`, `OPENROUTER_API_KEY`, `GROQ_API_KEY`, `OPENAI_API_KEY`, `GEMINI_API_KEY`) saiu do chat, das rotas de IA, da moderação e dos embeddings; a SDK integrada sem chave fica apenas como fallback de custo zero do z.ai
- [x] **EJ — o cérebro GGUF no servidor sai**: o provedor «local» (LFM2.5-230M via node-llama-cpp) deixou a plataforma após se mostrar instável em produção — demoras longas ou sem resposta; a dependência, a configuração de tracing serverless dele, os campos da UI do chatbot, as tentativas do diagnóstico e o rótulo do motor no widget saíram
- [x] **EJ — privacidade das definições**: as chaves das APIs viajam DENTRO do JSON da lista de provedores — o GET de definições remove-as para clientes não-admin (só fica a bandeira `has_key`); migração automática semeia a nova lista a partir da configuração legada «provedor + chave» na primeira leitura (o provedor «local» não é migrado)
- [x] **Quality** — tsc 0; eslint limpo nos ficheiros tocados; auditoria i18n 0 em falta (13 chaves novas `ad.prov*` + 4 reescritas + `ad.local*` retirado ×8); deep-links 23/23; mail-basic 1289/1289; build de produção OK

'''

insert_before('CHANGELOG.md', '## [v2.165.0] — 2026-11-14', CHANGELOG_EN)
insert_before('CHANGELOG.pt.md', '## [v2.165.0] — 2026-11-14', CHANGELOG_PT)
insert_before('ROADMAP.md', '### v2.165.0 — 2026-11-14 (Lote EI', ROADMAP_EN)
insert_before('ROADMAP.pt.md', '### v2.165.0 — 2026-11-14 (Lote EI', ROADMAP_PT)

# estado actual + rodapé de lotes
def patch(path, old_state, new_state, old_lote, new_lote_first):
    s = io.open(path, encoding='utf-8').read()
    if new_state in s and new_lote_first[:20] in s:
        print(f'{path}: já aplicado — salto')
        return
    assert old_state in s and old_lote in s, f'{path}: âncoras ausentes'
    s = s.replace(old_state, new_state, 1)
    s = s.replace(old_lote, new_lote_first + '\n' + old_lote, 1)
    io.open(path, 'w', encoding='utf-8').write(s)
    print(f'{path}: estado + rodapé ✓')

patch('ROADMAP.md',
    '## 🔜 Current state (v2.165.0) — 🧪 TESTING PHASE',
    '## 🔜 Current state (v2.166.0) — 🧪 TESTING PHASE',
    '> **Lote EI (v2.165.0 — the server brain actually loads: the missing tracing file fixed, CPU-only binaries, honest errors when the configured provider fails)**',
    '> **Lote EJ (v2.166.0 — the chatbot becomes multi-provider: provider list in the DB with priority + fallback and per-provider tests, z.ai as a plain DB provider, the server GGUF brain retires)**')
patch('ROADMAP.pt.md',
    '## 🔜 Estado actual (v2.165.0) — 🧪 FASE DE TESTES',
    '## 🔜 Estado actual (v2.166.0) — 🧪 FASE DE TESTES',
    '> **Lote EI (v2.165.0 — o cérebro do servidor carrega a sério: ficheiro de tracing em falta corrigido, binários CPU-only, erros honestos quando o provedor configurado falha)**',
    '> **Lote EJ (v2.166.0 — o chatbot fica multi-provedor: lista de provedores na BD com prioritário + fallback e teste por provedor, z.ai como provedor normal da BD, o cérebro GGUF no servidor sai)**')
