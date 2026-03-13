/**
 * Lisp Validation Types
 * =====================
 *
 * These types define how the platform checks whether a learner's Lisp code
 * is correct. There are four validation strategies, each suited to different
 * kinds of challenges:
 *
 * 1. **eval-match** — The simplest strategy. Evaluate the code in SBCL and
 *    compare the printed representation of the result against an expected
 *    string. Good for challenges like "make this evaluate to 42".
 *
 * 2. **sexp-structure** — Checks the *shape* of the code itself, not just
 *    its result. Useful when you want to ensure the learner wrote a proper
 *    nested list, used the right special form, etc.
 *
 * 3. **function-output** — Runs the learner's code (which should define a
 *    function) against multiple test cases. This is the strategy for
 *    challenges like "write a function that reverses a list".
 *
 * 4. **composite** — Combines multiple validation rules. Useful for complex
 *    challenges where you want to check both the structure and the output,
 *    or require multiple test scenarios to all pass.
 *
 * Each strategy produces a `ValidationResult` with a boolean `passed` flag,
 * a human-readable `message`, and optional `details` for granular feedback.
 */

// ---------------------------------------------------------------------------
// Validation Results (output of running validation)
// ---------------------------------------------------------------------------

/**
 * A single detail line within a validation result.
 *
 * When a validation rule checks multiple things (e.g. multiple test cases),
 * each check produces one `ValidationDetail`. This lets the UI show a
 * checklist of what passed and what failed.
 */
export interface ValidationDetail {
  /** Human-readable label for this check, e.g. "Test case: (reverse '(1 2 3))". */
  label: string;

  /** Whether this individual check passed. */
  passed: boolean;

  /**
   * The expected value (as a string) if applicable.
   * Shown in diff views to help the learner understand what went wrong.
   */
  expected?: string;

  /**
   * The actual value (as a string) produced by the learner's code.
   * Compared against `expected` in the UI.
   */
  actual?: string;
}

/**
 * The result of running a validation rule against the learner's code.
 *
 * This is the value returned by the evaluator after checking the code.
 * The UI uses this to show success/failure and detailed feedback.
 */
export interface ValidationResult {
  /** Whether the learner's code passed all checks in this validation. */
  passed: boolean;

  /**
   * A human-readable summary message.
   * On success: explains what was correct.
   * On failure: explains what went wrong without giving away the answer.
   */
  message: string;

  /**
   * Optional list of individual check results.
   * Present when the validation has multiple sub-checks (test cases,
   * structural checks, composite rules, etc.).
   */
  details?: ValidationDetail[];
}

// ---------------------------------------------------------------------------
// Validation Strategies (input — how to check the code)
// ---------------------------------------------------------------------------

/**
 * **Eval-Match Validation**
 *
 * The simplest validation strategy. Evaluates the learner's code in SBCL
 * and compares the printed representation of the result against an expected
 * string.
 *
 * How it works:
 * 1. The evaluator runs the learner's code in SBCL
 * 2. The result is printed using `PRINC` (or `PRIN1` for precise matching)
 * 3. The printed string is compared against `expected`
 *
 * If `partial` is true, the check passes as long as the expected string
 * appears *somewhere* in the output (useful for checking that a value is
 * part of a larger result).
 *
 * Example: For the challenge "make this evaluate to 42",
 * ```
 * { strategy: "eval-match", expected: "42" }
 * ```
 */
export interface EvalMatchValidation {
  strategy: "eval-match";

  /**
   * The expected printed representation from SBCL.
   *
   * This is compared against the string output of evaluating the learner's
   * code. For numbers it might be "42", for lists "(1 2 3)", for strings
   * "\"hello\"", etc.
   */
  expected: string;

  /**
   * If true, the validation passes when `expected` appears as a substring
   * of the actual output, rather than requiring an exact match.
   *
   * Useful for challenges where the output includes extra information
   * (e.g. SBCL may print warnings alongside the result).
   */
  partial?: boolean;
}

/**
 * **S-expression Structure Validation**
 *
 * Checks the *structure* of the learner's code rather than its evaluated
 * result. This strategy parses the code as an s-expression tree and runs
 * a series of structural checks against it.
 *
 * This is useful when the exercise is about writing code with a particular
 * shape — e.g. "write a nested list at least 3 levels deep" or "use the
 * `cond` special form".
 *
 * Each check in the `checks` array is evaluated independently, and the
 * validation passes only if ALL checks pass.
 */
export interface SexpStructureValidation {
  strategy: "sexp-structure";

  /** The list of structural checks to run against the parsed s-expression. */
  checks: SexpCheck[];
}

/**
 * A single structural check on a parsed s-expression tree.
 *
 * The s-expression is treated as a tree of nested lists. The `path` field
 * navigates into the tree using zero-based indices:
 * - `[0]` is the first element (car)
 * - `[1]` is the second element
 * - `[0, 0]` is the first element of the first element (nested)
 *
 * Example: For the s-expression `(defun square (x) (* x x))`:
 * - path `[0]` reaches `defun`
 * - path `[1]` reaches `square`
 * - path `[3]` reaches `(* x x)`
 * - path `[3, 0]` reaches `*`
 */
export interface SexpCheck {
  /** Human-readable description of what this check verifies. */
  description: string;

  /**
   * Zero-based index path into the s-expression tree.
   *
   * Each number selects the Nth child at that level of nesting.
   * An empty array (or omitted) checks the root expression itself.
   */
  path?: number[];

  /**
   * Expected s-expression at the path location, as a string.
   *
   * The actual form at the path is printed and compared against this string.
   * Example: "defun", "(* x x)", ":keyword"
   */
  expectedForm?: string;

  /**
   * Minimum nesting depth at the given path.
   *
   * Useful for challenges that require the learner to write deeply nested
   * structures. A depth of 1 means a flat list, 2 means at least one
   * nested list, etc.
   */
  minDepth?: number;

  /**
   * If true, asserts that something exists at the path.
   * If false, asserts that the path does NOT exist (the list is shorter).
   * Defaults to true if omitted.
   */
  shouldExist?: boolean;
}

/**
 * **Function Output Validation**
 *
 * Tests the learner's code by calling a function it defines with various
 * inputs and checking the outputs. This is the strategy for challenges
 * like "define a function called `factorial` that computes n!".
 *
 * The evaluator:
 * 1. Loads the environment prelude and bindings
 * 2. Evaluates the learner's code (which should define a function)
 * 3. For each test case, evaluates the `input` expression and compares
 *    the result against `expected`
 *
 * A timeout prevents infinite loops from hanging the evaluator.
 */
export interface FunctionOutputValidation {
  strategy: "function-output";

  /**
   * The test cases to run against the learner's function.
   * ALL test cases must pass for the validation to succeed.
   */
  testCases: LispTestCase[];

  /**
   * Maximum time in milliseconds for ALL test cases combined.
   *
   * If the learner's code takes longer than this (e.g. infinite recursion),
   * the validation fails with a timeout error. Defaults to a sensible
   * value set by the evaluator if omitted.
   */
  timeoutMs?: number;
}

/**
 * A single test case for function output validation.
 *
 * Each test case provides a Lisp expression to evaluate (which typically
 * calls the function the learner defined) and the expected output.
 *
 * Example:
 * ```
 * {
 *   description: "factorial of 5",
 *   input: "(factorial 5)",
 *   expected: "120"
 * }
 * ```
 */
export interface LispTestCase {
  /** Human-readable description of what this test checks. */
  description: string;

  /**
   * A Lisp expression to evaluate after the learner's code is loaded.
   * Typically a function call like `(my-function arg1 arg2)`.
   */
  input: string;

  /**
   * The expected printed representation of the result.
   * Compared against the actual SBCL output of evaluating `input`.
   */
  expected: string;
}

/**
 * **Composite Validation**
 *
 * Combines multiple validation rules into one. This lets a challenge
 * require, for example, BOTH a structural check (the code uses `cond`)
 * AND a function output check (the function returns correct results).
 *
 * The `requireAll` flag controls whether ALL rules must pass or ANY
 * rule passing is sufficient. Most challenges use `requireAll: true`.
 */
export interface CompositeValidation {
  strategy: "composite";

  /** The list of validation rules to combine. */
  rules: LispValidationRule[];

  /**
   * If true, ALL rules must pass for the composite to pass.
   * If false, ANY single rule passing is sufficient.
   *
   * Most challenges should use `true` — the `false` option exists for
   * cases where multiple valid approaches exist and any one is acceptable.
   */
  requireAll: boolean;
}

// ---------------------------------------------------------------------------
// Union Type
// ---------------------------------------------------------------------------

/**
 * A validation rule for a Lisp koan challenge.
 *
 * This is a discriminated union — use the `strategy` field to determine
 * which type of validation it is:
 *
 * ```typescript
 * switch (rule.strategy) {
 *   case "eval-match":       // rule is EvalMatchValidation
 *   case "sexp-structure":   // rule is SexpStructureValidation
 *   case "function-output":  // rule is FunctionOutputValidation
 *   case "composite":        // rule is CompositeValidation
 * }
 * ```
 */
export type LispValidationRule =
  | EvalMatchValidation
  | SexpStructureValidation
  | FunctionOutputValidation
  | CompositeValidation;
