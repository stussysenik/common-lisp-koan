/**
 * Shared Type Definitions
 * =======================
 *
 * This barrel file re-exports all types from the shared package's type
 * modules. Consumers can import any type from "@lisp-koans/shared" without
 * needing to know which sub-module it lives in.
 *
 * Two modules are re-exported:
 *
 * - **challenge** — Domain types for challenges, categories, hints, and
 *   difficulty levels. These define the structure of koan content.
 *
 * - **validation** — Types for the four validation strategies (eval-match,
 *   sexp-structure, function-output, composite) and their results. These
 *   define how the platform checks learner solutions.
 */

export type {
  ChallengeDifficulty,
  Hint,
  Category,
  LispChallenge,
} from "./challenge.js";

export type {
  ValidationDetail,
  ValidationResult,
  EvalMatchValidation,
  SexpStructureValidation,
  SexpCheck,
  FunctionOutputValidation,
  LispTestCase,
  CompositeValidation,
  LispValidationRule,
} from "./validation.js";
