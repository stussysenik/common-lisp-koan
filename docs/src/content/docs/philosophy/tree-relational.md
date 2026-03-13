---
title: Tree-Relational Thinking
description: How Lisp's list-as-tree structure enables relational data modeling.
---

One of the most surprising things about Lisp is that its simple list notation
naturally represents **trees** — and trees, when organized correctly, become
**relational data**. This page explains the connection between Lisp's syntax,
tree structures, and database-like data modeling.

## Lists are Trees

Every Lisp list is built from **cons cells** — pairs that hold two values.
A list like `(1 2 3)` is actually a chain of cons cells:

```
(1 . (2 . (3 . NIL)))
```

When lists are nested, the structure becomes a tree:

```lisp
(defvar *tree* '(A (B (D) (E)) (C (F))))
```

```
        A
       / \
      B   C
     / \   \
    D   E   F
```

The `car` of each cons cell gives the left branch (or the node's value), and
the `cdr` gives the right branch (the rest of the siblings).

## Navigating Trees

Common Lisp provides functions for navigating these structures:

```lisp
;; Get the root
(first *tree*)               ; => A

;; Get the left subtree
(second *tree*)              ; => (B (D) (E))

;; Get a leaf deep in the tree
(first (second (second *tree*)))  ; => D

;; Shorthand using car/cdr compositions
(caadr *tree*)               ; => B
```

:::note
The `caadr` shorthand means "car of car of cdr" — read right to left. These
compositions go up to four levels deep (`caaar`, `cdaddr`, etc.). Beyond that,
use `first`, `second`, `nth`, or named accessors.
:::

## From Trees to Tables

Here is the key insight: a list of property lists (plists) looks remarkably
like a database table.

```lisp
(defvar *employees*
  '((:id 1 :name "Alice" :dept "Engineering" :salary 95000)
    (:id 2 :name "Bob"   :dept "Marketing"   :salary 72000)
    (:id 3 :name "Carol" :dept "Engineering" :salary 98000)))
```

Each plist is a **row**. Each keyword is a **column name**. The list of plists
is a **table**. This is not a metaphor — it is structurally identical to a
relational table.

## Relational Operations

With this representation, standard list operations become database queries:

### SELECT (projection)

```lisp
;; Select just name and dept
(mapcar (lambda (row)
          (list :name (getf row :name)
                :dept (getf row :dept)))
        *employees*)
```

### WHERE (filtering)

```lisp
;; Where dept = "Engineering"
(remove-if-not
  (lambda (row)
    (string= (getf row :dept) "Engineering"))
  *employees*)
```

### JOIN

```lisp
(defvar *departments*
  '((:name "Engineering" :budget 500000)
    (:name "Marketing"   :budget 200000)))

;; Join employees with departments on dept = name
(mapcar (lambda (emp)
          (let ((dept (find (getf emp :dept) *departments*
                           :key (lambda (d) (getf d :name))
                           :test #'string=)))
            (append emp (list :budget (getf dept :budget)))))
        *employees*)
```

## Why This Matters

This tree-relational connection reveals something profound about Lisp: **the
syntax of the language is also a data modeling language**. You do not need a
separate query language, ORM, or data format. S-expressions handle everything.

This is why the koan platform progresses from syntax (Category 1) through
trees (Category 3) to relational modeling (Category 4). Each step reveals
more of the same underlying structure:

| Level       | What you see                  | What it is              |
| ----------- | ----------------------------- | ----------------------- |
| Syntax      | `(+ 2 3)`                     | A tree of three nodes   |
| Structure   | `(A (B) (C))`                 | A nested tree           |
| Data        | `(:name "Alice" :age 30)`     | A key-value record      |
| Relational  | `((:id 1 ...) (:id 2 ...))`   | A table of records      |

## Code as Query

The final step in the progression (Category 5: Macros) brings it full circle.
Because code is data and data is code, you can write **macros that generate
query code** from declarative s-expressions:

```lisp
;; A query DSL — this is valid Lisp data AND a macro call
(select :name :salary
  :from *employees*
  :where (> salary 80000))
```

The macro expands this into the `mapcar`/`remove-if-not` code shown above.
The learner writes the DSL; the macro writes the implementation. This is
homoiconicity at its most practical.

## The Koan Path

Categories 3 and 4 guide you through this progression:

- **Trees All the Way Down** teaches cons cells, tree navigation, and
  tree traversal.
- **Lists as Tables** teaches filtering, mapping, joining, and composing
  operations on lists of plists.

Together, they build the mental model that makes Category 5 (macros) feel
natural rather than magical.
