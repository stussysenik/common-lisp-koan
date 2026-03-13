# Progress

## Metrics

| Metric | Count |
|--------|-------|
| Koans | 30 |
| Categories | 6 |
| CLI Koan Files | 7 |
| Web Components | 8 |
| Validation Strategies | 4 |
| API Endpoints | 9 |
| Doc Pages | 19 |

---

## Phases

### Phase 1: Scaffold

- [x] Root monorepo (package.json, bunfig.toml, tsconfig, .gitignore, commitlint, husky)
- [x] `packages/shared` — types, constants, utilities
- [x] `apps/server` — Elysia skeleton, GraphQL Yoga, SQLite storage
- [x] `apps/web` — SvelteKit 5, routing, layout, CSS
- [x] `cli/` — contemplate.lisp, test-framework.lisp, 7 koan files

### Phase 2: Lisp Engine

- [x] `lisp-executor.ts` — SBCL spawn, security preamble, timeout/memory limits
- [x] `sexp-parser.ts` — TypeScript s-expression tokenizer and parser
- [x] `error-humanizer.ts` — SBCL error to friendly message mapping
- [x] `validator.ts` — Strategy Pattern dispatcher

### Phase 3: Validation + Content

- [x] `eval-match` strategy
- [x] `sexp-structure` strategy
- [x] `function-output` strategy
- [x] `composite` strategy
- [x] Environments (base, tree-utils, query-macros)
- [x] Mock data (bookstore-lisp-data)
- [x] 30 challenge files across 6 categories

### Phase 4: Frontend

- [x] `EditorPanel.svelte` — textarea with Ctrl+Enter submit
- [x] `TeachingPanel.svelte` — markdown teaching text, task, inline hints
- [x] `ReplOutput.svelte` — REPL-style validation output
- [x] `CategoryList.svelte` — sidebar navigation
- [x] `SexpViewer.svelte` — interactive s-expression tree visualization
- [x] `EnvironmentPanel.svelte` — collapsible prelude display
- [x] `HintDrawer.svelte` — slide-out progressive hint drawer
- [x] Challenge page 3-column grid integration

### Phase 5: Documentation

- [x] README.md
- [x] CLAUDE.md
- [x] openspec/AGENTS.md
- [x] PROGRESS.md
- [x] Astro Starlight docs site (19 pages)

### Phase 6: Ship

- [x] Charm-style README rewrite
- [x] Semantic-release configuration
- [x] GitHub Actions CI + release workflows
- [x] MIT license
- [x] GitHub repo creation + initial push

---

## Decision Log

| Decision | Rationale |
|----------|-----------|
| SBCL via `Bun.spawn()` | Lightweight, fresh process per validation for isolation |
| Strategy Pattern for validation | Extensible, each strategy is a pure function |
| SQLite WAL mode | Single-file, concurrent reads, no external DB |
| 3-column grid layout | Teaching (left), Editor+REPL (center), Tree+Env (right) |
| Package shadowing for security | Prevents file/process access in learner code |
| Semantic-release | Automated versioning tied to conventional commits |
