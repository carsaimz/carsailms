# Contributing — Carsai Academy

> 🇵🇹 Português abaixo · [Português abaixo](#português)

## Language of this project

The product's working language is **Portuguese (Mozambique)**; English mirrors every document (`*.pt.md` / `*.md`). Code comments follow the same rule: Portuguese first.

## Commits — Conventional Commits (since v2.153.0)

Every commit follows [Conventional Commits 1.0.0](https://www.conventionalcommits.org):

```
type(scope): short imperative summary (max ~72 chars, no trailing period)

Optional body: what changed and WHY, one paragraph per work item.
Optional footer: BREAKING CHANGE: <description> when incompatible.
```

**Types in use:**

| Type | Meaning | Example |
|------|---------|---------|
| `feat` | new feature (user-visible) | `feat(v2.154.0): lesson reading time estimate` |
| `fix` | bug fix | `fix(v2.154.0): badge PDF overflow on long cargo names` |
| `refactor` | behaviour-preserving change | `refactor(v2.154.0): extract shared i18n helper for error pages` |
| `perf` | performance improvement | `perf(v2.154.0): cache brand logo module-wide` |
| `docs` | documentation only | `docs: README feature list for v2.153` |
| `test` | tests only | `test(v2.154.0): pwd-strength heuristics` |
| `build` | build system / dependencies | `build: bump next to 15.x` |
| `ci` | CI / GitHub Actions | `ci: poll health after deploy` |
| `chore` | maintenance, metadata | `chore(v2.154.0): bump version to 2.154.0` |

- `scope` is usually the version being shipped (`feat(v2.153.0): …`); for small single-topic commits a scope like the area is fine (`fix(badges): …`).
- Breaking changes append `!` before the colon (`feat!:`) and/or a `BREAKING CHANGE:` footer.
- Batch releases use ONE commit per version with the batch scope and a body that describes every item — the changelog keeps the per-item detail.
- No attribution lines in messages (no «(dono: …)» or similar).

## Changelog — Keep a Changelog (since v2.153.0)

[`CHANGELOG.md`](CHANGELOG.md) (EN) and [`CHANGELOG.pt.md`](CHANGELOG.pt.md) (PT) gain an entry per release with the categories:

- **Added** — new features.
- **Changed** — changes to existing behaviour.
- **Removed** — features/elements taken away.
- **Fixed** — bug fixes.
- **Quality** — project-specific: test counts, QA passes, tooling notes.

Entries before v2.153.0 keep the original narrative format (not rewritten retroactively). Both language files must stay in sync — every entry lands in EN **and** PT.

## Other conventions

- **i18n ×8** — every user-facing string lands in all 8 languages (pt, en, es, fr, de, ar, sw, zh). `node scripts/i18n-audit.mjs` must report 0 missing.
- **Buttons stack vertically** — full-width buttons one below the other, never side by side in a row.
- **No simulated data in production** — honest empty states only.
- **Validation before every push** — `npx tsc --noEmit`, `npm run lint`, `node scripts/i18n-audit.mjs`, the PDF test suites (`test-cert-pdf`, `test-idcard-pdf`, `test-invoice-pdf`, `test-transcript-pdf`) and `npm run build`.
- **Versioning** — `node scripts/bump-version.mjs X.Y.Z` updates the six version points + `app-config.json`; the hub release (`carsaimz/carsailms-app`) is dispatched after every push.

## Português

A língua de trabalho do produto é o **português de Moçambique**; o inglês espelha todos os documentos. Os comentários do código seguem a mesma regra.

**Commits** — desde a v2.153.0 usamos [Conventional Commits](https://www.conventionalcommits.org): `tipo(escopo): resumo no imperativo`. Tipos: **feat** (funcionalidade nova), **fix** (correcção), **refactor**, **perf**, **docs**, **test**, **build**, **ci**, **chore**; o escopo costuma ser a versão (`feat(v2.153.0): …`). Mudanças incompatíveis levam `!` antes dos dois pontos. Lançamentos em lote usam UM commit por versão, com o corpo a descrever cada item. Sem linhas de atribuição («(dono: …)» ou semelhantes).

**Changelog** — desde a v2.153.0 seguimos o formato [Keep a Changelog](https://keepachangelog.com) com as secções **Added** / **Changed** / **Removed** / **Fixed** + **Quality** (testes e QA). O CHANGELOG.md (EN) e o CHANGELOG.pt.md (PT) ficam sempre sincronizados — cada entrada sai nas duas línguas. Entradas anteriores à v2.153.0 mantêm o formato narrativo original.

**Outras convenções** — cada texto novo sai nas 8 línguas (auditoria i18n = 0 em falta); botões EMPILHADOS verticalmente, nunca lado a lado; dados simulados nunca chegam à produção; antes de cada push correm tsc, lint, auditoria i18n, as suites de PDF e o build; a versão sobe via `scripts/bump-version.mjs` e o hub de lançamentos (`carsaimz/carsailms-app`) é accionado após cada push.
