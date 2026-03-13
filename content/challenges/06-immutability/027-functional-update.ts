import type { LispChallenge } from "@lisp-koans/shared";
const challenge: LispChallenge = {
  id: "functional-update", title: "Functional Record Updates", categoryId: "immutability", order: 27, difficulty: "advanced",
  teachingText: `To "update" a plist without mutation, prepend new key-value pairs with APPEND. GETF returns the **first** match, so new values shadow old ones:\n\n\`\`\`lisp\n(let* ((person '(:name "Alice" :age 30))\n       (updated (append '(:age 31) person)))\n  (getf updated :age))  ; → 31 (new value)\n  (getf person :age))   ; → 30 (old unchanged)\n\`\`\``.trim(),
  taskDescription: "After a functional update, what is the age in the ORIGINAL plist?",
  environment: "", bindings: "",
  starterCode: `;;; Functional update: new value shadows old\n(let* ((person '(:name "Alice" :age 30))\n       (updated (append '(:age 31) person)))\n  (getf person :age))  ; => ____`,
  validation: { strategy: "eval-match", expected: "30" },
  hints: [{ order: 1, text: "The original plist is never modified. :age is still 30." }],
  successMessage: "30! The original is immutable. The 'updated' version is a new list with the new :age shadowing the old.",
  failureMessage: "The original plist keeps its original :age value.",
  referenceSolution: `(let* ((person '(:name "Alice" :age 30)) (updated (append '(:age 31) person))) (getf person :age))`,
};
export default challenge;
