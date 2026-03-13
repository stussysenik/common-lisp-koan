import type { LispChallenge } from "@lisp-koans/shared";
import { BOOKSTORE_BINDINGS } from "../../mock-data/bookstore-lisp-data.ts";
const challenge: LispChallenge = {
  id: "tables-are-lists", title: "Tables are Lists of Records", categoryId: "relational-modeling", order: 16, difficulty: "intermediate",
  teachingText: `A **table** in Lisp is simply a list of plists. Each plist is a row/record.\n\n\`*books*\` is a list of 5 book records, each with :id, :title, :author-id, :genre, :year, :rating.\n\nStandard list operations work on tables:\n- \`(length *books*)\` → number of rows\n- \`(first *books*)\` → first record\n- \`(getf (first *books*) :title)\` → first book's title`.trim(),
  taskDescription: "How many books are in the *books* table?",
  environment: "", bindings: BOOKSTORE_BINDINGS,
  starterCode: `;;; How many books are in our table?\n(length *books*)  ; => ____`,
  validation: { strategy: "eval-match", expected: "5" },
  hints: [{ order: 1, text: "`(length *books*)` counts the records." }],
  successMessage: "5 books! A table is just a list, so LENGTH counts its rows.",
  failureMessage: "LENGTH returns how many elements are in a list.",
  referenceSolution: "(length *books*)",
};
export default challenge;
