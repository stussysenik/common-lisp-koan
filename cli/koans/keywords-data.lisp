;;;; keywords-data.lisp — Self-Labeling Data
;;;;
;;;; "A keyword knows its own name."
;;;;
;;;; Keywords are symbols that evaluate to themselves.
;;;; Combined with lists, they create self-describing data structures
;;;; that act like records/objects in other languages.

(define-test "keywords evaluate to themselves"
  ;; Keywords start with a colon. They are self-evaluating.
  ;; :hello evaluates to :hello — no quote needed.
  (assert-equal ____ :hello))

(define-test "property lists — getf retrieves by keyword"
  ;; A property list (plist) alternates keys and values:
  ;; (:key1 value1 :key2 value2 ...)
  ;; GETF retrieves a value by its keyword key.
  (let ((person '(:name "Alice" :age 30 :city "Portland")))
    (assert-equal ____ (getf person :name))
    (assert-equal ____ (getf person :age))))

(define-test "association lists — assoc finds pairs"
  ;; An alist is a list of (key . value) dotted pairs.
  ;; ASSOC finds the pair with a matching key.
  (let ((colors '((:red . "#FF0000") (:green . "#00FF00") (:blue . "#0000FF"))))
    (assert-equal ____ (cdr (assoc :blue colors)))))

(define-test "building records with list"
  ;; You can construct plists dynamically with LIST.
  (let ((book (list :title "Dune" :author "Frank Herbert" :year 1965)))
    (assert-equal ____ (getf book :title))
    (assert-equal ____ (getf book :year))))

(define-test "nested structures — chained getf"
  ;; Plists can nest. Navigate with chained GETF calls.
  (let ((library '(:name "City Library"
                   :address (:street "123 Main St"
                             :city "Portland"
                             :state "OR"))))
    ;; First getf gets the address plist, second gets the city
    (assert-equal ____ (getf (getf library :address) :city))))
