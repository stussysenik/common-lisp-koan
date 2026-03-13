import type { LispChallenge } from "@lisp-koans/shared";
import { BOOKSTORE_BINDINGS } from "../../mock-data/bookstore-lisp-data.ts";
const challenge: LispChallenge = {
  id: "reduce-fold", title: "Reduce — The Universal Fold", categoryId: "immutability", order: 29, difficulty: "advanced",
  teachingText: `**REDUCE** collapses a list into a single value by threading an accumulator:\n\n\`\`\`lisp\n(reduce #'+ '(1 2 3 4 5))  ; → 15\n\`\`\`\n\nWith :key and :initial-value:\n\`\`\`lisp\n(reduce #'+ *books*\n  :key (lambda (b) (getf b :rating))\n  :initial-value 0)\n;; Sums all ratings\n\`\`\``.trim(),
  taskDescription: "Sum all book ratings using REDUCE.",
  environment: "", bindings: BOOKSTORE_BINDINGS,
  starterCode: `;;; Sum all ratings: 4.5 + 4.6 + 4.8 + 4.2 + 4.7 = ?\n(reduce #'+ *books*\n  :key (lambda (b) (getf b :rating))\n  :initial-value 0)  ; => ____`,
  validation: { strategy: "eval-match", expected: "22.8" },
  hints: [{ order: 1, text: "4.5 + 4.6 + 4.8 + 4.2 + 4.7 = 22.8" }],
  successMessage: "22.8! REDUCE folds a list into one value — no mutation, pure accumulation.",
  failureMessage: "Add all ratings: 4.5 + 4.6 + 4.8 + 4.2 + 4.7.",
  referenceSolution: `(reduce #'+ *books* :key (lambda (b) (getf b :rating)) :initial-value 0)`,
};
export default challenge;
