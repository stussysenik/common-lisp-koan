import type { LispChallenge } from "@lisp-koans/shared";
import { BOOKSTORE_BINDINGS } from "../../mock-data/bookstore-lisp-data.ts";
const challenge: LispChallenge = {
  id: "immutable-synthesis", title: "The Immutable Philosophy", categoryId: "immutability", order: 30, difficulty: "advanced",
  teachingText: `Grand synthesis: combine **filter**, **map**, and **reduce** — all without mutation.\n\nFind the average rating of Sci-Fi books:\n1. Filter for Sci-Fi (WHERE)\n2. Extract ratings (SELECT)\n3. Sum them (REDUCE)\n4. Divide by count\n\nThe original data is untouched. Every step creates new values. This is the **immutable philosophy**.`.trim(),
  taskDescription: "How many Sci-Fi books are there? (First step of computing the average)",
  environment: "", bindings: BOOKSTORE_BINDINGS,
  starterCode: `;;; Step 1 of the grand synthesis: filter Sci-Fi books\n(let ((sci-fi (remove-if-not\n                (lambda (b) (string= (getf b :genre) "Sci-Fi"))\n                *books*)))\n  (length sci-fi))  ; => ____`,
  validation: { strategy: "eval-match", expected: "4" },
  hints: [{ order: 1, text: "4 Sci-Fi books in the table." }],
  successMessage: "4 Sci-Fi books! You've mastered the immutable philosophy: filter, map, reduce — all creating new values, never mutating. Data is code. Code is data. All is one.",
  failureMessage: "Count the Sci-Fi books.",
  referenceSolution: `(let ((sci-fi (remove-if-not (lambda (b) (string= (getf b :genre) "Sci-Fi")) *books*))) (length sci-fi))`,
};
export default challenge;
