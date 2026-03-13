;;;; immutability.lisp — The Immutable Way
;;;;
;;;; "To change nothing is to change everything."
;;;;
;;;; Functional programming avoids mutation. Instead of modifying
;;;; data in-place, we create new data. The old data is unchanged.
;;;; This makes code predictable, testable, and safe.

(define-test "cons creates new — old is unchanged"
  ;; CONS adds to the front and returns a NEW list.
  ;; The original list is NOT modified.
  (let* ((original '(2 3 4))
         (extended (cons 1 original)))
    (assert-equal ____ (length original))    ; original unchanged
    (assert-equal ____ (length extended))    ; new list is longer
    (assert-equal ____ (first extended))))   ; new element at front

(define-test "functional record updates"
  ;; To "update" a plist without mutation, build a new one.
  ;; APPEND merges plists — later keys shadow earlier ones.
  (let* ((person '(:name "Alice" :age 30))
         (updated (append '(:age 31) person)))
    ;; The "updated" plist has :age 31 (first match wins with getf)
    (assert-equal ____ (getf updated :age))
    ;; Original is unchanged
    (assert-equal ____ (getf person :age))))

(define-test "immutable table operations — functional insert"
  ;; To add a row, cons a new record onto the table.
  (let* ((new-book '(:id 6 :title "Neuromancer" :author-id 4 :genre "Sci-Fi" :year 1984 :rating 4.4))
         (updated-books (cons new-book *books*)))
    (assert-equal ____ (length *books*))           ; original unchanged
    (assert-equal ____ (length updated-books))))   ; new table has one more

(define-test "immutable delete — remove-if"
  ;; REMOVE-IF returns a new list without matching elements.
  (let ((without-fantasy
          (remove-if (lambda (b) (string= (getf b :genre) "Fantasy")) *books*)))
    (assert-equal ____ (length *books*))            ; original unchanged
    (assert-equal ____ (length without-fantasy))))  ; one fewer

(define-test "reduce — the universal fold"
  ;; REDUCE collapses a list into a single value.
  ;; It threads an accumulator through each element.
  ;; Sum all ratings:
  (let ((total (reduce #'+ *books*
                       :key (lambda (b) (getf b :rating))
                       :initial-value 0)))
    ;; 4.5 + 4.6 + 4.8 + 4.2 + 4.7 = 22.8
    (assert-equal ____ total)))

(define-test "the immutable philosophy — grand synthesis"
  ;; Combine everything: filter, transform, reduce — no mutation.
  ;; Average rating of sci-fi books:
  (let* ((sci-fi (remove-if-not
                   (lambda (b) (string= (getf b :genre) "Sci-Fi"))
                   *books*))
         (ratings (mapcar (lambda (b) (getf b :rating)) sci-fi))
         (total (reduce #'+ ratings))
         (avg (/ total (length ratings))))
    ;; Original data untouched, result is pure computation
    (assert-equal ____ (length sci-fi))
    (assert-true (> avg 4.0))))
