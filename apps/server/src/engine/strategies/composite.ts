/**
 * Composite Strategy — Combine multiple validation strategies
 *
 * Some challenges need to check BOTH the structure AND the output
 * of the learner's code. Composite validation runs multiple strategies
 * and combines their results.
 *
 * With requireAll: true → ALL rules must pass (AND logic)
 * With requireAll: false → ANY rule passing is enough (OR logic)
 */

import type {
  LispChallenge,
  CompositeValidation,
  ValidationResult,
  ValidationDetail,
} from "@lisp-koans/shared";
import type { ValidationEngine } from "../validator.ts";

export async function validateComposite(
  challenge: LispChallenge,
  code: string,
  rule: CompositeValidation,
  engine: ValidationEngine,
): Promise<ValidationResult> {
  const allDetails: ValidationDetail[] = [];
  const results: ValidationResult[] = [];

  // Run all sub-validations
  for (const subRule of rule.rules) {
    const virtualChallenge: LispChallenge = {
      ...challenge,
      validation: subRule,
    };
    const result = await engine.validate(virtualChallenge, code);
    results.push(result);
    if (result.details) {
      allDetails.push(...result.details);
    }
  }

  const passedCount = results.filter((r) => r.passed).length;

  if (rule.requireAll) {
    const allPassed = passedCount === results.length;
    return {
      passed: allPassed,
      message: allPassed
        ? "All checks passed!"
        : `${passedCount}/${results.length} checks passed. Keep going!`,
      details: allDetails,
    };
  } else {
    const anyPassed = passedCount > 0;
    return {
      passed: anyPassed,
      message: anyPassed
        ? "Check passed!"
        : "None of the checks passed yet.",
      details: allDetails,
    };
  }
}
