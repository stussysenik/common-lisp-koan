import type { LispChallenge } from "@lisp-koans/shared";
const challenge: LispChallenge = {
  id: "no-mutation", title: "No Mutation", categoryId: "immutability", order: 26, difficulty: "advanced",
  teachingText: `CONS adds to the front of a list and returns a **new** list. The original is unchanged.\n\n\`\`\`lisp\n(let* ((original '(2 3 4))\n       (extended (cons 1 original)))\n  (length original))  ; → 3 (unchanged!)\n\`\`\`\n\nThis is **immutability**: operations create new values instead of modifying existing ones.`.trim(),
  taskDescription: "After consing 1 onto (2 3 4), what is the length of the ORIGINAL list?",
  environment: "", bindings: "",
  starterCode: `;;; CONS creates new — does it change the original?\n(let* ((original '(2 3 4))\n       (extended (cons 1 original)))\n  (length original))  ; => ____`,
  validation: { strategy: "eval-match", expected: "3" },
  hints: [{ order: 1, text: "CONS creates a new list. The original is untouched." }],
  successMessage: "3! The original is unchanged. CONS never mutates — it always creates new.",
  failureMessage: "CONS doesn't modify the original list. How many elements did it start with?",
  referenceSolution: "(let* ((original '(2 3 4)) (extended (cons 1 original))) (length original))",
};
export default challenge;
