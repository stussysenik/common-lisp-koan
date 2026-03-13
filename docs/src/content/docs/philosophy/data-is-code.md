---
title: Data is Code
description: Understanding homoiconicity — the property that makes Lisp uniquely powerful.
---

The most important idea in Lisp is that **code and data share the same
representation**. This property is called **homoiconicity**, and it is the
foundation that everything else in this platform builds upon.

## The Same Notation

In most programming languages, code and data look completely different.
In Python, the expression `2 + 3` is code, but `[2, "+", 3]` is data. They
have different syntax and different rules.

In Lisp, both are written the same way:

```lisp
;; This is data — a list of three elements:
'(+ 2 3)

;; This is code — an instruction to add 2 and 3:
(+ 2 3)
```

The **only** difference is the quote mark `'`. Without the quote, Lisp
evaluates the list as code. With the quote, Lisp treats it as data. The
structure is identical.

## S-Expressions

The notation Lisp uses is called an **s-expression** (symbolic expression).
An s-expression is either:

- An **atom**: a number (`42`), a string (`"hello"`), a symbol (`foo`), or a
  keyword (`:name`).
- A **list**: zero or more s-expressions wrapped in parentheses, like
  `(+ 2 3)` or `(defun square (x) (* x x))`.

Every piece of Lisp code is an s-expression. Every piece of Lisp data is an
s-expression. They are the same thing.

## Why This Matters

Homoiconicity gives Lisp three superpowers that other languages cannot easily
replicate:

### 1. Code Manipulation

Because code is just a list, you can build, inspect, and transform code using
the same list operations you use for data:

```lisp
;; Start with data
(setq my-expr '(+ 2 3))

;; Inspect it
(first my-expr)   ; => +
(second my-expr)  ; => 2
(third my-expr)   ; => 3

;; Transform it — change + to *
(cons '* (rest my-expr))  ; => (* 2 3)

;; Evaluate the transformed code
(eval (cons '* (rest my-expr)))  ; => 6
```

:::caution
While `eval` is powerful, production Lisp code rarely calls it directly.
Macros (covered in Category 5) provide a safer, compile-time alternative.
The koans use `eval` for teaching purposes.
:::

### 2. Macros

Because the compiler sees code as data before compiling it, Lisp can define
**macros** — functions that run at compile time and transform code before it
is evaluated:

```lisp
(defmacro when-positive (x &body body)
  `(when (> ,x 0) ,@body))

;; The macro transforms this:
(when-positive n (print n))

;; Into this, at compile time:
(when (> n 0) (print n))
```

Macros let you extend the language itself. You are not limited to the
syntax the language designers gave you.

### 3. Domain-Specific Languages

Combining macros with homoiconicity, you can create entirely new languages
embedded within Lisp. The koan platform's later categories guide you toward
building a small query DSL that compiles to Lisp code — all using standard
s-expression syntax.

## The Koan Connection

This philosophy underpins the entire learning progression:

| Category                 | How it uses homoiconicity            |
| ------------------------ | ------------------------------------ |
| 1. The Parenthesized World | Introduces the dual nature of `( )` |
| 2. Self-Labeling Data    | Structured data with keywords        |
| 3. Trees All the Way Down | Code and data as tree structures    |
| 4. Lists as Tables       | Data modeling with lists of plists   |
| 5. Code that Writes Code | Macros that transform s-expressions  |
| 6. The Immutable Way     | Functional transforms on data trees  |

Every category explores a different facet of the same core idea: in Lisp,
the boundary between data and code does not exist.

## Further Reading

- Paul Graham, [*On Lisp*](http://www.paulgraham.com/onlisp.html) — the
  definitive text on Lisp macros and metaprogramming.
- Peter Seibel, [*Practical Common Lisp*](http://www.gigamonkeys.com/book/) —
  a hands-on introduction to the language.
- The [HyperSpec](http://www.lispworks.com/documentation/HyperSpec/Front/) —
  the complete Common Lisp language reference.
