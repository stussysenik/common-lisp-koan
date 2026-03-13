<!-- OPENSPEC:START -->
# OpenSpec Instructions

These instructions are for AI assistants working in this project.

Always open `@/openspec/AGENTS.md` when the request:
- Mentions planning or proposals (words like proposal, spec, change, plan)
- Introduces new capabilities, breaking changes, architecture shifts, or big performance/security work
- Sounds ambiguous and you need the authoritative spec before coding

Use `@/openspec/AGENTS.md` to learn:
- How to create and apply change proposals
- Spec format and conventions
- Project structure and guidelines

Keep this managed block so 'openspec update' can refresh the instructions.

<!-- OPENSPEC:END -->

# Common Lisp Koans

Interactive Common Lisp learning platform. Bun monorepo with SvelteKit frontend, Elysia API server, and SBCL execution engine. 30 challenges across 6 categories teach homoiconicity, immutability, and tree-syntax as relational modeling through fill-in-the-blank koans.

## Key Commands

```bash
# Install all workspace dependencies
bun install

# Start both server and web in parallel (development)
bun run dev

# Start server only (Elysia on port 3001)
bun run dev:server

# Start web only (SvelteKit on port 5173)
bun run dev:web

# Run all tests
bun test

# Run challenge content tests only
bun run test:challenges

# CLI koan runner (no server needed)
cd cli && sbcl --script contemplate.lisp

# Build all packages
bun run build

# Lint all packages
bun run lint
```

## Architecture

```
packages/shared          @lisp-koans/shared -- types, constants, utilities
apps/server              @lisp-koans/server -- Elysia HTTP + GraphQL + SBCL engine
apps/web                 @lisp-koans/web    -- SvelteKit 5 frontend with CodeMirror
content/                 30 challenge definitions as TypeScript modules
  challenges/            Grouped by category (01-sexp-duality through 06-immutability)
  environments/          Lisp prelude code (base, tree-utils, query-macros)
  mock-data/             Bookstore dataset for relational challenges
cli/                     Standalone SBCL koan runner
  contemplate.lisp       Entry point -- loads koans from .koans manifest
  koans/                 Lisp files with ____ blanks
```

### Server pipeline

`POST /api/validate { challengeId, code }` triggers:
1. Challenge lookup from in-memory registry
2. ValidationEngine dispatches to strategy (eval-match, sexp-structure, function-output, composite)
3. LispExecutor spawns sandboxed SBCL subprocess (security preamble, 5s timeout, 128MB limit)
4. Result checked against validation rules
5. Attempt recorded in SQLite via bun:sqlite
6. ValidationResult returned with pass/fail + educational feedback

### API endpoints

- `GET  /health` -- server status + SBCL availability
- `GET  /api/challenges` -- all challenges grouped by category
- `GET  /api/challenges/:categoryId/:challengeId` -- single challenge
- `POST /api/validate` -- validate learner code
- `GET  /api/progress` -- all progress records
- `GET  /api/progress/:challengeId` -- single progress record
- `POST /api/progress/:challengeId/hint` -- reveal next hint
- `DELETE /api/progress/:challengeId` -- reset progress
- `ALL  /graphql` -- GraphQL Yoga endpoint

## Conventions

### Svelte 5

Use Svelte 5 runes exclusively. Do not use Svelte 4 stores or reactive declarations.

- `$state()` for reactive local state
- `$props()` for component props
- `$derived()` for computed values
- `$effect()` for side effects
- `$bindable()` for two-way binding props

### TypeScript

- Strict mode enabled (`tsconfig.base.json` at root)
- All shared types live in `packages/shared/src/types/`
- Import types from `@lisp-koans/shared` (workspace dependency)
- Prefer `satisfies` over `as` for type assertions

### Commits

Conventional commits enforced via commitlint + husky:
- `feat:` new feature
- `fix:` bug fix
- `docs:` documentation only
- `refactor:` code change that neither fixes a bug nor adds a feature
- `test:` adding or updating tests
- `chore:` build, CI, tooling changes

### File naming

- Challenge files: `NNN-kebab-case.ts` (e.g. `001-hello-lisp.ts`)
- Components: `PascalCase.svelte`
- Utilities: `kebab-case.ts`
- CLI koans: `kebab-case.lisp`

## Important Patterns

### Validation Strategy Pattern

The `ValidationEngine` (`apps/server/src/engine/validator.ts`) uses a discriminated union (`LispValidationRule`) to dispatch to one of four strategies:

- **eval-match** (`strategies/eval-match.ts`): Execute code in SBCL, compare printed result string
- **sexp-structure** (`strategies/sexp-structure.ts`): Parse s-expression tree, run structural checks
- **function-output** (`strategies/function-output.ts`): Execute learner's function with test inputs
- **composite** (`strategies/composite.ts`): Combine multiple strategies with AND/OR logic

Each strategy returns a `ValidationResult { passed, message, details? }`.

### SBCL Security Sandbox

The `LispExecutor` (`apps/server/src/engine/lisp-executor.ts`) runs learner code in a sandboxed SBCL subprocess:

- Creates a `:sandbox` package that shadows dangerous functions (`open`, `delete-file`, `rename-file`, `run-program`, `sb-ext:run-program`)
- Sets `HOME=/tmp` in the subprocess environment
- Enforces 5-second timeout (configurable)
- Limits dynamic space to 128MB
- Uses sentinel markers in stdout to parse results vs errors
- Wraps learner code in `handler-case` for graceful error capture

### Challenge Content Structure

Each challenge module in `content/challenges/` default-exports a `LispChallenge` object. Key fields:

- `environment`: Lisp prelude loaded before learner code (helper functions, structs)
- `bindings`: `defvar`/`defparameter` forms for global variables
- `starterCode`: Template with `____` blanks the learner fills in
- `validation`: Strategy-based rule (see above)
- `referenceSolution`: The solved version (never sent to frontend)

### Error Humanizer

`apps/server/src/engine/error-humanizer.ts` translates cryptic SBCL error messages into beginner-friendly explanations. Add new patterns here when learners encounter confusing errors.
