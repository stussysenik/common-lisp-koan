import type { LispChallenge } from "@lisp-koans/shared";

const challenge: LispChallenge = {
  id: "building-records",
  title: "Building Records",
  categoryId: "keywords-data",
  order: 9,
  difficulty: "elementary",
  teachingText: `
You can dynamically construct plists using **LIST**:

\`\`\`lisp
(list :title "Dune" :author "Herbert" :year 1965)
;; → (:TITLE "Dune" :AUTHOR "Herbert" :YEAR 1965)
\`\`\`

This is how you programmatically create records. Variables interpolate naturally:

\`\`\`lisp
(let ((name "Alice") (age 30))
  (list :name name :age age))
;; → (:NAME "Alice" :AGE 30)
\`\`\`
  `.trim(),
  taskDescription: "Build a book record plist with :title \"Dune\" and :year 1965, then extract the title.",
  environment: "",
  bindings: "",
  starterCode: `;;; Build a record and extract a field from it.

(let ((book (list :title "Dune" :author "Frank Herbert" :year 1965)))
  (getf book :title))  ; => ____`,
  validation: { strategy: "eval-match", expected: '"Dune"' },
  hints: [
    { order: 1, text: "LIST creates a plist from keyword-value pairs." },
    { order: 2, text: "`(getf book :title)` returns `\"Dune\"`." },
  ],
  successMessage: "You built a record dynamically and queried it! In Lisp, data structures are just lists.",
  failureMessage: "LIST builds the plist. GETF retrieves by keyword.",
  referenceSolution: '(let ((book (list :title "Dune" :author "Frank Herbert" :year 1965)))\n  (getf book :title))',
};
export default challenge;
