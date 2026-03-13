---
title: Adding Koans
description: How to create new koan challenges — file format, validation types, environments, and testing.
---

This guide explains how to add new koans to the platform. Each koan is a
TypeScript file that exports a `LispChallenge` object. Follow the conventions
below to ensure your koan integrates smoothly with the rest of the system.

## File Structure

Koans live in `content/challenges/` under their category directory:

```
content/challenges/
  01-sexp-duality/
    001-hello-lisp.ts
    002-quoting.ts
    ...
    index.ts           # Re-exports all challenges in the category
  02-keywords-data/
    006-keywords.ts
    ...
```

### Naming Convention

- **File name**: `{NNN}-{slug}.ts` where `NNN` is the global challenge number
  (zero-padded to 3 digits) and `slug` is a kebab-case description.
- **Challenge ID**: the slug portion without the number (e.g., `"hello-lisp"`).
- **Category ID**: matches the category directory name without the number prefix
  (e.g., `"sexp-duality"`).

## Challenge File Format

Every challenge file has this structure:

```typescript
import type { LispChallenge } from "@lisp-koans/shared";

const challenge: LispChallenge = {
  id: "my-koan",
  title: "My Koan Title",
  categoryId: "sexp-duality",
  order: 31,              // Global order — must be unique
  difficulty: "beginner", // beginner | elementary | intermediate | advanced

  teachingText: `
Your teaching content here. Supports **Markdown** formatting.

\`(+ 1 2)\` evaluates to 3 because Lisp uses prefix notation.
  `.trim(),

  taskDescription: "Replace ____ with the correct value.",

  environment: "",   // Lisp prelude code (loaded before learner's code)
  bindings: "",      // defvar/defparameter forms (loaded after environment)

  starterCode: `;;; Your starter code with blanks
(+ 1 ____)  ; => 3`,

  validation: {
    strategy: "eval-match",
    expected: "3",
  },

  hints: [
    { order: 1, text: "A gentle nudge." },
    { order: 2, text: "A more explicit hint." },
  ],

  successMessage: "Encouraging message explaining why the answer is correct.",
  failureMessage: "Helpful message without giving away the answer.",
  referenceSolution: "(+ 1 2)",
};

export default challenge;
```

## Validation Strategies

Choose the strategy that best fits your koan's learning objective.

### eval-match

The simplest strategy. Evaluates the learner's code and compares the output:

```typescript
validation: {
  strategy: "eval-match",
  expected: "42",
  partial: false,  // Optional: true for substring match
}
```

:::tip[When to use eval-match]
Use this when the koan asks "make this evaluate to X". It works for numbers,
strings, lists, and any value that has a consistent printed representation.
:::

### sexp-structure

Checks the shape of the code itself, not the result:

```typescript
validation: {
  strategy: "sexp-structure",
  checks: [
    {
      description: "First element should be defun",
      path: [0],
      expectedForm: "defun",
    },
    {
      description: "Should have at least 3 levels of nesting",
      path: [],
      minDepth: 3,
    },
  ],
}
```

The `path` array navigates the s-expression tree using zero-based indices:
- `[0]` = first element (car)
- `[1]` = second element
- `[3, 0]` = first element of the fourth element

:::tip[When to use sexp-structure]
Use this when the exercise is about writing code with a particular shape, not
about producing a particular value. Examples: "write a `cond` expression",
"create a list nested at least 3 levels deep".
:::

### function-output

Tests a function the learner defines against multiple inputs:

```typescript
validation: {
  strategy: "function-output",
  testCases: [
    {
      description: "factorial of 0",
      input: "(factorial 0)",
      expected: "1",
    },
    {
      description: "factorial of 5",
      input: "(factorial 5)",
      expected: "120",
    },
  ],
  timeoutMs: 5000,  // Optional: default is set by the evaluator
}
```

:::tip[When to use function-output]
Use this when the koan asks the learner to define a function. Multiple test
cases ensure the function works generally, not just for one specific input.
:::

### composite

Combines multiple rules — useful for complex challenges:

```typescript
validation: {
  strategy: "composite",
  requireAll: true,  // true = ALL rules must pass, false = ANY rule passes
  rules: [
    {
      strategy: "sexp-structure",
      checks: [{ description: "Uses cond", path: [0], expectedForm: "cond" }],
    },
    {
      strategy: "function-output",
      testCases: [
        { description: "positive", input: "(classify 5)", expected: "positive" },
        { description: "negative", input: "(classify -3)", expected: "negative" },
      ],
    },
  ],
}
```

## Using Environments

The `environment` field loads a Lisp prelude before the learner's code. Use it
to define helper functions, structures, or packages the koan depends on:

```typescript
environment: `
(defstruct point x y)
(defun distance (p1 p2)
  (sqrt (+ (expt (- (point-x p2) (point-x p1)) 2)
           (expt (- (point-y p2) (point-y p1)) 2))))
`,
```

The `bindings` field adds global variables after the environment:

```typescript
bindings: `
(defvar *origin* (make-point :x 0 :y 0))
(defvar *target* (make-point :x 3 :y 4))
`,
```

:::caution
Keep environments minimal. The learner does not edit the environment, so
any complexity there is hidden complexity. Prefer teaching the learner to
write the code themselves rather than hiding it in the environment.
:::

## Registering the Koan

After creating the challenge file, add it to the category's `index.ts`:

```typescript
// content/challenges/01-sexp-duality/index.ts
export { default as challenge001 } from "./001-hello-lisp.ts";
export { default as challenge002 } from "./002-quoting.ts";
// ... add your new export here
export { default as challenge031 } from "./031-my-koan.ts";
```

If you are creating a new category, also add the category directory export to
`content/challenges/index.ts`.

## Writing Good Teaching Text

The `teachingText` is the most important part of a koan. Follow these
guidelines:

1. **Explain one concept.** Each koan teaches exactly one idea.
2. **Use concrete examples.** Show Lisp expressions and their results.
3. **Build on previous koans.** Reference concepts the learner has already
   encountered.
4. **Keep it short.** Three to five paragraphs is ideal. The koan is the
   exercise, not a textbook chapter.

## Writing Good Hints

Hints follow a progression from gentle to explicit:

| Hint # | Style                                    | Example                                        |
| ------ | ---------------------------------------- | ---------------------------------------------- |
| 1      | Conceptual nudge                         | "Think about what prefix notation means."      |
| 2      | Points to the specific operation         | "The `+` function adds its arguments."         |
| 3      | Nearly gives the answer                  | "2 + 3 = 5, so `(+ 2 3)` evaluates to `5`."   |

Always provide at least two hints. Three is ideal for intermediate and
advanced koans.

## Testing Your Koan

Run the challenge test suite to verify your koan's reference solution passes
its own validation:

```bash
bun run test:challenges
```

This test loads every challenge, evaluates its `referenceSolution` against
its `validation` rules, and reports any failures. Your koan should pass
before being merged.

## Checklist

Before submitting a new koan, verify:

- [ ] File name follows `{NNN}-{slug}.ts` convention
- [ ] `id` is unique across all challenges
- [ ] `order` is unique and sequential
- [ ] `categoryId` matches the parent directory
- [ ] Teaching text explains one concept clearly
- [ ] Starter code has `____` blanks
- [ ] Validation strategy is appropriate for the exercise
- [ ] Reference solution passes validation
- [ ] At least 2 hints are provided
- [ ] Success and failure messages are helpful
- [ ] Export is added to the category `index.ts`
- [ ] `bun run test:challenges` passes
