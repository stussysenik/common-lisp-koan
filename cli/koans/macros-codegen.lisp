;;;; macros-codegen.lisp — Code that Writes Code
;;;;
;;;; "A macro is a function that returns code."
;;;;
;;;; Because Lisp code is data (lists), you can write functions
;;;; that BUILD code. These are called macros. They run at
;;;; compile-time and generate the code that runs at runtime.

(define-test "your first macro — defmacro"
  ;; A macro transforms code before it runs.
  ;; WHEN is a macro: (when test body...) expands to (if test (progn body...))
  (defmacro my-when (test &body body)
    `(if ,test (progn ,@body)))
  (assert-equal ____ (my-when t "yes"))
  (assert-equal ____ (my-when nil "yes")))

(define-test "macroexpand shows what a macro generates"
  ;; MACROEXPAND-1 shows the expanded code without running it.
  (defmacro square (x)
    `(* ,x ,x))
  (let ((expanded (macroexpand-1 '(square 5))))
    ;; What does (square 5) expand into?
    (assert-equal ____ expanded)
    ;; The expanded code is data — a list we can inspect
    (assert-equal ____ (car expanded))))

(define-test "a query DSL — where macro"
  ;; We can build a macro that generates filter code.
  ;; (where :genre "Sci-Fi") generates a lambda that checks the genre field.
  (defmacro where (field value)
    `(lambda (record) (equal (getf record ,field) ,value)))
  (let ((sci-fi (remove-if-not (where :genre "Sci-Fi") *books*)))
    (assert-equal ____ (length sci-fi))))

(define-test "a SELECT macro"
  ;; (select :title :year) generates a lambda that extracts those fields.
  (defmacro select-fields (&rest fields)
    `(lambda (record)
       (list ,@(mapcar (lambda (f) `(getf record ,f)) fields))))
  (let ((result (mapcar (select-fields :title :year) *books*)))
    ;; Each result is a list of (title year)
    (assert-equal ____ (length (first result)))
    (assert-equal ____ (first (first result)))))

(define-test "the full DSL — composing macros"
  ;; Combine where + select-fields for a full query.
  ;; SELECT title FROM books WHERE year > 1968
  (let ((result
          (mapcar (select-fields :title)
                  (remove-if-not
                    (lambda (b) (> (getf b :year) 1968))
                    *books*))))
    (assert-equal ____ (length result))))
