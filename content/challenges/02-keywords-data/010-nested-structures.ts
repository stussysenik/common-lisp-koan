import type { LispChallenge } from "@lisp-koans/shared";

const challenge: LispChallenge = {
  id: "nested-structures",
  title: "Nested Structures",
  categoryId: "keywords-data",
  order: 10,
  difficulty: "elementary",
  teachingText: `
Plists can nest inside each other, just like JSON objects:

\`\`\`lisp
'(:name "City Library"
  :address (:street "123 Main St"
            :city "Portland"
            :state "OR"))
\`\`\`

Navigate with **chained GETF** calls:

\`\`\`lisp
(getf (getf library :address) :city)  ; → "Portland"
\`\`\`

The inner GETF gets the :address plist, the outer GETF gets :city from it. This is the Lisp equivalent of \`library.address.city\`.
  `.trim(),
  taskDescription: "Navigate a nested plist to extract the city from the address.",
  environment: "",
  bindings: "",
  starterCode: `;;; Navigate nested plists with chained GETF.

(let ((library '(:name "City Library"
                 :address (:street "123 Main St"
                           :city "Portland"
                           :state "OR"))))
  (getf (getf library :address) :city))  ; => ____`,
  validation: { strategy: "eval-match", expected: '"Portland"' },
  hints: [
    { order: 1, text: "First GETF gets the :address plist, second gets :city." },
    { order: 2, text: "The answer is `\"Portland\"`." },
  ],
  successMessage: "Chained GETF navigates nested structures! This is Lisp's equivalent of dot notation.",
  failureMessage: "Chain GETF calls: inner gets :address, outer gets :city.",
  referenceSolution: '(let ((library \'(:name "City Library" :address (:street "123 Main St" :city "Portland" :state "OR"))))\n  (getf (getf library :address) :city))',
};
export default challenge;
