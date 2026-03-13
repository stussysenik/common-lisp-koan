import type { LispChallenge } from "@lisp-koans/shared";

const challenge: LispChallenge = {
  id: "inspecting-code-as-data",
  title: "Inspecting Code as Data",
  categoryId: "sexp-duality",
  order: 3,
  difficulty: "beginner",
  teachingText: `
Once you quote an expression, it becomes a list you can inspect.

**CAR** returns the **first** element of a list.
**CDR** returns **everything after** the first element.

Since quoted code is a list, you can use CAR and CDR on it:
- \`(car '(+ 1 2))\` → \`+\` (the operator)
- \`(cdr '(+ 1 2))\` → \`(1 2)\` (the arguments)

You're literally taking apart a program and looking at its pieces!
  `.trim(),
  taskDescription: "Use CAR to extract the operator from the quoted expression '(* 6 7).",
  environment: "",
  bindings: "",
  starterCode: `;;; What is the first element (the operator) of '(* 6 7)?
;;; Use CAR to extract it.

(car '(* 6 7))  ; => ____`,
  validation: {
    strategy: "eval-match",
    expected: "*",
  },
  hints: [
    { order: 1, text: "CAR returns the first element of a list." },
    { order: 2, text: "`(car '(* 6 7))` returns the symbol `*`." },
  ],
  successMessage: "You extracted the operator from a quoted expression! CAR gives you the first element — in code, that's always the function/operator.",
  failureMessage: "CAR returns the first element. What symbol is first in (* 6 7)?",
  referenceSolution: "(car '(* 6 7))",
};
export default challenge;
