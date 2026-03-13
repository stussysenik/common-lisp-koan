/**
 * Function Output Strategy — Run learner's function with test cases
 *
 * The learner defines a function, and we test it with predefined inputs.
 * Each test case specifies an input expression and expected output.
 *
 * Example: learner writes (defun double (x) (* x 2))
 *   → test: input "(double 5)", expected "10"
 */

import type { FunctionOutputValidation, ValidationResult, ValidationDetail } from "@lisp-koans/shared";
import { executeLisp } from "../lisp-executor.ts";

export async function validateFunctionOutput(
  code: string,
  rule: FunctionOutputValidation,
  environment?: string,
  bindings?: string,
): Promise<ValidationResult> {
  const details: ValidationDetail[] = [];
  let allPassed = true;
  const timeoutMs = rule.timeoutMs ?? 5000;

  for (const testCase of rule.testCases) {
    // Execute: define the function, then call it with the test input
    const fullCode = `${code}\n${testCase.input}`;
    const result = await executeLisp(fullCode, environment, bindings, timeoutMs);

    if (!result.success) {
      allPassed = false;
      details.push({
        label: testCase.description,
        passed: false,
        expected: testCase.expected,
        actual: result.error ?? "Execution failed",
      });
      continue;
    }

    const actual = result.result.trim();
    const expected = testCase.expected.trim();
    const passed = actual.toUpperCase() === expected.toUpperCase();

    if (!passed) allPassed = false;

    details.push({
      label: testCase.description,
      passed,
      expected,
      actual,
    });
  }

  return {
    passed: allPassed,
    message: allPassed
      ? "All test cases passed!"
      : "Some test cases failed. Check the details below.",
    details,
  };
}
