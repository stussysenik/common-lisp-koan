---
title: System Overview
description: Architecture of the Common Lisp Koans platform — components, data flow, and design decisions.
---

The Common Lisp Koans platform is a monorepo containing multiple workspaces
that work together to deliver an interactive Lisp learning experience. This
page describes the high-level architecture, component responsibilities, and
data flow.

## System Diagram

```
                        Browser
                          |
                   +--------------+
                   |  apps/web    |
                   |  (Frontend)  |
                   +--------------+
                          |
                     HTTP / JSON
                          |
                   +--------------+
                   | apps/server  |
                   |  (Bun API)   |
                   +--------------+
                      |        |
              +-------+        +--------+
              |                         |
     +------------------+     +------------------+
     | content/          |    | SBCL             |
     | challenges/       |    | (Lisp Evaluator) |
     +------------------+     +------------------+
              |
     +------------------+
     | packages/shared  |
     | (Types, Utils)   |
     +------------------+
```

## Component Responsibilities

### `packages/shared` — Shared Foundation

The shared package defines the domain model used by every other workspace:

| Export      | Purpose                                       |
| ----------- | --------------------------------------------- |
| Types       | `LispChallenge`, `Category`, `ValidationRule` |
| Constants   | `CATEGORIES` array, category lookup helpers   |
| Utilities   | Challenge ordering, difficulty helpers         |

This package has **zero runtime dependencies**. It is pure TypeScript types
and constants, ensuring it can be imported anywhere without bloating bundles.

### `content/challenges` — Koan Definitions

Each koan is a TypeScript file that exports a `LispChallenge` object. The
challenges are organized into six category directories:

```
content/challenges/
  01-sexp-duality/       # 5 koans (001-005)
  02-keywords-data/      # 5 koans (006-010)
  03-tree-syntax/        # 5 koans (011-015)
  04-relational-modeling/ # 5 koans (016-020)
  05-macros-codegen/     # 5 koans (021-025)
  06-immutability/       # 5 koans (026-030)
```

Each challenge file contains:
- **Teaching text** — Markdown-formatted explanation of the concept
- **Starter code** — Lisp code with `____` blanks
- **Validation rules** — how to check the learner's answer
- **Hints** — progressive hints from gentle to explicit
- **Reference solution** — the canonical correct answer

### `apps/server` — API Server

The Bun-based API server has two main responsibilities:

1. **Serve challenge data** — expose koan definitions as JSON via REST endpoints.
2. **Evaluate Lisp code** — receive the learner's code, run it through SBCL,
   and return validation results.

The evaluation pipeline:

```
Learner's code
      |
      v
+-- Assemble full program --+
|  1. Environment prelude   |
|  2. Bindings (defvar)     |
|  3. Learner's code        |
+---------------------------+
      |
      v
   SBCL (subprocess)
      |
      v
  Parse output
      |
      v
  Run validation strategy
      |
      v
  Return ValidationResult
```

:::note[Security]
SBCL runs in a sandboxed subprocess with resource limits (CPU time, memory).
The evaluator strips dangerous operations and enforces a timeout to prevent
infinite loops or resource exhaustion.
:::

### `apps/web` — Browser Frontend

The web application provides the interactive koan interface:

- **Koan browser** — navigate categories and select a koan
- **Code editor** — edit Lisp code with syntax highlighting
- **Submission flow** — send code to the server and display results
- **Progress tracking** — mark completed koans and show advancement
- **Hint system** — reveal hints one at a time

### `cli` — Command-Line Interface

An alternative to the browser interface for terminal-oriented learners. The
CLI presents koans in the terminal, accepts code input, and communicates with
the same API server.

## Validation Strategies

The platform supports four validation strategies, each suited to different
kinds of challenges:

| Strategy           | How it works                                     | Use case                    |
| ------------------ | ------------------------------------------------ | --------------------------- |
| `eval-match`       | Compare SBCL output against expected string      | "Make this evaluate to 42"  |
| `sexp-structure`   | Check the shape of the code itself               | "Write a 3-level nested list"|
| `function-output`  | Run the defined function against test cases      | "Define a factorial function"|
| `composite`        | Combine multiple rules (all must pass or any)    | Complex multi-part checks   |

See the [Adding Koans](/architecture/adding-koans/) guide for detailed
examples of each strategy.

## Data Flow: Solving a Koan

Here is the complete sequence when a learner submits code:

1. **Frontend** sends `{ challengeId, code }` to the API.
2. **Server** loads the challenge definition from `content/challenges`.
3. **Server** assembles the full Lisp program: `environment` + `bindings` + learner's `code`.
4. **Server** spawns an SBCL subprocess and feeds it the assembled program.
5. **SBCL** evaluates the code and prints the result to stdout.
6. **Server** captures stdout and applies the challenge's validation strategy.
7. **Server** returns a `ValidationResult` with `passed`, `message`, and optional `details`.
8. **Frontend** displays the success or failure message, updates progress.

## Design Principles

- **Content as code.** Koan definitions are TypeScript files, not database
  entries. This makes them version-controlled, reviewable, and testable.
- **Thin server.** The server is a pipeline, not a framework. It assembles,
  evaluates, and validates. No ORM, no sessions, no authentication.
- **Shared types.** The `packages/shared` package ensures type safety across
  the entire stack — from challenge definitions to API responses to UI rendering.
- **Progressive difficulty.** The six categories and four difficulty levels
  create a smooth learning curve from "what is prefix notation?" to "write a
  query DSL with macros".
