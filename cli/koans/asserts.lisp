;;;; asserts.lisp — Learning the assertion system
;;;;
;;;; Before you can contemplate Lisp, you must understand
;;;; how to express truth. These koans teach the test framework.

(define-test "assert-true expects truthy values"
  ;; In Lisp, everything except NIL is truthy.
  ;; T is the canonical truth value.
  (assert-true ____))

(define-test "assert-equal compares values"
  ;; EQUAL checks structural equality.
  ;; What does (+ 1 1) evaluate to?
  (assert-equal 2 (+ 1 ____)))

(define-test "assert-nil expects nothing"
  ;; NIL is Lisp's false AND its empty list.
  ;; It is the only falsy value.
  (assert-nil ____))

(define-test "what will this evaluate to?"
  ;; Every Lisp expression returns a value.
  ;; What does this arithmetic return?
  (assert-equal ____ (* 3 4)))
