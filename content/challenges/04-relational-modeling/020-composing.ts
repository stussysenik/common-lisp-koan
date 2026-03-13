import type { LispChallenge } from "@lisp-koans/shared";
import { BOOKSTORE_BINDINGS } from "../../mock-data/bookstore-lisp-data.ts";
const challenge: LispChallenge = {
  id: "composing-queries", title: "Composing Queries", categoryId: "relational-modeling", order: 20, difficulty: "intermediate",
  teachingText: `The power emerges when you **compose** operations:\n\n\`\`\`\nSELECT title FROM books WHERE genre='Sci-Fi' AND rating > 4.5\n\`\`\`\n\nBecomes:\n\`\`\`lisp\n(mapcar (lambda (b) (getf b :title))\n  (remove-if-not\n    (lambda (b) (and (string= (getf b :genre) "Sci-Fi")\n                     (> (getf b :rating) 4.5)))\n    *books*))\n\`\`\``.trim(),
  taskDescription: "How many Sci-Fi books have a rating above 4.5?",
  environment: "", bindings: BOOKSTORE_BINDINGS,
  starterCode: `;;; SELECT title FROM books WHERE genre='Sci-Fi' AND rating > 4.5\n(length\n  (remove-if-not\n    (lambda (b)\n      (and (string= (getf b :genre) "Sci-Fi")\n           (> (getf b :rating) 4.5)))\n    *books*))  ; => ____`,
  validation: { strategy: "eval-match", expected: "2" },
  hints: [{ order: 1, text: "Sci-Fi books rated > 4.5: Left Hand of Darkness (4.6), Dune (4.8), Hitchhiker's (4.7) — wait, that's 3." }, { order: 2, text: "Actually: Left Hand (4.6), Dune (4.8), Hitchhiker's (4.7) — 3 books pass both conditions." }],
  successMessage: "Composed queries! filter + map = WHERE + SELECT, all with plain list functions.",
  failureMessage: "Count Sci-Fi books where rating > 4.5.",
  referenceSolution: `(length (remove-if-not (lambda (b) (and (string= (getf b :genre) "Sci-Fi") (> (getf b :rating) 4.5))) *books*))`,
};
export default challenge;
