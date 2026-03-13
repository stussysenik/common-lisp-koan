---
title: "Category 5: Code that Writes Code"
description: Macros and code generation — Lisp's compile-time superpower.
---

Category 5 is the culmination of everything learned so far. Because code is
data (Category 1), and data can be structured as trees (Category 3), and trees
can represent queries (Category 4), you can write **macros** — functions that
receive code as data, transform it, and return new code to be compiled.

## Concepts Covered

- **defmacro** — defining compile-time code transformations
- **Backquote and unquote** — template syntax for building s-expressions
- **macroexpand** — inspecting what a macro produces
- **Query DSL** — a domain-specific language for data queries
- **Full DSL** — composing macros into a complete mini-language

## Koans in This Category

| #   | Koan          | Difficulty | What You Learn                          |
| --- | ------------- | ---------- | --------------------------------------- |
| 021 | First Macro   | Advanced   | Writing a basic `defmacro`              |
| 022 | Macroexpand   | Advanced   | Using `macroexpand-1` to debug macros   |
| 023 | Query DSL     | Advanced   | A `where` macro for filtering data      |
| 024 | Select Macro  | Advanced   | A `select` macro for column projection  |
| 025 | Full DSL      | Advanced   | Composing macros into a query language  |

## Key Lisp Forms

```lisp
;; A simple macro
(defmacro square (x)
  `(* ,x ,x))

;; Using it — the compiler expands (square 5) into (* 5 5)
(square 5)          ; => 25

;; Inspecting the expansion
(macroexpand-1 '(square 5))
;; => (* 5 5)
```

### Backquote Syntax

The backquote (`` ` ``) creates a template. Comma (`,`) inserts a value.
Comma-at (`,@`) splices a list:

```lisp
;; Template with insertion
(let ((op '+) (args '(2 3)))
  `(,op ,@args))
;; => (+ 2 3)

;; In a macro
(defmacro with-logging (expr)
  `(progn
     (format t "Evaluating: ~A~%" ',expr)
     ,expr))

(with-logging (+ 2 3))
;; prints: Evaluating: (+ 2 3)
;; => 5
```

:::caution[Macro Hygiene]
Macros operate on code, not values. A careless macro can capture variables
from the surrounding scope (the "variable capture" problem). The koans teach
you to use `gensym` to generate unique variable names and avoid this trap.
:::

## The Query DSL

By Koan 025, you will have built a macro system that lets you write:

```lisp
(select :name :salary
  :from *employees*
  :where (> salary 80000))
```

This expands at compile time into:

```lisp
(mapcar (lambda (row)
          (list :name (getf row :name)
                :salary (getf row :salary)))
        (remove-if-not
          (lambda (row)
            (> (getf row :salary) 80000))
          *employees*))
```

The DSL is more readable. The expansion is the efficient code you wrote by
hand in Category 4. The macro bridges the gap between **intent** and
**implementation**.

## Tips for This Category

1. **Use `macroexpand-1` constantly.** When your macro does not work, expand it
   and read the generated code. The bug is almost always in the expansion, not
   in the macro definition.

2. **Build incrementally.** Koan 021 writes a trivial macro. Koan 022 teaches
   you to inspect it. Only then do Koans 023-025 build the DSL. Follow this
   progression — do not jump ahead.

3. **Remember the comma rules.** Inside a backquote:
   - No comma: the form is included literally
   - `,x`: the value of `x` is inserted
   - `,@xs`: the list `xs` is spliced (its elements are inserted without the
     outer parentheses)

4. **Think about when code runs.** Macro code runs at **compile time**. The
   generated code runs at **runtime**. Keeping this distinction clear prevents
   most macro bugs.

## What Comes Next

Category 6 (The Immutable Way) shifts focus from code generation to **data
discipline**. You will learn to write Lisp code that never mutates its
inputs — building new structures instead of modifying old ones. This
functional style produces code that is correct, composable, and testable.
