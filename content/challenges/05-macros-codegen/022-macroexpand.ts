import type { LispChallenge } from "@lisp-koans/shared";
const challenge: LispChallenge = {
  id: "macroexpand", title: "Macro Expansion", categoryId: "macros-codegen", order: 22, difficulty: "advanced",
  teachingText: `**MACROEXPAND-1** shows the code a macro generates without running it.\n\n\`\`\`lisp\n(defmacro square (x) \`(* ,x ,x))\n(macroexpand-1 '(square 5))\n;; → (* 5 5)\n\`\`\`\n\nThis is how you debug macros — you inspect what code they produce.`.trim(),
  taskDescription: "What does (square 5) expand into?",
  environment: `(defmacro square (x) \`(* ,x ,x))`,
  bindings: "",
  starterCode: `;;; What code does (square 5) generate?\n(macroexpand-1 '(square 5))  ; => ____`,
  validation: { strategy: "eval-match", expected: "(* 5 5)" },
  hints: [{ order: 1, text: "The macro replaces `,x` with 5: `(* 5 5)`." }],
  successMessage: "MACROEXPAND-1 reveals the generated code! Macros are transparent — you can always see what they produce.",
  failureMessage: "The macro template `(* ,x ,x)` with x=5 gives (* 5 5).",
  referenceSolution: "(macroexpand-1 '(square 5))",
};
export default challenge;
