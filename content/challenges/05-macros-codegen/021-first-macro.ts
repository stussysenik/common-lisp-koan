import type { LispChallenge } from "@lisp-koans/shared";
const challenge: LispChallenge = {
  id: "first-macro", title: "Your First Macro", categoryId: "macros-codegen", order: 21, difficulty: "advanced",
  teachingText: `A **macro** is a function that runs at compile-time and returns code. The returned code is then executed at runtime.\n\n\`\`\`lisp\n(defmacro my-when (test &body body)\n  \`(if ,test (progn ,@body)))\n\`\`\`\n\nBackquote \`\\\`\` creates a template. Comma \`,\` inserts values. \`,@\` splices lists.`.trim(),
  taskDescription: "What does (my-when t 42) evaluate to?",
  environment: `(defmacro my-when (test &body body)\n  \`(if ,test (progn ,@body)))`,
  bindings: "",
  starterCode: `;;; The MY-WHEN macro: (my-when test body...)\n;;; When test is true, execute body and return last value.\n(my-when t 42)  ; => ____`,
  validation: { strategy: "eval-match", expected: "42" },
  hints: [{ order: 1, text: "`(my-when t 42)` expands to `(if t (progn 42))` which returns 42." }],
  successMessage: "Your first macro! MY-WHEN expands to IF at compile time, then runs at runtime.",
  failureMessage: "(my-when t 42) → (if t (progn 42)) → 42.",
  referenceSolution: "(my-when t 42)",
};
export default challenge;
