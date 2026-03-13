import type { LispChallenge } from "@lisp-koans/shared";

const challenge: LispChallenge = {
  id: "homoiconicity-proof",
  title: "The Homoiconicity Proof",
  categoryId: "sexp-duality",
  order: 5,
  difficulty: "beginner",
  teachingText: `
The ultimate insight: **quoted code and hand-built data are structurally identical**.

\`\`\`lisp
(equal '(+ 1 2)           ; quoted code
       (list '+ 1 2))     ; hand-built data
;; → T (true!)
\`\`\`

EQUAL checks structural equality. If these two expressions are EQUAL, it proves that code and data are the same thing in Lisp. This is **homoiconicity** — the property that makes macros, code generation, and DSLs possible.
  `.trim(),
  taskDescription: "Prove that quoted code and constructed data are structurally equal using EQUAL.",
  environment: "",
  bindings: "",
  starterCode: `;;; Are these two the same thing?
;;; One is quoted code, the other is built with LIST.

(equal '(+ 1 2) (list '+ 1 2))  ; => ____`,
  validation: {
    strategy: "eval-match",
    expected: "T",
  },
  hints: [
    { order: 1, text: "EQUAL checks if two structures are the same shape." },
    { order: 2, text: "Both create the list (+ 1 2). Are they equal? T or NIL?" },
  ],
  successMessage: "T! Quoted code and hand-built data are EQUAL. This is the homoiconicity proof — code IS data, structurally identical.",
  failureMessage: "EQUAL returns T if two structures match. Both expressions produce (+ 1 2).",
  referenceSolution: "(equal '(+ 1 2) (list '+ 1 2))",
};
export default challenge;
