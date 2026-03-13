import type { LispChallenge } from "@lisp-koans/shared";

const challenge: LispChallenge = {
  id: "keywords-self-eval",
  title: "Keywords Know Their Name",
  categoryId: "keywords-data",
  order: 6,
  difficulty: "elementary",
  teachingText: `
A **keyword** is a special symbol that starts with a colon (\`:\`). Keywords evaluate to themselves — no quote needed.

\`\`\`lisp
:hello   ; → :HELLO
:name    ; → :NAME
:age     ; → :AGE
\`\`\`

Keywords are perfect for labeling data because they're self-describing. Unlike strings, keywords are interned (stored once) and compared by identity, making them fast and reliable.
  `.trim(),
  taskDescription: "What does the keyword :hello evaluate to?",
  environment: "",
  bindings: "",
  starterCode: `;;; Keywords evaluate to themselves. No quote needed.

:hello  ; => ____`,
  validation: { strategy: "eval-match", expected: ":HELLO" },
  hints: [
    { order: 1, text: "Keywords start with `:` and evaluate to themselves." },
    { order: 2, text: "`:hello` evaluates to `:HELLO` (Lisp upcases symbols)." },
  ],
  successMessage: "Keywords are self-evaluating! They're the perfect labels for structured data.",
  failureMessage: "A keyword evaluates to itself. :hello → :HELLO.",
  referenceSolution: ":hello",
};
export default challenge;
