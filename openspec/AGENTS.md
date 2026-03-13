# AGENTS.md -- Common Lisp Koans

## Project Overview

**Common Lisp Koans** is an interactive learning platform that teaches Common Lisp through fill-in-the-blank puzzles (koans). Learners replace `____` blanks in Lisp s-expressions until the code evaluates correctly. The platform validates solutions by spawning sandboxed SBCL (Steel Bank Common Lisp) subprocesses and checking results against strategy-based validation rules.

The project is a Bun monorepo with three main workspaces, a content package, and a standalone CLI runner.

## Tech Stack

| Layer | Technology | Notes |
|-------|-----------|-------|
| Runtime | Bun | Package manager, bundler, test runner, SQLite driver |
| Frontend | SvelteKit 5 | Svelte 5 runes, CodeMirror editor, Vite |
| API Server | Elysia | Bun-native HTTP framework with TypeBox validation |
| GraphQL | GraphQL Yoga | Framework-agnostic GraphQL server |
| Lisp Engine | SBCL | Steel Bank Common Lisp, spawned as child process |
| Database | SQLite | Via bun:sqlite, stores learner progress |
| Types | TypeScript | Strict mode, shared type package |
| Commits | Conventional Commits | Enforced via commitlint + husky |

## File Structure

```
common-lisp-koan/
  package.json              Root monorepo config (workspaces, scripts)
  tsconfig.base.json        Shared TypeScript config
  bunfig.toml               Bun configuration
  commitlint.config.js      Conventional commit rules

  packages/
    shared/                 @lisp-koans/shared
      src/
        types/
          challenge.ts      LispChallenge, Category, Hint, ChallengeDifficulty
          validation.ts     LispValidationRule (discriminated union of 4 strategies)
          index.ts          Re-exports
        constants/
          categories.ts     CATEGORIES array (6 categories in learning order)
          index.ts          Re-exports
        utils/
          challenge.ts      Challenge helper functions
          index.ts          Re-exports
        index.ts            Package entry point

  apps/
    server/                 @lisp-koans/server
      src/
        index.ts            Elysia app -- REST + GraphQL + health endpoints
        engine/
          lisp-executor.ts  Spawns sandboxed SBCL subprocesses
          validator.ts      ValidationEngine (Strategy Pattern dispatcher)
          sexp-parser.ts    S-expression tokenizer and parser
          error-humanizer.ts  Translates SBCL errors to friendly messages
          strategies/
            eval-match.ts       Execute + compare result string
            sexp-structure.ts   Parse + check tree shape
            function-output.ts  Run function against test cases
            composite.ts        Combine strategies (AND/OR)
        plugins/
          graphql.ts        GraphQL Yoga schema and resolvers
        storage/
          progress.ts       SQLite progress tracking (bun:sqlite)

    web/                    @lisp-koans/web
      src/
        app.html            HTML shell
        app.css             Global styles
        routes/
          +layout.svelte    Root layout
          +page.svelte      Home / category list page
          challenge/[categoryId]/[challengeId]/
            +page.svelte    Challenge view (editor + teaching panel)
        lib/
          components/
            EditorPanel.svelte    CodeMirror Lisp editor
            TeachingPanel.svelte  Markdown teaching text + hints
            ReplOutput.svelte     Validation result display
            CategoryList.svelte   Category navigation grid

  content/                  Challenge content package
    challenges/
      01-sexp-duality/      5 challenges (001-005)
      02-keywords-data/     5 challenges (006-010)
      03-tree-syntax/       5 challenges (011-015)
      04-relational-modeling/ 5 challenges (016-020)
      05-macros-codegen/    5 challenges (021-025)
      06-immutability/      5 challenges (026-030)
    environments/           Lisp prelude code
      base.ts               Core environment
      tree-utils.ts         Tree manipulation helpers
      query-macros.ts       Query DSL macro environment
    mock-data/
      bookstore-lisp-data.ts  Bookstore dataset for relational challenges

  cli/                      Standalone SBCL runner
    contemplate.lisp        Entry point (sbcl --script contemplate.lisp)
    test-framework.lisp     Assertion macros for CLI koans
    .koans                  Ordered manifest of koan files to load
    koans/                  Lisp files with ____ blanks
      asserts.lisp
      sexp-duality.lisp
      keywords-data.lisp
      tree-syntax.lisp
      relational-modeling.lisp
      macros-codegen.lisp
      immutability.lisp

  openspec/
    proposals/              Change proposals
    AGENTS.md               This file
```

## Naming Conventions

| Element | Convention | Example |
|---------|-----------|---------|
| Challenge files | `NNN-kebab-case.ts` | `001-hello-lisp.ts` |
| Category dirs | `NN-kebab-case/` | `01-sexp-duality/` |
| Svelte components | `PascalCase.svelte` | `EditorPanel.svelte` |
| TypeScript utils | `kebab-case.ts` | `lisp-executor.ts` |
| CLI koan files | `kebab-case.lisp` | `sexp-duality.lisp` |
| Type interfaces | `PascalCase` | `LispChallenge`, `ValidationResult` |
| Category IDs | `kebab-case` slug | `sexp-duality`, `keywords-data` |
| Challenge IDs | `kebab-case` slug | `hello-lisp`, `cons-cells` |
| Package names | `@lisp-koans/kebab-case` | `@lisp-koans/shared` |
| Commit messages | Conventional Commits | `feat: add tree traversal challenge` |

## Guidelines for Adding New Koans / Challenges

### 1. Choose the right category

The six categories form a learning progression. Place your challenge in the category that best matches the concept it teaches. If in doubt, prefer the later category -- it is better to ask a learner to apply something they have already seen than to introduce it too early.

### 2. Create the challenge file

Create a new TypeScript module in the appropriate category directory:

```
content/challenges/NN-category-name/NNN-challenge-slug.ts
```

The file number (NNN) should continue from the highest existing number. The file must default-export a `LispChallenge` object with all required fields.

### 3. Required fields checklist

- `id`: Unique kebab-case slug (must not collide with any existing challenge ID)
- `title`: Short human-readable name
- `categoryId`: Must match an existing category ID from `packages/shared/src/constants/categories.ts`
- `order`: Global ordering number (continue from highest existing)
- `difficulty`: One of `"beginner"`, `"elementary"`, `"intermediate"`, `"advanced"`
- `teachingText`: Markdown explaining the concept. Should teach, not just describe. Include code examples.
- `taskDescription`: One sentence telling the learner what to do
- `environment`: Lisp code loaded before the learner's code (can be empty string)
- `bindings`: `defvar`/`defparameter` forms (can be empty string)
- `starterCode`: Lisp code with `____` blanks. Each blank represents a valid s-expression the learner must fill in.
- `validation`: A `LispValidationRule` -- choose the appropriate strategy:
  - `eval-match` for "make this evaluate to X" challenges
  - `sexp-structure` for "write code with this shape" challenges
  - `function-output` for "define a function that does X" challenges
  - `composite` when you need multiple checks
- `hints`: Array of `{ order, text }` -- progressive hints from gentle nudge to near-answer
- `successMessage`: Encouraging message that reinforces the concept
- `failureMessage`: Helpful message that does not give away the answer
- `referenceSolution`: The solved version of `starterCode`

### 4. Register the challenge

Add a re-export to the category's `index.ts`:

```typescript
export { default as challengeNNN } from "./NNN-challenge-slug.ts";
```

### 5. Add a CLI version (optional)

If you want the challenge available in the standalone CLI runner:

1. Add the assertion to the appropriate file in `cli/koans/`
2. Use the `assert-equal` and `true-or-false` macros from `test-framework.lisp`
3. Ensure the file is listed in `cli/.koans`

### 6. Test your challenge

- Run `bun test content/` to execute content tests
- Run `bun run dev` and verify the challenge works in the browser
- Verify that the `referenceSolution` passes validation
- Verify that the `starterCode` (with blanks) does NOT pass validation
- Check that each hint is progressively more helpful

## Change Proposals

For significant changes (new features, architecture shifts, breaking changes), create a proposal in `openspec/proposals/` before implementing. A proposal should include:

1. **Problem statement**: What is the current limitation or need?
2. **Proposed solution**: What will change and why?
3. **Scope**: Which packages/files are affected?
4. **Migration plan**: If breaking, how do we transition?
5. **Testing plan**: How will the change be verified?

Name proposal files with the format `YYYY-MM-DD-short-description.md`.
