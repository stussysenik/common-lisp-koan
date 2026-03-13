import type { LispChallenge } from "@lisp-koans/shared";
import { BOOKSTORE_BINDINGS } from "../../mock-data/bookstore-lisp-data.ts";
const challenge: LispChallenge = {
  id: "where-clause", title: "WHERE Clause", categoryId: "relational-modeling", order: 17, difficulty: "intermediate",
  teachingText: `**REMOVE-IF-NOT** keeps only elements that pass a test — it IS the WHERE clause.\n\n\`\`\`lisp\n(remove-if-not\n  (lambda (book) (string= (getf book :genre) "Sci-Fi"))\n  *books*)\n\`\`\`\n\nThis is equivalent to SQL: \`SELECT * FROM books WHERE genre = 'Sci-Fi'\``.trim(),
  taskDescription: "How many Sci-Fi books are in the table?",
  environment: "", bindings: BOOKSTORE_BINDINGS,
  starterCode: `;;; Filter for Sci-Fi books. How many are there?\n(length\n  (remove-if-not\n    (lambda (book) (string= (getf book :genre) "Sci-Fi"))\n    *books*))  ; => ____`,
  validation: { strategy: "eval-match", expected: "4" },
  hints: [{ order: 1, text: "Count the Sci-Fi books: Left Hand of Darkness, Dune, Dune Messiah, Hitchhiker's Guide — 4." }],
  successMessage: "4 Sci-Fi books! REMOVE-IF-NOT is the WHERE clause of Lisp.",
  failureMessage: "Count books where genre is 'Sci-Fi'.",
  referenceSolution: `(length (remove-if-not (lambda (book) (string= (getf book :genre) "Sci-Fi")) *books*))`,
};
export default challenge;
