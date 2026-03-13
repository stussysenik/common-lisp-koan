;;;; contemplate.lisp — The Common Lisp Koan Runner
;;;;
;;;; "A list is a tree is a program."
;;;;
;;;; Usage: sbcl --script contemplate.lisp
;;;;
;;;; This runner loads koan files in order, runs each assertion,
;;;; and reports which koan you should meditate on next.

(load "test-framework.lisp")

;;; Load the ordered list of koan files
(defvar *koan-files*
  (with-open-file (stream ".koans" :direction :input)
    (loop for line = (read-line stream nil nil)
          while line
          when (and (> (length line) 0)
                    (char/= (char line 0) #\#))
          collect (string-trim '(#\Space #\Tab #\Newline #\Return) line))))

(defvar *total-koans* 0)
(defvar *passed-koans* 0)
(defvar *failed-koan* nil)

(format t "~%")
(format t "  Contemplating koans...~%")
(format t "  ══════════════════════════════════════════~%~%")

(dolist (koan-file *koan-files*)
  (let ((filepath (format nil "koans/~a" koan-file)))
    (when (probe-file filepath)
      (format t "  Loading ~a~%" koan-file)
      (handler-case
          (load filepath)
        (error (e)
          (unless *failed-koan*
            (setf *failed-koan*
                  (format nil "~a: ~a" koan-file e)))
          (return))))))

(format t "~%")
(format t "  ══════════════════════════════════════════~%")
(format t "  Results: ~a/~a koans passed~%" *passed-koans* *total-koans*)

(if *failed-koan*
    (progn
      (format t "~%")
      (format t "  You have not yet reached enlightenment.~%")
      (format t "  Meditate on: ~a~%" *failed-koan*)
      (format t "~%")
      (format t "  Remember: a list is a tree is a program.~%")
      (format t "  Fill in the ____ blanks and try again.~%~%"))
    (progn
      (format t "~%")
      (format t "  ✨ You have reached enlightenment! ✨~%")
      (format t "  All koans have been mastered.~%")
      (format t "  Data is code. Code is data. All is one.~%~%")))
