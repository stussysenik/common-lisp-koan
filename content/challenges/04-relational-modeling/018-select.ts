import type { LispChallenge } from "@lisp-koans/shared";
import { BOOKSTORE_BINDINGS } from "../../mock-data/bookstore-lisp-data.ts";
const challenge: LispChallenge = {
  id: "select-projection", title: "SELECT Projection", categoryId: "relational-modeling", order: 18, difficulty: "intermediate",
  teachingText: `**MAPCAR** applies a function to every element — it IS the SELECT clause.\n\n\`\`\`lisp\n(mapcar (lambda (book) (getf book :title)) *books*)\n;; → ("A Wizard of Earthsea" "The Left Hand..." "Dune" ...)\n\`\`\`\n\nThis is: \`SELECT title FROM books\``.trim(),
  taskDescription: "Extract all book titles using MAPCAR.",
  environment: "", bindings: BOOKSTORE_BINDINGS,
  starterCode: `;;; SELECT title FROM books\n(first\n  (mapcar (lambda (book) (getf book :title)) *books*))  ; => ____`,
  validation: { strategy: "eval-match", expected: '"A Wizard of Earthsea"' },
  hints: [{ order: 1, text: "MAPCAR extracts :title from each book. FIRST gets the first title." }],
  successMessage: "MAPCAR is SELECT! It projects a column from every row.",
  failureMessage: "MAPCAR applies the function to each book, FIRST takes the first result.",
  referenceSolution: `(first (mapcar (lambda (book) (getf book :title)) *books*))`,
};
export default challenge;
