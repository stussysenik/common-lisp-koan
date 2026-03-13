;;;; relational-modeling.lisp — Lists as Tables
;;;;
;;;; "A list of plists is a table. MAPCAR is SELECT. REMOVE-IF-NOT is WHERE."
;;;;
;;;; Common Lisp's list operations map directly to relational database
;;;; concepts. This is not metaphor — it is structural identity.

;;; Shared data: a bookstore
(defvar *books*
  '((:id 1 :title "A Wizard of Earthsea"     :author-id 1 :genre "Fantasy"  :year 1968 :rating 4.5)
    (:id 2 :title "The Left Hand of Darkness" :author-id 1 :genre "Sci-Fi"  :year 1969 :rating 4.6)
    (:id 3 :title "Dune"                      :author-id 2 :genre "Sci-Fi"  :year 1965 :rating 4.8)
    (:id 4 :title "Dune Messiah"              :author-id 2 :genre "Sci-Fi"  :year 1969 :rating 4.2)
    (:id 5 :title "Hitchhiker's Guide"        :author-id 3 :genre "Sci-Fi"  :year 1979 :rating 4.7)))

(defvar *authors*
  '((:id 1 :name "Ursula K. Le Guin")
    (:id 2 :name "Frank Herbert")
    (:id 3 :name "Douglas Adams")))

(define-test "tables are lists of records"
  ;; How many books are in our table?
  (assert-equal ____ (length *books*))
  ;; Get the title of the first book
  (assert-equal ____ (getf (first *books*) :title)))

(define-test "WHERE clause — remove-if-not as filter"
  ;; REMOVE-IF-NOT keeps elements that PASS the test.
  ;; It is the WHERE clause of Lisp.
  (let ((sci-fi (remove-if-not
                  (lambda (book) (string= (getf book :genre) "Sci-Fi"))
                  *books*)))
    (assert-equal ____ (length sci-fi))))

(define-test "SELECT projection — mapcar extracts columns"
  ;; MAPCAR applies a function to every element — like SELECT columns.
  (let ((titles (mapcar (lambda (book) (getf book :title)) *books*)))
    (assert-equal ____ (length titles))
    (assert-equal ____ (first titles))))

(define-test "JOIN — cross-table lookup"
  ;; Find the author name for a book by looking up author-id.
  (let* ((book (first *books*))
         (author-id (getf book :author-id))
         (author (find author-id *authors*
                       :key (lambda (a) (getf a :id)))))
    (assert-equal ____ (getf author :name))))

(define-test "composing queries — pipeline"
  ;; Find titles of all sci-fi books rated above 4.5
  ;; This is: SELECT title FROM books WHERE genre='Sci-Fi' AND rating > 4.5
  (let ((result
          (mapcar (lambda (b) (getf b :title))
                  (remove-if-not
                    (lambda (b)
                      (and (string= (getf b :genre) "Sci-Fi")
                           (> (getf b :rating) 4.5)))
                    *books*))))
    (assert-equal ____ (length result))))
