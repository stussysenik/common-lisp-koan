import type { LispChallenge } from "@lisp-koans/shared";

const challenge: LispChallenge = {
  id: "data-becomes-code",
  title: "Data Becomes Code",
  categoryId: "sexp-duality",
  order: 4,
  difficulty: "beginner",
  teachingText: `
If quoting turns code into data, **EVAL** does the reverse: it turns data into code and runs it.

You can **build** a list that looks like code, then **execute** it:

\`\`\`lisp
(eval (list '+ 10 20))  ; → 30
\`\`\`

The LIST function constructs a list \`(+ 10 20)\`. EVAL then runs it as code. You just programmatically created and executed a Lisp program!
  `.trim(),
  taskDescription: "Build a list that represents (+ 10 20) using LIST, then evaluate it with EVAL.",
  environment: "",
  bindings: "",
  starterCode: `;;; Build the code (+ 10 20) as a list, then run it.
;;; Use (list '+ 10 20) to build the list, and EVAL to run it.

(eval (list '+ 10 20))  ; => ____`,
  validation: {
    strategy: "eval-match",
    expected: "30",
  },
  hints: [
    { order: 1, text: "LIST creates a list: `(list '+ 10 20)` → `(+ 10 20)`" },
    { order: 2, text: "EVAL runs a list as code: `(eval '(+ 10 20))` → `30`" },
  ],
  successMessage: "You built code as data and then executed it! This is the essence of homoiconicity — code IS data, data CAN BECOME code.",
  failureMessage: "(list '+ 10 20) builds the list (+ 10 20). What does evaluating (+ 10 20) give?",
  referenceSolution: "(eval (list '+ 10 20))",
};
export default challenge;
