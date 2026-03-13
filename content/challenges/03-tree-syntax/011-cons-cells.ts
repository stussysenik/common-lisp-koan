import type { LispChallenge } from "@lisp-koans/shared";
const challenge: LispChallenge = {
  id: "cons-cells", title: "Cons Cells", categoryId: "tree-syntax", order: 11, difficulty: "intermediate",
  teachingText: `Lists in Lisp are built from **cons cells** — pairs of two pointers. \`(cons a b)\` creates a pair. When \`b\` is NIL, you get a one-element list. When \`b\` is another cons, you get a longer list.\n\n\`(cons 1 nil)\` → \`(1)\`\n\`(cons 1 (cons 2 nil))\` → \`(1 2)\`\n\nEvery list is secretly a chain of cons cells ending in NIL.`.trim(),
  taskDescription: "Build the list (1 2 3) using only CONS and NIL.",
  environment: "", bindings: "",
  starterCode: `;;; Build (1 2 3) using cons cells.\n(cons 1 (cons 2 (cons 3 nil)))  ; => ____`,
  validation: { strategy: "eval-match", expected: "(1 2 3)" },
  hints: [
    { order: 1, text: "A list is a chain of cons cells: `(cons 1 (cons 2 (cons 3 nil)))`" },
    { order: 2, text: "The result is `(1 2 3)` — identical to `'(1 2 3)`." },
  ],
  successMessage: "Lists ARE cons cell chains! (1 2 3) is (cons 1 (cons 2 (cons 3 nil))).",
  failureMessage: "Chain cons cells: each cons takes an element and the rest of the list.",
  referenceSolution: "(cons 1 (cons 2 (cons 3 nil)))",
};
export default challenge;
