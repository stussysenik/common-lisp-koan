/**
 * Validation Engine — The brain of the Common Lisp Koans platform
 *
 * When a learner submits code, it arrives here. The validation engine:
 *   1. Reads the challenge definition to know what to check
 *   2. Picks the right validation "strategy" for this challenge type
 *   3. Runs the strategy and collects the result
 *   4. Returns a pass/fail with educational feedback
 *
 * Strategy Pattern — Different challenges need different checking:
 *   - eval-match: Execute Lisp code, compare printed representation
 *   - sexp-structure: Parse s-expressions, check tree shape
 *   - function-output: Run function with test inputs, check outputs
 *   - composite: Combine multiple strategies (AND/OR)
 */

import type { LispChallenge, LispValidationRule, ValidationResult } from "@lisp-koans/shared";
import { validateEvalMatch } from "./strategies/eval-match.ts";
import { validateSexpStructure } from "./strategies/sexp-structure.ts";
import { validateFunctionOutput } from "./strategies/function-output.ts";
import { validateComposite } from "./strategies/composite.ts";
import { humanizeError } from "./error-humanizer.ts";

export class ValidationEngine {
  async validate(challenge: LispChallenge, code: string): Promise<ValidationResult> {
    try {
      return await this.runStrategy(challenge, code);
    } catch (error) {
      return {
        passed: false,
        message: humanizeError(error),
        details: [],
      };
    }
  }

  private async runStrategy(
    challenge: LispChallenge,
    code: string,
  ): Promise<ValidationResult> {
    const rule = challenge.validation;

    switch (rule.strategy) {
      case "eval-match":
        return validateEvalMatch(code, rule, challenge.environment, challenge.bindings);

      case "sexp-structure":
        return validateSexpStructure(code, rule);

      case "function-output":
        return validateFunctionOutput(code, rule, challenge.environment, challenge.bindings);

      case "composite":
        return await validateComposite(challenge, code, rule, this);

      default: {
        const _exhaustiveCheck: never = rule;
        return {
          passed: false,
          message: `Unknown validation strategy: "${(rule as LispValidationRule).strategy}".`,
        };
      }
    }
  }
}
