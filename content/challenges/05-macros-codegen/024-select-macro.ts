import type { LispChallenge } from "@lisp-koans/shared";
import { BOOKSTORE_BINDINGS } from "../../mock-data/bookstore-lisp-data.ts";
const challenge: LispChallenge = {
  id: "select-macro", title: "A SELECT Macro", categoryId: "macros-codegen", order: 24, difficulty: "advanced",
  teachingText: `A SELECT macro generates projection functions:\n\n\`\`\`lisp\n(defmacro select-fields (&rest fields)\n  \`(lambda (record)\n     (list ,@(mapcar (lambda (f) \`(getf record ,f)) fields))))\n\n(mapcar (select-fields :title :year) *books*)\n;; Each result is (title year)\n\`\`\``.trim(),
  taskDescription: "Use select-fields to extract :title from the first book.",
  environment: `(defmacro select-fields (&rest fields)\n  \`(lambda (record)\n     (list ,@(mapcar (lambda (f) \`(getf record ,f)) fields))))`,
  bindings: BOOKSTORE_BINDINGS,
  starterCode: `;;; Extract just the title from the first book.\n(funcall (select-fields :title) (first *books*))  ; => ____`,
  validation: { strategy: "eval-match", expected: '("A Wizard of Earthsea")' },
  hints: [{ order: 1, text: "`(select-fields :title)` creates a function that extracts :title into a list." }],
  successMessage: "The SELECT macro generates projection functions! Combined with WHERE, you have a full query DSL.",
  failureMessage: "select-fields wraps extracted values in a list.",
  referenceSolution: `(funcall (select-fields :title) (first *books*))`,
};
export default challenge;
