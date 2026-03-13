---
title: "Category 6: The Immutable Way"
description: Functional updates and persistent data — building new structures instead of mutating old ones.
---

The final category teaches the discipline of **immutability** in Common Lisp.
Instead of modifying data in place, you build new structures from old ones.
This produces code that is predictable, safe to share, and easy to test.

## Concepts Covered

- **Recognizing mutation** — identifying destructive operations
- **Functional updates** — creating new records instead of modifying existing ones
- **Immutable CRUD** — create, read, update, and delete without side effects
- **Reduce** — the universal fold operation for building results
- **Synthesis** — combining all functional patterns into a cohesive program

## Koans in This Category

| #   | Koan              | Difficulty | What You Learn                          |
| --- | ----------------- | ---------- | --------------------------------------- |
| 026 | No Mutation       | Advanced   | Spotting and avoiding destructive ops   |
| 027 | Functional Update | Advanced   | Non-destructive plist updates           |
| 028 | Immutable CRUD    | Advanced   | Full data lifecycle without mutation    |
| 029 | Reduce            | Advanced   | Building complex results with `reduce`  |
| 030 | Synthesis         | Advanced   | Combining everything into a final koan  |

## Key Lisp Forms

```lisp
;; DESTRUCTIVE — avoid in functional code
(nreverse list)      ; Reverses in place — original is destroyed
(nconc list1 list2)  ; Appends by mutating — list1 is changed
(setf (getf ...) ..) ; Mutates a plist in place

;; NON-DESTRUCTIVE — the functional way
(reverse list)       ; Returns a new reversed list
(append list1 list2) ; Returns a new combined list
(list* :key val plist) ; Returns a new plist with the key prepended
```

### Functional Update Pattern

```lisp
(defun update-field (plist key new-value)
  "Return a new plist with KEY set to NEW-VALUE.
   The original plist is not modified."
  (let ((result (copy-list plist)))
    (setf (getf result key) new-value)
    result))

(defvar *v1* '(:x 1 :y 2))
(defvar *v2* (update-field *v1* :x 10))

*v1*  ; => (:x 1 :y 2)   — unchanged
*v2*  ; => (:x 10 :y 2)  — new version
```

### Reduce for Everything

```lisp
;; Sum
(reduce #'+ '(1 2 3 4 5))  ; => 15

;; Filter + transform in one pass
(reduce (lambda (acc row)
          (if (> (getf row :age) 25)
              (cons (getf row :name) acc)
              acc))
        *people*
        :initial-value '())
;; => ("Carol" "Alice")

;; Group by
(reduce (lambda (groups row)
          (let* ((key (getf row :dept))
                 (existing (assoc key groups :test #'string=)))
            (if existing
                (progn (push row (cdr existing)) groups)
                (acons key (list row) groups))))
        *people*
        :initial-value '())
```

:::tip[The Reduce Mindset]
Any time you find yourself writing a loop that accumulates a result into a
variable, ask yourself: "Can I express this as a `reduce`?" Almost always, the
answer is yes. `reduce` makes the data flow explicit — the accumulator is the
result being built, and the function is the step that builds it.
:::

## Tips for This Category

1. **Test immutability by checking the original.** After every operation,
   verify that the input data is unchanged. This is how the platform validates
   your answers in these koans.

2. **Use `copy-list` when you must use a destructive operation.** Sometimes
   `sort` is the best tool, but it is destructive. Copy first, then sort:
   ```lisp
   (sort (copy-list data) #'< :key (lambda (r) (getf r :age)))
   ```

3. **Think in transformations.** Instead of "change the age to 31", think
   "create a new person whose age is 31 and whose other fields come from the
   original".

4. **Koan 030 is the final boss.** It combines querying (Category 4), code
   generation patterns (Category 5), and immutability into a single challenge.
   Take your time with it.

## Completing the Journey

When you finish Koan 030, you have completed all 30 koans across six
categories. You have learned:

- How Lisp represents both code and data with s-expressions
- How to build structured data with keywords and property lists
- How lists form trees and trees model relational data
- How macros transform code at compile time
- How immutability produces reliable, composable programs

These are not just Lisp skills. They are fundamental programming concepts that
will improve your thinking in any language.
