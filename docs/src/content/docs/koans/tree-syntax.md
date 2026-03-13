---
title: "Category 3: Trees All the Way Down"
description: Cons cells, nesting, and tree traversal — understanding the structure beneath Lisp lists.
---

Category 3 pulls back the curtain on how Lisp lists actually work. Every list
is built from **cons cells** — binary pairs that form tree structures. Once you
understand cons cells, you can navigate, build, and transform any Lisp
structure with precision.

## Concepts Covered

- **Cons cells** — the fundamental building block: `(cons 'a 'b)` creates a pair
- **car and cdr** — accessing the two halves of a cons cell
- **Tree navigation** — reaching any node in a nested structure
- **Tree traversal** — walking every node systematically
- **Code is a tree** — recognizing that Lisp code is an abstract syntax tree

## Koans in This Category

| #   | Koan            | Difficulty   | What You Learn                           |
| --- | --------------- | ------------ | ---------------------------------------- |
| 011 | Cons Cells      | Intermediate | `cons`, `car`, `cdr`, dotted pairs       |
| 012 | Tree Navigation | Intermediate | `first`, `nth`, `caar`, `cddr` patterns  |
| 013 | Tree Traversal  | Intermediate | Recursive walks over nested lists        |
| 014 | Code is a Tree  | Intermediate | Viewing Lisp source as a tree structure  |
| 015 | Tree Transform  | Intermediate | Rebuilding trees with modifications      |

## Key Lisp Forms

```lisp
;; Creating a cons cell
(cons 1 2)          ; => (1 . 2)  — a dotted pair

;; A list is a chain of cons cells ending in NIL
(cons 1 (cons 2 (cons 3 nil)))  ; => (1 2 3)

;; car = first element, cdr = the rest
(car '(1 2 3))     ; => 1
(cdr '(1 2 3))     ; => (2 3)

;; Nested navigation
(car (cdr '(A B C)))   ; => B  (same as cadr)

;; Building a tree
(list 'A (list 'B 'C) (list 'D 'E))
;; => (A (B C) (D E))
```

:::tip[Dotted Pairs vs. Proper Lists]
A **proper list** ends with `NIL`: `(1 . (2 . (3 . NIL)))` prints as `(1 2 3)`.
A **dotted pair** does not end with `NIL`: `(1 . 2)` prints with the dot.
Every proper list is built from cons cells, but not every cons cell structure
is a proper list.
:::

## Visualizing Trees

Koan 014 reveals that Lisp code is literally a tree. The expression:

```lisp
(defun square (x) (* x x))
```

Has this tree structure:

```
         defun
        /  |  \
    square (x) (* x x)
                |  \ \
                *   x  x
```

This is not a metaphor. When Lisp reads your code, it builds exactly this
tree structure in memory using cons cells. The compiler walks the tree to
generate machine code. Macros receive this tree and return a modified tree.

## Tips for This Category

1. **Draw the cons cells.** When you are unsure what a nested expression looks
   like, draw boxes with two slots (car and cdr). Connect them with arrows.
   This makes navigation problems trivial.

2. **Read `caddr` right to left.** The function `caddr` means: start with the
   value, take the `cdr`, take the `cdr` again, then take the `car`. Each
   letter after the initial `c` and before the final `r` is an operation.

3. **Think recursively.** Tree traversal in Koan 013 requires recursion. The
   pattern is: process the current node, then recurse on each child. If you
   have written tree traversals in other languages, the same logic applies.

4. **Connect to Category 1.** Remember that `'(+ 2 3)` is a list of three
   elements? Now you know it is also a tree with three cons cells. The
   homoiconicity principle becomes concrete.

## What Comes Next

Category 4 (Lists as Tables) takes the tree structures you have learned and
organizes them into **relational data** — lists of property lists that behave
like database tables. Filtering, mapping, and joining become natural list
operations.
