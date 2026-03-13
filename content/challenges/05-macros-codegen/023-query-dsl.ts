import type { LispChallenge } from "@lisp-koans/shared";
import { BOOKSTORE_BINDINGS } from "../../mock-data/bookstore-lisp-data.ts";
const challenge: LispChallenge = {
  id: "query-dsl", title: "A Query DSL", categoryId: "macros-codegen", order: 23, difficulty: "advanced",
  teachingText: `Macros can create **domain-specific languages** (DSLs).\n\nA WHERE macro generates filter predicates:\n\`\`\`lisp\n(defmacro where (field value)\n  \`(lambda (record) (equal (getf record ,field) ,value)))\n\n(remove-if-not (where :genre "Sci-Fi") *books*)\n\`\`\`\n\nThe macro expands \`(where :genre "Sci-Fi")\` into a lambda at compile time.`.trim(),
  taskDescription: "Use the WHERE macro to filter for Fantasy books. How many are there?",
  environment: `(defmacro where (field value)\n  \`(lambda (record) (equal (getf record ,field) ,value)))`,
  bindings: BOOKSTORE_BINDINGS,
  starterCode: `;;; How many Fantasy books?\n(length (remove-if-not (where :genre "Fantasy") *books*))  ; => ____`,
  validation: { strategy: "eval-match", expected: "1" },
  hints: [{ order: 1, text: "Only 'A Wizard of Earthsea' is Fantasy." }],
  successMessage: "1 Fantasy book! The WHERE macro made the query read like natural language.",
  failureMessage: "The WHERE macro filters by field=value. Only one book has genre 'Fantasy'.",
  referenceSolution: `(length (remove-if-not (where :genre "Fantasy") *books*))`,
};
export default challenge;
