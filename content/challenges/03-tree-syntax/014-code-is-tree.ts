import type { LispChallenge } from "@lisp-koans/shared";
const challenge: LispChallenge = {
  id: "code-is-tree", title: "Code IS a Tree", categoryId: "tree-syntax", order: 14, difficulty: "intermediate",
  teachingText: `Since Lisp code is made of lists, and nested lists form trees, **every Lisp program is a tree**.\n\n\`(+ (* 2 3) (- 10 4))\` is a tree:\n- Root: \`+\`\n- Left branch: \`(* 2 3)\`\n- Right branch: \`(- 10 4)\`\n\nYou can apply tree operations to quoted code!`.trim(),
  taskDescription: "Use count-leaves on quoted code to count how many tokens are in the expression.",
  environment: `(defun count-leaves (tree)\n  (cond\n    ((null tree) 0)\n    ((atom tree) 1)\n    (t (+ (count-leaves (car tree))\n          (count-leaves (cdr tree))))))`,
  bindings: "",
  starterCode: `;;; How many tokens (leaves) are in this code-as-tree?\n(count-leaves '(defun square (x) (* x x)))  ; => ____`,
  validation: { strategy: "eval-match", expected: "6" },
  hints: [
    { order: 1, text: "Count: defun, square, x, *, x, x — that's 6 atoms." },
  ],
  successMessage: "Code IS a tree! defun, square, x, *, x, x — 6 leaves. The same tools that process data also process programs.",
  failureMessage: "Count every symbol and number in the quoted expression.",
  referenceSolution: "(count-leaves '(defun square (x) (* x x)))",
};
export default challenge;
