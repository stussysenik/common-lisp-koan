import type { LispChallenge } from "@lisp-koans/shared";

const challenge: LispChallenge = {
  id: "association-lists",
  title: "Association Lists",
  categoryId: "keywords-data",
  order: 8,
  difficulty: "elementary",
  teachingText: `
An **association list** (alist) is a list of key-value pairs using dotted pairs:

\`\`\`lisp
'((:red . "#FF0000") (:green . "#00FF00") (:blue . "#0000FF"))
\`\`\`

**ASSOC** finds the pair with a matching key. CDR then gets the value:

\`\`\`lisp
(assoc :blue colors)       ; → (:BLUE . "#0000FF")
(cdr (assoc :blue colors)) ; → "#0000FF"
\`\`\`

Alists vs plists: alists allow shadowing (multiple entries for one key) and are better for dynamic updates.
  `.trim(),
  taskDescription: "Use ASSOC and CDR to find the hex color for :blue.",
  environment: "",
  bindings: "",
  starterCode: `;;; Find the hex code for :blue in this alist.

(let ((colors '((:red . "#FF0000") (:green . "#00FF00") (:blue . "#0000FF"))))
  (cdr (assoc :blue colors)))  ; => ____`,
  validation: { strategy: "eval-match", expected: '"#0000FF"' },
  hints: [
    { order: 1, text: "ASSOC returns the full pair: `(:BLUE . \"#0000FF\")`" },
    { order: 2, text: "CDR of a dotted pair gives the value: `\"#0000FF\"`" },
  ],
  successMessage: "ASSOC finds pairs by key, CDR extracts the value! Alists are Lisp's lookup tables.",
  failureMessage: "ASSOC finds the pair, CDR gets the value from it.",
  referenceSolution: '(let ((colors \'((:red . "#FF0000") (:green . "#00FF00") (:blue . "#0000FF"))))\n  (cdr (assoc :blue colors)))',
};
export default challenge;
