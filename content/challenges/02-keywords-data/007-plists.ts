import type { LispChallenge } from "@lisp-koans/shared";

const challenge: LispChallenge = {
  id: "property-lists",
  title: "Property Lists",
  categoryId: "keywords-data",
  order: 7,
  difficulty: "elementary",
  teachingText: `
A **property list** (plist) is a flat list that alternates keys and values:

\`\`\`lisp
'(:name "Alice" :age 30 :city "Portland")
\`\`\`

**GETF** retrieves a value by its keyword key:

\`\`\`lisp
(getf '(:name "Alice" :age 30) :name)  ; → "Alice"
(getf '(:name "Alice" :age 30) :age)   ; → 30
\`\`\`

Plists are Lisp's lightweight records — like objects/structs in other languages, but made of plain lists.
  `.trim(),
  taskDescription: "Use GETF to retrieve the :name from a person plist.",
  environment: "",
  bindings: "",
  starterCode: `;;; Use GETF to get the name from this person record.

(let ((person '(:name "Alice" :age 30 :city "Portland")))
  (getf person :name))  ; => ____`,
  validation: { strategy: "eval-match", expected: '"Alice"' },
  hints: [
    { order: 1, text: "GETF searches a plist for a keyword and returns its value." },
    { order: 2, text: "`(getf person :name)` returns `\"Alice\"`." },
  ],
  successMessage: "GETF navigates plists by keyword! Plists are Lisp's lightweight records.",
  failureMessage: "GETF takes a plist and a keyword. What value follows :name?",
  referenceSolution: '(let ((person \'(:name "Alice" :age 30 :city "Portland")))\n  (getf person :name))',
};
export default challenge;
