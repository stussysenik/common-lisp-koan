---
title: Prerequisites
description: What you need before starting Common Lisp Koans.
---

Before you can run the Common Lisp Koans platform, you need three things
installed on your system: a Lisp compiler, the Bun runtime, and a modern web
browser.

## SBCL (Steel Bank Common Lisp)

The platform evaluates your Lisp code using **SBCL**, the most widely used
open-source Common Lisp implementation. It is fast, well-maintained, and
available on all major operating systems.

### macOS

```bash
brew install sbcl
```

### Ubuntu / Debian

```bash
sudo apt-get install sbcl
```

### Windows

Download the installer from [sbcl.org](http://www.sbcl.org/platform-table.html)
or use WSL and follow the Ubuntu instructions.

### Verify the installation

```bash
sbcl --version
# Steel Bank Common Lisp 2.4.x
```

:::tip
You do not need to know Common Lisp before starting. The koans teach you the
language from scratch. SBCL just needs to be available as a command-line tool
so the platform can evaluate your code behind the scenes.
:::

## Bun

The platform is a monorepo powered by [Bun](https://bun.sh) — a fast
JavaScript runtime and package manager. Bun handles dependency installation,
the development server, and the build pipeline.

### Install Bun

```bash
curl -fsSL https://bun.sh/install | bash
```

### Verify the installation

```bash
bun --version
# 1.x.x
```

:::note
Bun version 1.0 or later is required. If you have an older version, run
`bun upgrade` to update.
:::

## Web Browser

The koan interface runs in a web browser. Any modern browser works:

- **Chrome** 90+
- **Firefox** 90+
- **Safari** 15+
- **Edge** 90+

The interface uses standard Web APIs and does not require any browser
extensions.

## Optional: Editor Setup

While you can solve koans entirely in the browser, having a local editor with
Lisp support is helpful for the later categories:

| Editor       | Plugin                     |
| ------------ | -------------------------- |
| VS Code      | Alive (Common Lisp)        |
| Emacs        | SLIME or SLY               |
| Vim / Neovim | vlime or slimv              |

These editors provide parenthesis balancing, indentation, and REPL integration
that make writing Lisp more comfortable.

## Next Steps

Once SBCL and Bun are installed, proceed to the
[Installation](/getting-started/installation/) guide to clone the repo and start
the development server.
