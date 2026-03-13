/**
 * Eval Match Strategy — Execute Lisp and compare printed representation
 *
 * The most common strategy: run the learner's Lisp code via SBCL,
 * capture the result, and compare it to the expected string.
 *
 * Example: learner writes (+ 2 3), SBCL returns "5", expected is "5" → pass
 */

import type { EvalMatchValidation, ValidationResult, ValidationDetail } from "@lisp-koans/shared";
import { executeLisp } from "../lisp-executor.ts";

export async function validateEvalMatch(
  code: string,
  rule: EvalMatchValidation,
  environment?: string,
  bindings?: string,
): Promise<ValidationResult> {
  const details: ValidationDetail[] = [];

  // Execute the learner's code
  const result = await executeLisp(code, environment, bindings);

  if (!result.success) {
    return {
      passed: false,
      message: result.error ?? "Code execution failed.",
      details: [{
        label: "Execution",
        passed: false,
        expected: "Successful execution",
        actual: result.error ?? "Unknown error",
      }],
    };
  }

  // Compare result
  const expected = rule.expected.trim();
  const actual = result.result.trim();

  if (rule.partial) {
    // Partial match: actual must CONTAIN the expected string
    const passed = actual.includes(expected);
    details.push({
      label: "Result contains expected value",
      passed,
      expected,
      actual,
    });
    return {
      passed,
      message: passed
        ? "Your code produced the correct result!"
        : `Expected the result to contain "${expected}" but got "${actual}".`,
      details,
    };
  }

  // Exact match (case-insensitive for Lisp symbols)
  const passed = actual.toUpperCase() === expected.toUpperCase();
  details.push({
    label: "Result matches expected",
    passed,
    expected,
    actual,
  });

  return {
    passed,
    message: passed
      ? "Your code produced the correct result!"
      : `Expected "${expected}" but your code returned "${actual}".`,
    details,
  };
}
