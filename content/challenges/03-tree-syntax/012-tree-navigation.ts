import type { LispChallenge } from "@lisp-koans/shared";
const challenge: LispChallenge = {
  id: "tree-navigation", title: "Trees from Nesting", categoryId: "tree-syntax", order: 12, difficulty: "intermediate",
  teachingText: `Nested lists form **trees**. \`((1 2) (3 4))\` is a tree with two branches, each containing two leaves.\n\nNavigate with CAR (first) and CDR (rest):\n- \`(car '((1 2) (3 4)))\` → \`(1 2)\` (first branch)\n- \`(cadr '((1 2) (3 4)))\` → \`(3 4)\` (second branch)\n- \`(caar '((1 2) (3 4)))\` → \`1\` (first of first branch)`.trim(),
  taskDescription: "Navigate the tree ((1 2) (3 (4 5))) to extract the value 4.",
  environment: "", bindings: "",
  starterCode: `;;; Extract 4 from this tree.\n;;; Hint: it's the first element of the second element of the second branch.\n\n(let ((tree '((1 2) (3 (4 5)))))\n  ____)  ; should return 4`,
  validation: { strategy: "eval-match", expected: "4" },
  hints: [
    { order: 1, text: "The tree is `((1 2) (3 (4 5)))`. The 4 is nested in the second branch." },
    { order: 2, text: "`(cadr tree)` gives `(3 (4 5))`. Then `(caadr (cadr tree))` or `(car (cadr (cadr tree)))` gives 4." },
  ],
  successMessage: "You navigated a tree using car/cdr chains! Every Lisp program is a tree like this.",
  failureMessage: "Use car/cdr combinations to drill into the nested structure.",
  referenceSolution: "(let ((tree '((1 2) (3 (4 5)))))\n  (car (cadr (cadr tree))))",
};
export default challenge;
