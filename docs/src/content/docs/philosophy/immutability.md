---
title: Immutability
description: Functional programming principles in Common Lisp — building new structures instead of mutating old ones.
---

Common Lisp is a multi-paradigm language. It supports imperative, object-oriented,
and functional programming. The koans in this platform emphasize the **functional
style** — a discipline of building new data structures instead of modifying
existing ones.

## Why Immutability?

Mutation — changing a variable or data structure in place — is the source of
most bugs in complex programs. When data can change at any time, it becomes
difficult to reason about what a function will do, especially when multiple
parts of a program share the same data.

Immutability eliminates this entire class of bugs. When data never changes:

- **Functions are predictable.** Given the same input, they always produce the
  same output.
- **Sharing is safe.** Multiple functions can reference the same data without
  risk of interference.
- **Debugging is simpler.** You can trace the history of any value by following
  the chain of transformations that produced it.

## Destructive vs. Non-Destructive Operations

Common Lisp provides both destructive and non-destructive versions of many
operations. The koans teach you to prefer the non-destructive variants:

```lisp
;; DESTRUCTIVE — modifies the original list in place
(setq xs '(3 1 2))
(sort xs #'<)        ; xs is now modified — unpredictable!

;; NON-DESTRUCTIVE — returns a new sorted list
(setq xs '(3 1 2))
(sort (copy-list xs) #'<)  ; xs is unchanged
```

:::tip
A common Lisp convention: destructive functions often start with `n` (for
"non-consing") or end with `f` (for "force"). Examples: `nreverse`, `nconc`,
`setf`. When you see these, know that mutation is happening.
:::

## Functional Update Pattern

Instead of mutating a record, create a new one with the changed field:

```lisp
;; A person represented as a property list
(defvar *alice* '(:name "Alice" :age 30 :role "Developer"))

;; WRONG — mutating the original
;; (setf (getf *alice* :age) 31)

;; RIGHT — creating a new plist with the updated value
(defun update-plist (plist key value)
  "Return a new plist with KEY set to VALUE."
  (let ((new-plist (copy-list plist)))
    (setf (getf new-plist key) value)
    new-plist))

(defvar *older-alice* (update-plist *alice* :age 31))

;; *alice* is still 30
;; *older-alice* is 31
```

This pattern keeps the original data intact. You can always go back to the
previous version because it was never modified.

## Reduce: The Heart of Functional Programming

The `reduce` function is the most powerful tool in the functional toolkit. It
takes a sequence and combines its elements one at a time using a function:

```lisp
;; Sum a list
(reduce #'+ '(1 2 3 4 5))  ; => 15

;; Build a new structure from an old one
(reduce (lambda (acc item)
          (cons (* item 2) acc))
        '(1 2 3)
        :initial-value '())
;; => (6 4 2)
```

With `reduce`, you can implement `map`, `filter`, `group-by`, and virtually
any other sequence transformation — all without mutation.

## Immutability in the Koans

Category 6 (The Immutable Way) puts these principles into practice:

| Koan                | What it teaches                              |
| ------------------- | -------------------------------------------- |
| No Mutation         | Recognizing and avoiding destructive ops     |
| Functional Update   | Creating new structures instead of mutating  |
| Immutable CRUD      | A full create/read/update/delete cycle       |
| Reduce              | Building complex results from simple folds   |
| Synthesis           | Combining all functional patterns together   |

By the end of this category, you will be comfortable writing Lisp code that
never mutates its inputs — a discipline that produces correct, composable,
and testable programs.

## The Tradeoff

Immutability has a cost: creating new data structures uses more memory than
modifying existing ones. In practice, this cost is negligible for most
programs, and modern garbage collectors handle it efficiently.

The benefits — predictability, safety, and debuggability — far outweigh the
memory cost in almost every situation. When performance is critical, Common
Lisp gives you the escape hatch of mutation. But the koans teach you to reach
for that escape hatch only when you have measured a real need.

## Lisp and Functional Programming History

Common Lisp is one of the oldest functional programming languages. The `mapcar`
function (Lisp's version of `map`) predates similar features in most other
languages by decades. When you write functional Lisp, you are practicing a
tradition that stretches back to the 1950s and the work of John McCarthy.

The ideas in this section — immutability, pure functions, reduce — are now
mainstream in languages like Haskell, Clojure, Rust, and even JavaScript.
Learning them in Lisp gives you the historical context and the purest
expression of these concepts.
