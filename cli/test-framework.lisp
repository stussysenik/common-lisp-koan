;;;; test-framework.lisp — Koan assertion macros
;;;;
;;;; Provides `assert-equal`, `assert-true`, `assert-nil`, and `define-test`
;;;; macros for writing koans. Each koan is a test that passes or fails.

(defvar *current-koan-group* nil)

(defmacro define-test (name &body body)
  "Define a single koan test. NAME is a descriptive string."
  `(progn
     (incf *total-koans*)
     (handler-case
         (progn
           ,@body
           (incf *passed-koans*)
           (format t "    ✓ ~a~%" ,name))
       (error (e)
         (format t "    ✗ ~a~%" ,name)
         (format t "      → ~a~%" e)
         (unless *failed-koan*
           (setf *failed-koan*
                 (format nil "~a — ~a" ,name e)))))))

(defun assert-equal (expected actual)
  "Assert that EXPECTED and ACTUAL are EQUAL."
  (unless (equal expected actual)
    (error "Expected ~S but got ~S" expected actual)))

(defun assert-true (value)
  "Assert that VALUE is truthy (non-NIL)."
  (unless value
    (error "Expected truthy value but got NIL")))

(defun assert-nil (value)
  "Assert that VALUE is NIL."
  (when value
    (error "Expected NIL but got ~S" value)))

(defmacro assert-error (&body body)
  "Assert that BODY signals an error."
  `(handler-case
       (progn ,@body
              (error "Expected an error but none was signaled"))
     (error () t)))

;;; ____ is the blank that learners fill in
(defvar ____ :fill-me-in)
