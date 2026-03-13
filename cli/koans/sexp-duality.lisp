;;;; sexp-duality.lisp — The Parenthesized World
;;;;
;;;; "Code is data. Data is code. The parenthesis is the gate."
;;;;
;;;; S-expressions are Lisp's one notation for BOTH programs AND data.
;;;; This is called homoiconicity: the code you write is made of
;;;; the same lists you manipulate.

(define-test "hello lisp — prefix notation"
  ;; In Lisp, the operator comes FIRST: (operator arg1 arg2)
  ;; This is called "prefix notation."
  ;; What does (+ 2 3) evaluate to?
  (assert-equal ____ (+ 2 3)))

(define-test "quoting stops evaluation"
  ;; Normally, (+ 1 2) evaluates to 3.
  ;; But with a quote: '(+ 1 2) is a LIST, not a computation.
  ;; The quote says "don't evaluate this — treat it as data."
  (assert-equal 'list (type-of '(+ 1 2)))
  ;; How many elements does the quoted list have?
  (assert-equal ____ (length '(+ 1 2))))

(define-test "inspecting code as data — car"
  ;; CAR returns the first element of a list.
  ;; When we quote code, we can inspect it as a list.
  ;; What is the first element (the operator) of '(* 6 7)?
  (assert-equal ____ (car '(* 6 7))))

(define-test "inspecting code as data — cdr"
  ;; CDR returns everything AFTER the first element.
  ;; For '(* 6 7), the cdr is the arguments list.
  (assert-equal ____ (cdr '(* 6 7))))

(define-test "data becomes code with eval"
  ;; EVAL takes a list (data) and runs it as code.
  ;; We can BUILD code as data, then EXECUTE it.
  (let ((code (list '+ 10 20)))
    ;; code is the list (+ 10 20) — data that looks like code
    (assert-equal ____ (eval code))))

(define-test "the homoiconicity proof"
  ;; The ultimate insight: quoted code and hand-built data
  ;; are structurally IDENTICAL.
  (let ((quoted-code '(+ 1 2))
        (built-data  (list '+ 1 2)))
    ;; Are they equal? This proves code IS data.
    (assert-equal ____ (equal quoted-code built-data))))
