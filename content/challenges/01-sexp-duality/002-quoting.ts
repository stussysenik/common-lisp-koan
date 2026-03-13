import type { LispChallenge } from "@lisp-koans/shared";

const challenge: LispChallenge = {
  id: "quoting-stops-evaluation",
  title: "Quoting Stops Evaluation",
  categoryId: "sexp-duality",
  order: 2,
  difficulty: "beginner",
  teachingText: `
Normally, Lisp **evaluates** everything: \`(+ 1 2)\` becomes \`3\`.

But sometimes you want the list itself, not its result. The **quote** operator \`'\` tells Lisp: "don't evaluate this — treat it as data."

- \`(+ 1 2)\` → evaluates to \`3\`
- \`'(+ 1 2)\` → the list \`(+ 1 2)\` itself, as data

This is the first glimpse of Lisp's superpower: **code and data have the same shape**.
  `.trim(),
  taskDescription: "Use the quote operator to return the list (+ 1 2) as data, not as a computation.",
  environment: "",
  bindings: "",
  starterCode: `;;; Return the list (+ 1 2) as DATA, not as a computation.
;;; Hint: use the quote operator '

____`,
  validation: {
    strategy: "eval-match",
    expected: "(+ 1 2)",
  },
  hints: [
    { order: 1, text: "The quote operator `'` prevents evaluation." },
    { order: 2, text: "Try `'(+ 1 2)` — the quote makes it a list, not a sum." },
  ],
  successMessage: "You quoted your first expression! '(+ 1 2) is a list of three elements: the symbol +, the number 1, and the number 2.",
  failureMessage: "Place a quote ' before the expression to prevent evaluation.",
  referenceSolution: "'(+ 1 2)",
};
export default challenge;
