---
title: "Category 1: The Parenthesized World"
description: S-expressions are both data AND code — the fundamental insight of Lisp.
---

The first category introduces the most important idea in Lisp: **s-expressions
serve double duty as both data and code**. The same notation `(+ 2 3)` is
simultaneously a list of three elements and an instruction to add two numbers.

## Concepts Covered

- **Prefix notation** — the operator always comes first: `(+ 2 3)` not `2 + 3`
- **Quoting** — the `'` prefix prevents evaluation, turning code into data
- **Code as data** — inspecting and manipulating code using list operations
- **Data as code** — evaluating data structures as executable code with `eval`
- **Homoiconicity** — the formal name for the code/data duality

## Koans in This Category

| #   | Koan              | Difficulty | What You Learn                        |
| --- | ----------------- | ---------- | ------------------------------------- |
| 001 | Hello, Lisp!      | Beginner   | Prefix notation and basic evaluation  |
| 002 | Quoting           | Beginner   | The quote operator and literal lists   |
| 003 | Code as Data      | Beginner   | Decomposing code with `first`, `rest` |
| 004 | Data Becomes Code | Elementary | Using `eval` to execute data          |
| 005 | Homoiconicity     | Elementary | Building and evaluating code at runtime |

## Key Lisp Forms

```lisp
;; Evaluation — the default behavior
(+ 2 3)          ; => 5

;; Quoting — prevents evaluation
'(+ 2 3)         ; => (+ 2 3)  — a list, not a sum

;; Inspecting quoted code
(first '(+ 2 3))   ; => +
(rest '(+ 2 3))    ; => (2 3)

;; Evaluating data as code
(eval '(+ 2 3))    ; => 5
```

:::tip[The Aha Moment]
The moment you realize that `'(+ 2 3)` is *both* a valid data structure
(a list with three elements) *and* a valid program (add 2 to 3), you have
grasped the core insight of Lisp. Everything else follows from this.
:::

## Tips for This Category

1. **Read the teaching text carefully.** These first koans establish vocabulary
   used throughout the rest of the platform.

2. **Experiment with quoting.** Try quoting different expressions in your head
   before checking the answer. What does `'(* 4 5)` evaluate to? What about
   `(first '(* 4 5))`?

3. **Do not skip ahead.** Each koan in this category builds directly on the
   previous one. Koan 005 (Homoiconicity) will not make sense unless you have
   internalized Koans 002-004.

## What Comes Next

Once you understand that code and data are the same thing, Category 2
(Self-Labeling Data) shows you how to build **structured data** using keywords
and property lists — the building blocks of Lisp's data modeling.
