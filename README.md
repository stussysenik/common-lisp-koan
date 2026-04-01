<p align="center">
  <h1 align="center">Common Lisp Koans</h1>
  <p align="center"><em>Data is code. Code is data. Fill in the blanks until you believe it.</em></p>
</p>

<p align="center">
  <a href="https://github.com/stussysenik/common-lisp-koan/actions/workflows/ci.yml"><img src="https://github.com/stussysenik/common-lisp-koan/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <a href="https://github.com/stussysenik/common-lisp-koan/releases"><img src="https://img.shields.io/github/v/release/stussysenik/common-lisp-koan?style=flat&color=8839ef" alt="Release"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue?style=flat" alt="License"></a>
</p>

---

30 interactive puzzles that teach Common Lisp's deepest idea: the notation you use to write programs is the same notation the language uses for data. Each koan has `____` blanks you fill in until the code runs. No lectures — just practice.

## Quick Start

![Demo](demo.gif)


```bash
# install dependencies
bun install

# start the web app (server + frontend)
bun run dev
```

Open **http://localhost:5173** and begin.

Or skip the browser entirely:

```bash
cd cli && sbcl --script contemplate.lisp
```

## Prerequisites

| Tool | Install |
|------|---------|
| **SBCL** | `brew install sbcl` |
| **Bun** | `curl -fsSL https://bun.sh/install \| bash` |

---

## The Path

| # | Category | You Will Learn | Koans |
|---|----------|----------------|-------|
| 1 | **The Parenthesized World** | S-expressions are both data and code | 5 |
| 2 | **Self-Labeling Data** | Keywords, plists, alists, structured records | 5 |
| 3 | **Trees All the Way Down** | Cons cells, tree navigation, traversal | 5 |
| 4 | **Lists as Tables** | Filter, select, join — relational modeling in lists | 5 |
| 5 | **Code that Writes Code** | Macros, macroexpand, building a query DSL | 5 |
| 6 | **The Immutable Way** | Functional updates, reduce, persistent data | 5 |

---

## Three Principles

**Homoiconicity** — `(+ 1 2)` is a list and an instruction. Code is written in the data structures the language manipulates. You can inspect, transform, and generate programs the same way you work with any list.

**Immutability** — `cons` creates a new pair. `append` returns a new list. Nothing is mutated. This eliminates a class of bugs and makes code trivially testable.

**Tree-syntax as relational modeling** — A list of plists is a table. `remove-if-not` is WHERE. `mapcar` is SELECT. Nested lookups are JOINs. Macros compile keyword queries into Lisp at expansion time.

---

## Architecture

```
Browser
  │
  ▼
SvelteKit (:5173)
  │  POST /api/validate
  ▼
Elysia API (:3001)
  │
  ▼
ValidationEngine
  ├── eval-match        compare printed output
  ├── sexp-structure    check s-expression shape
  ├── function-output   run function against test cases
  └── composite         combine strategies
  │
  ▼
LispExecutor
  ├── sandboxed SBCL subprocess
  ├── 5s timeout / 128MB limit
  └── security preamble (shadows dangerous fns)
  │
  ▼
SQLite — learner progress
```

---

## Project Structure

```
common-lisp-koan/
  packages/
    shared/               types, constants, utilities
  apps/
    server/               Elysia API + SBCL execution engine
    web/                  SvelteKit 5 frontend
  content/
    challenges/           30 challenge definitions
      01-sexp-duality/
      02-keywords-data/
      03-tree-syntax/
      04-relational-modeling/
      05-macros-codegen/
      06-immutability/
    environments/         Lisp prelude code
    mock-data/            Bookstore dataset
  cli/
    contemplate.lisp      CLI entry point
    koans/                Lisp files with ____ blanks
```

---

## Development

| Command | Description |
|---------|-------------|
| `bun install` | Install all workspace dependencies |
| `bun run dev` | Start server + web in parallel |
| `bun run dev:server` | Server only (Elysia on :3001) |
| `bun run dev:web` | Web only (SvelteKit on :5173) |
| `bun test` | Run all tests |
| `bun run test:challenges` | Challenge content tests only |
| `bun run build` | Build all packages |
| `bun run lint` | Lint all packages |

---

## Adding Koans

1. Create a file in the appropriate category: `content/challenges/01-sexp-duality/006-new-koan.ts`
2. Export a `LispChallenge` object with `id`, `title`, `starterCode`, `validation`, and `referenceSolution`
3. Re-export from the category's `index.ts`
4. Optionally add a CLI version in `cli/koans/` and register it in `cli/.koans`

Validation strategies: `eval-match`, `sexp-structure`, `function-output`, `composite`. See `packages/shared/src/types/validation.ts` for type definitions.

---

## License

[MIT](LICENSE)
