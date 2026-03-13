---
title: "Category 2: Self-Labeling Data"
description: Keywords and structured data patterns — building records without defining types.
---

Category 2 introduces **keywords** and **property lists** — Lisp's lightweight
way of creating structured, self-describing data without needing to define
types or classes ahead of time.

## Concepts Covered

- **Keywords** — symbols that evaluate to themselves (`:name`, `:age`, `:id`)
- **Property lists (plists)** — flat lists of alternating keys and values
- **Association lists (alists)** — lists of key-value pairs as dotted pairs
- **Record building** — composing plists into meaningful data structures
- **Nested structures** — plists containing plists for hierarchical data

## Koans in This Category

| #   | Koan               | Difficulty   | What You Learn                       |
| --- | ------------------ | ------------ | ------------------------------------ |
| 006 | Keywords           | Beginner     | What keywords are and how they work  |
| 007 | Property Lists     | Elementary   | `getf`, `list`, alternating keys     |
| 008 | Association Lists  | Elementary   | `assoc`, dotted pairs, `acons`       |
| 009 | Building Records   | Intermediate | Composing plists into domain objects |
| 010 | Nested Structures  | Intermediate | Hierarchical data with nested plists |

## Key Lisp Forms

```lisp
;; Keywords evaluate to themselves
:name           ; => :NAME
:age            ; => :AGE

;; Property list — flat key-value structure
(list :name "Alice" :age 30 :role "Developer")

;; Access a plist value
(getf '(:name "Alice" :age 30) :name)   ; => "Alice"
(getf '(:name "Alice" :age 30) :age)    ; => 30

;; Association list — list of dotted pairs
'((:name . "Alice") (:age . 30))

;; Look up in an alist
(assoc :name '((:name . "Alice") (:age . 30)))
;; => (:NAME . "Alice")

(cdr (assoc :name '((:name . "Alice") (:age . 30))))
;; => "Alice"
```

:::note[Plists vs. Alists]
Both plists and alists store key-value data. Plists are simpler to write and
read. Alists are more flexible (they support shadowing and efficient updates).
The koans introduce both so you can choose the right tool for each situation.
:::

## Tips for This Category

1. **Think of keywords as column names.** If a plist is a row in a table,
   keywords are the column headers. This mental model will pay off in
   Category 4 (Lists as Tables).

2. **Practice `getf` and `assoc`.** These two functions are the workhorses of
   structured data access in Lisp. Know which one works with plists and which
   with alists.

3. **Build from small to large.** Koan 009 asks you to compose multiple plists
   into a record. Start by getting each individual plist right, then combine
   them.

4. **Nesting is natural.** In Koan 010, a plist value can itself be a plist.
   This mirrors how JSON objects can nest inside each other — except in Lisp,
   the notation is the same at every level.

## What Comes Next

Category 3 (Trees All the Way Down) reveals the underlying mechanism that
makes lists work: **cons cells**. Understanding cons cells gives you precise
control over list structure and prepares you for the tree-based relational
modeling in Category 4.
