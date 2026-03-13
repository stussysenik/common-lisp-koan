import type { LispChallenge } from "@lisp-koans/shared";
import { BOOKSTORE_BINDINGS } from "../../mock-data/bookstore-lisp-data.ts";
const challenge: LispChallenge = {
  id: "immutable-crud", title: "Immutable Table Operations", categoryId: "immutability", order: 28, difficulty: "advanced",
  teachingText: `Functional CRUD on tables:\n- **Create**: \`(cons new-record table)\` — new table with record added\n- **Delete**: \`(remove-if predicate table)\` — new table without matching records\n\nBoth return NEW lists. The original table is unchanged.`.trim(),
  taskDescription: "After removing Fantasy books, how many books are in the ORIGINAL *books* table?",
  environment: "", bindings: BOOKSTORE_BINDINGS,
  starterCode: `;;; Remove Fantasy books — does it change *books*?\n(let ((filtered (remove-if\n                  (lambda (b) (string= (getf b :genre) "Fantasy"))\n                  *books*)))\n  (length *books*))  ; => ____`,
  validation: { strategy: "eval-match", expected: "5" },
  hints: [{ order: 1, text: "REMOVE-IF creates a new list. *books* is unchanged." }],
  successMessage: "5! The original table is immutable. REMOVE-IF creates a new table.",
  failureMessage: "REMOVE-IF doesn't modify the original. *books* still has all 5 books.",
  referenceSolution: `(let ((filtered (remove-if (lambda (b) (string= (getf b :genre) "Fantasy")) *books*))) (length *books*))`,
};
export default challenge;
