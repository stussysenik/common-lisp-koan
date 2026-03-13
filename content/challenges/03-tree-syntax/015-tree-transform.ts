import type { LispChallenge } from "@lisp-koans/shared";
const challenge: LispChallenge = {
  id: "tree-transform", title: "Transforming Trees", categoryId: "tree-syntax", order: 15, difficulty: "intermediate",
  teachingText: `**SUBST** replaces every occurrence of OLD with NEW throughout a tree:\n\n\`\`\`lisp\n(subst 'x 'a '(a (b a) (c (a d))))\n;; → (X (B X) (C (X D)))\n\`\`\`\n\nSince code is a tree, SUBST can transform programs! This is the simplest form of **code transformation** — the conceptual basis for macros.`.trim(),
  taskDescription: "Use SUBST to replace all occurrences of 'y with 'x in the expression '(+ y (* y 2)).",
  environment: "", bindings: "",
  starterCode: `;;; Replace every Y with X in this code-tree.\n(subst 'x 'y '(+ y (* y 2)))  ; => ____`,
  validation: { strategy: "eval-match", expected: "(+ X (* X 2))" },
  hints: [
    { order: 1, text: "SUBST takes (new old tree). `(subst 'x 'y tree)` replaces y→x everywhere." },
    { order: 2, text: "The result is `(+ X (* X 2))`." },
  ],
  successMessage: "SUBST transforms trees — and since code IS a tree, you just transformed a program! This is the seed of macro programming.",
  failureMessage: "SUBST replaces all occurrences throughout the tree, including nested ones.",
  referenceSolution: "(subst 'x 'y '(+ y (* y 2)))",
};
export default challenge;
