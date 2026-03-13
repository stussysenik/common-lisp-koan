import type { LispChallenge } from "@lisp-koans/shared";
import { BOOKSTORE_BINDINGS } from "../../mock-data/bookstore-lisp-data.ts";
const challenge: LispChallenge = {
  id: "join-lookup", title: "JOIN", categoryId: "relational-modeling", order: 19, difficulty: "intermediate",
  teachingText: `A **JOIN** connects records across tables using a shared key.\n\nIn Lisp, use FIND to look up a record by a key field:\n\`\`\`lisp\n(find author-id *authors* :key (lambda (a) (getf a :id)))\n\`\`\`\n\nThis finds the author whose :id matches the book's :author-id.`.trim(),
  taskDescription: "Find the author name for the first book using a cross-table lookup.",
  environment: "", bindings: BOOKSTORE_BINDINGS,
  starterCode: `;;; JOIN: look up the author of the first book\n(let* ((book (first *books*))\n       (author-id (getf book :author-id))\n       (author (find author-id *authors*\n                    :key (lambda (a) (getf a :id)))))\n  (getf author :name))  ; => ____`,
  validation: { strategy: "eval-match", expected: '"Ursula K. Le Guin"' },
  hints: [{ order: 1, text: "The first book has :author-id 1. Author 1 is Ursula K. Le Guin." }],
  successMessage: "You performed a JOIN! FIND with :key is Lisp's lookup-by-foreign-key.",
  failureMessage: "The first book's author-id is 1, which matches Ursula K. Le Guin.",
  referenceSolution: `(let* ((book (first *books*)) (author-id (getf book :author-id)) (author (find author-id *authors* :key (lambda (a) (getf a :id))))) (getf author :name))`,
};
export default challenge;
