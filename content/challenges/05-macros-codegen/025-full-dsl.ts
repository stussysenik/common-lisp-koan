import type { LispChallenge } from "@lisp-koans/shared";
import { BOOKSTORE_BINDINGS } from "../../mock-data/bookstore-lisp-data.ts";
const challenge: LispChallenge = {
  id: "full-dsl", title: "The Full DSL", categoryId: "macros-codegen", order: 25, difficulty: "advanced",
  teachingText: `Composing WHERE + SELECT macros creates a complete query language:\n\n\`\`\`lisp\n(mapcar (select-fields :title :year)\n  (remove-if-not (where :genre "Sci-Fi") *books*))\n\`\`\`\n\nThis is equivalent to:\n\`\`\`sql\nSELECT title, year FROM books WHERE genre = 'Sci-Fi'\n\`\`\`\n\nYou just built a query DSL with two macros and standard list functions.`.trim(),
  taskDescription: "Use where + select-fields to get titles of Sci-Fi books. How many results?",
  environment: `(defmacro where (field value)\n  \`(lambda (record) (equal (getf record ,field) ,value)))\n(defmacro select-fields (&rest fields)\n  \`(lambda (record)\n     (list ,@(mapcar (lambda (f) \`(getf record ,f)) fields))))`,
  bindings: BOOKSTORE_BINDINGS,
  starterCode: `;;; SELECT title FROM books WHERE genre='Sci-Fi'\n(length\n  (mapcar (select-fields :title)\n    (remove-if-not (where :genre "Sci-Fi") *books*)))  ; => ____`,
  validation: { strategy: "eval-match", expected: "4" },
  hints: [{ order: 1, text: "4 Sci-Fi books: Left Hand, Dune, Dune Messiah, Hitchhiker's." }],
  successMessage: "The full DSL works! Two macros + list functions = a query language. This is the power of code-that-writes-code.",
  failureMessage: "Count the Sci-Fi books.",
  referenceSolution: `(length (mapcar (select-fields :title) (remove-if-not (where :genre "Sci-Fi") *books*)))`,
};
export default challenge;
