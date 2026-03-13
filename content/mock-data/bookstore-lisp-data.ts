/**
 * Bookstore Data — Books and authors as Lisp property lists
 *
 * This data is injected as defvar bindings before learner code.
 * The same data used in graphql-koans, but as Lisp plists.
 */
export const BOOKSTORE_BINDINGS = `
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
`;
