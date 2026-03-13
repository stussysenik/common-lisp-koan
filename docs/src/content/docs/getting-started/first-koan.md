---
title: Your First Koan
description: A guided walkthrough of solving Hello, Lisp! — the first koan in the platform.
---

Let us walk through solving the very first koan, **Hello, Lisp!**, step by
step. This will familiarize you with the interface and the rhythm of koan
practice.

## The Interface

When you open the platform and select the first koan, you will see three
sections:

1. **Teaching text** — an explanation of the Lisp concept being taught.
2. **Task description** — what you need to do.
3. **Code editor** — the starter code with blanks to fill in.

## Reading the Teaching Text

The first koan introduces **prefix notation**:

> In Lisp, every expression uses prefix notation: the operator comes first,
> then its arguments, all wrapped in parentheses.
>
> `(+ 2 3)` means "add 2 and 3" — the `+` is the operator, `2` and `3` are
> arguments.

This is the core pattern of Lisp. Every function call, every operation, every
special form uses the same syntax: `(operator arguments...)`.

## The Starter Code

The editor shows:

```lisp
;;; What does (+ 2 3) evaluate to?
;;; Replace ____ with the answer.

(+ 2 3)  ; => ____
```

The `____` is a **blank** — the place where you provide your answer. Lines
beginning with `;;;` are comments that give you context.

## Solving the Koan

The task asks: **Replace `____` with the result of `(+ 2 3)`.**

In prefix notation, `(+ 2 3)` means "add 2 and 3". The answer is `5`.

But wait — this koan uses the `eval-match` validation strategy. That means the
platform will evaluate your code in SBCL and compare the result against the
expected value. The expression `(+ 2 3)` already evaluates to `5`. The blank
in the comment is just for your understanding.

:::note
In this first koan, the code is already correct. The platform evaluates
`(+ 2 3)` and checks that the result equals `5`. You are learning to read
Lisp, not write it yet.
:::

## What Happens When You Submit

1. Your code is sent to the API server.
2. The server wraps it with any environment prelude and bindings (none for this
   koan).
3. SBCL evaluates the expression `(+ 2 3)`.
4. The result `5` is compared against the expected value `"5"`.
5. The validation passes, and you see the success message:

> "You evaluated your first Lisp expression! Every form in Lisp uses this
> prefix notation."

## Using Hints

If you get stuck on a koan, you can reveal hints one at a time. Hints progress
from gentle nudges to more explicit guidance:

- **Hint 1**: "In prefix notation, `(+ 2 3)` means 'add 2 and 3'."
- **Hint 2**: "2 + 3 = 5, so `(+ 2 3)` evaluates to `5`."

Try to solve each koan without hints first. The struggle is part of the
learning process — just like traditional Zen koans, the answer often comes
through contemplation.

## The Koan Rhythm

Every koan follows this cycle:

```
Read the teaching text
        |
        v
Examine the starter code
        |
        v
Fill in the blanks
        |
        v
Submit and observe
        |
        v
Reflect on the success message
```

The teaching text gives you the concept. The code gives you a puzzle. The
success message reinforces what you learned. This cycle repeats 30 times
across six categories, each building on the last.

## What Comes Next

The next few koans in Category 1 (The Parenthesized World) introduce:

- **Quoting** — preventing evaluation with `'(1 2 3)`
- **Code as Data** — manipulating code as a list structure
- **Data Becomes Code** — evaluating data as code with `eval`
- **Homoiconicity** — the unity of code and data

Each concept builds on the previous one. By the end of Category 1, you will
understand the fundamental insight that makes Lisp different from every other
programming language.

Move on to the [Koans](/koans/sexp-duality/) section to see the full
listing, or continue reading the [Philosophy](/philosophy/data-is-code/)
pages for deeper background.
