---
title: Installation
description: Clone the repository, install dependencies, and start the development server.
---

This guide walks you through setting up the Common Lisp Koans platform locally.
The whole process takes about two minutes.

## Clone the Repository

```bash
git clone https://github.com/s3nik/common-lisp-koan.git
cd common-lisp-koan
```

## Install Dependencies

The project is a monorepo with several workspaces. Bun resolves and installs
all of them in a single command:

```bash
bun install
```

This installs dependencies for:

| Workspace              | Description                              |
| ---------------------- | ---------------------------------------- |
| `packages/shared`      | Shared types, constants, and utilities   |
| `apps/server`          | Bun-based API server with SBCL evaluator |
| `apps/web`             | Browser-based koan interface             |
| `content`              | Koan challenge definitions               |
| `cli`                  | Command-line koan runner                 |

## Start the Development Server

The `dev` script starts both the API server and the web frontend concurrently:

```bash
bun run dev
```

This runs two processes in parallel:

- **API server** on `http://localhost:3001` — receives Lisp code, evaluates it
  via SBCL, and returns validation results.
- **Web frontend** on `http://localhost:3000` — the browser interface where you
  read koans and write code.

Open `http://localhost:3000` in your browser and you should see the koan
dashboard.

:::tip
You can also start each server independently:
```bash
bun run dev:server   # API server only
bun run dev:web      # Web frontend only
```
:::

## Project Structure

```
common-lisp-koan/
  apps/
    server/          # Bun API server + SBCL evaluator
    web/             # Browser frontend
  cli/               # Command-line interface
  content/
    challenges/      # Koan definitions (TypeScript)
    environments/    # Lisp prelude files
    koans/           # Koan content
  docs/              # This documentation site
  packages/
    shared/          # Shared types and utilities
```

## Running Tests

```bash
# Run all tests
bun test

# Run only challenge content tests
bun run test:challenges
```

The challenge tests validate that every koan's reference solution passes its
own validation rules. This is a good sanity check after adding new koans.

## Building for Production

```bash
bun run build
```

This builds all workspaces. The web frontend outputs static files and the
server compiles to a standalone binary.

## Troubleshooting

### SBCL not found

If the server fails to start with an "sbcl not found" error, ensure SBCL is
installed and available on your `PATH`:

```bash
which sbcl
sbcl --version
```

### Port conflicts

If port 3000 or 3001 is already in use, you can set custom ports via
environment variables:

```bash
PORT=4000 bun run dev:web
API_PORT=4001 bun run dev:server
```

## Next Steps

With the server running, head to
[Your First Koan](/getting-started/first-koan/) for a guided walkthrough of
solving your first challenge.
