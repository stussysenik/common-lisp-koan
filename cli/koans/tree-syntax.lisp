;;;; tree-syntax.lisp — Trees All the Way Down
;;;;
;;;; "A list is a chain of cons cells. A tree is a list of lists."
;;;;
;;;; Lisp lists are built from cons cells — pairs of pointers.
;;;; Nested lists form trees. Code itself is a tree.

(define-test "cons builds pairs"
  ;; CONS creates a pair (a . b).
  ;; When b is NIL, it's a one-element list.
  (assert-equal ____ (cons 1 nil))
  (assert-equal ____ (cons 1 (cons 2 nil))))

(define-test "car and cdr decompose cons cells"
  ;; CAR = first, CDR = rest
  (let ((pair (cons 'a 'b)))
    (assert-equal ____ (car pair))
    (assert-equal ____ (cdr pair))))

(define-test "nested lists form trees"
  ;; ((1 2) (3 4)) is a tree with two branches
  (let ((tree '((1 2) (3 4))))
    (assert-equal ____ (car (car tree)))     ; first of first branch
    (assert-equal ____ (car (cadr tree)))))  ; first of second branch

(define-test "code IS a tree"
  ;; Quoted code is a tree. Apply tree operations to it!
  (let ((code '(+ (* 2 3) (- 10 4))))
    ;; What is the operator?
    (assert-equal ____ (car code))
    ;; What is the first argument (a subtree)?
    (assert-equal ____ (cadr code))
    ;; What operator is in the first argument?
    (assert-equal ____ (car (cadr code)))))

(define-test "subst transforms trees"
  ;; SUBST replaces every occurrence of OLD with NEW in a tree.
  ;; Like find-and-replace, but for tree structures.
  (let ((tree '(a (b a) (c (a d)))))
    (assert-equal ____ (subst 'x 'a tree))))
