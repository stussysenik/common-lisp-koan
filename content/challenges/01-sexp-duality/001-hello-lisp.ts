import type { LispChallenge } from "@lisp-koans/shared";

const challenge: LispChallenge = {
  id: "hello-lisp",
  title: "Hello, Lisp!",
  categoryId: "sexp-duality",
  order: 1,
  difficulty: "beginner",
  teachingText: `
Welcome to Common Lisp Koans! A **koan** is a puzzle that teaches through practice.

In Lisp, every expression uses **prefix notation**: the operator comes first, then its arguments, all wrapped in parentheses.

\`(+ 2 3)\` means "add 2 and 3" — the \`+\` is the operator, \`2\` and \`3\` are arguments.

This is different from math class where you write \`2 + 3\`. In Lisp, the operator ALWAYS comes first. This simple rule applies to everything.
  `.trim(),
  taskDescription: "Replace ____ with the result of (+ 2 3).",
  environment: "",
  bindings: "",
  starterCode: `;;; What does (+ 2 3) evaluate to?
;;; Replace ____ with the answer.

(+ 2 3)  ; => ____`,
  validation: {
    strategy: "eval-match",
    expected: "5",
  },
  hints: [
    { order: 1, text: "In prefix notation, `(+ 2 3)` means 'add 2 and 3'." },
    { order: 2, text: "2 + 3 = 5, so `(+ 2 3)` evaluates to `5`." },
  ],
  successMessage: "You evaluated your first Lisp expression! Every form in Lisp uses this prefix notation.",
  failureMessage: "Remember: (+ 2 3) adds 2 and 3. What number does that give you?",
  referenceSolution: "(+ 2 3)",
};
export default challenge;
