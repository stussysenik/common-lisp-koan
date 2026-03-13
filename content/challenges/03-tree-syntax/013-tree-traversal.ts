import type { LispChallenge } from "@lisp-koans/shared";
const challenge: LispChallenge = {
  id: "tree-traversal", title: "Walking Trees", categoryId: "tree-syntax", order: 13, difficulty: "intermediate",
  teachingText: `Recursive functions naturally walk trees. The pattern:\n1. **Base case**: atom (leaf node) — return a value\n2. **Recursive case**: list (branch) — process car and cdr\n\nThe \`count-leaves\` function counts leaf nodes:\n\`\`\`lisp\n(count-leaves '((1 2) (3 (4 5))))\n;; → 5 (five leaf atoms)\n\`\`\``.trim(),
  taskDescription: "Use count-leaves to count the atoms in the tree ((a b) (c (d e f))).",
  environment: `(defun count-leaves (tree)\n  (cond\n    ((null tree) 0)\n    ((atom tree) 1)\n    (t (+ (count-leaves (car tree))\n          (count-leaves (cdr tree))))))`,
  bindings: "",
  starterCode: `;;; How many leaf nodes are in this tree?\n(count-leaves '((a b) (c (d e f))))  ; => ____`,
  validation: { strategy: "eval-match", expected: "6" },
  hints: [
    { order: 1, text: "Count the atoms: a, b, c, d, e, f — that's 6." },
  ],
  successMessage: "6 leaves! Recursive tree walkers are the backbone of Lisp processing.",
  failureMessage: "Count every atom (non-list, non-nil) in the nested structure.",
  referenceSolution: "(count-leaves '((a b) (c (d e f))))",
};
export default challenge;
