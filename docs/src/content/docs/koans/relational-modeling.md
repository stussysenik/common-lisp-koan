---
title: "Category 4: Lists as Tables"
description: Relational thinking with lists of property lists — filtering, mapping, and joining data.
---

Category 4 reveals that Lisp's list-of-plists structure is functionally
equivalent to a **relational database table**. You will learn to query, filter,
join, and compose operations on structured data using nothing but standard list
functions.

## Concepts Covered

- **Tables** — lists of plists as rows in a table
- **WHERE** — filtering rows with `remove-if-not`
- **SELECT** — projecting specific columns with `mapcar`
- **JOIN** — combining two tables on a shared key
- **Composing** — chaining operations into complex queries

## Koans in This Category

| #   | Koan       | Difficulty   | What You Learn                           |
| --- | ---------- | ------------ | ---------------------------------------- |
| 016 | Tables     | Intermediate | Representing tabular data as plists      |
| 017 | Where      | Intermediate | Filtering rows by predicate              |
| 018 | Select     | Intermediate | Projecting columns from rows             |
| 019 | Join       | Advanced     | Combining two tables on a key            |
| 020 | Composing  | Advanced     | Chaining filter, map, and reduce         |

## Key Lisp Forms

```lisp
;; A table: list of plists
(defvar *people*
  '((:name "Alice" :age 30 :dept "Eng")
    (:name "Bob"   :age 25 :dept "Mkt")
    (:name "Carol" :age 35 :dept "Eng")))

;; WHERE: filter rows
(remove-if-not
  (lambda (row) (string= (getf row :dept) "Eng"))
  *people*)
;; => ((:name "Alice" ...) (:name "Carol" ...))

;; SELECT: project columns
(mapcar (lambda (row)
          (list :name (getf row :name)))
        *people*)
;; => ((:name "Alice") (:name "Bob") (:name "Carol"))

;; Aggregate: sum ages
(reduce #'+ *people*
        :key (lambda (row) (getf row :age)))
;; => 90
```

:::note[No ORM Needed]
In most languages, you need an ORM or query builder to work with structured
data. In Lisp, the standard list functions (`mapcar`, `remove-if-not`,
`reduce`, `find`) ARE the query language. The data format (plists) and the
query language (list functions) live in the same world.
:::

## The Relational Analogy

| SQL Concept | Lisp Equivalent                  |
| ----------- | -------------------------------- |
| Table       | List of plists                   |
| Row         | A single plist                   |
| Column      | A keyword key (`:name`, `:age`)  |
| SELECT      | `mapcar` with column projection  |
| WHERE       | `remove-if-not` with a predicate |
| JOIN        | `mapcar` + `find` on a key       |
| GROUP BY    | Custom `reduce` with an alist    |
| ORDER BY    | `sort` with `:key`               |

## Tips for This Category

1. **Start with small datasets.** The koans use tables with 3-5 rows. Work
   through the logic on paper first, then translate to code.

2. **Chain operations with `let`.** Complex queries compose naturally:
   ```lisp
   (let* ((engineers (remove-if-not
                       (lambda (r) (string= (getf r :dept) "Eng"))
                       *people*))
          (names (mapcar
                   (lambda (r) (getf r :name))
                   engineers)))
     names)
   ;; => ("Alice" "Carol")
   ```

3. **Remember `getf` returns `NIL` for missing keys.** This is useful for
   optional fields but can cause subtle bugs. Check for `NIL` when it matters.

4. **Think about Category 5.** As you write these queries by hand, notice the
   repetitive patterns. In the next category, you will write macros that
   generate this code automatically from a declarative syntax.

## What Comes Next

Category 5 (Code that Writes Code) takes the query patterns you have been
writing by hand and turns them into **macros** — functions that generate code
at compile time. You will build a small query DSL that compiles down to the
same `mapcar`/`remove-if-not` code you have been writing in this category.
