/**
 * @lisp-koans/shared — Shared Package Entry Point
 * ================================================
 *
 * This is the main entry point for the shared package. It re-exports
 * everything from three sub-modules:
 *
 * - **types** — TypeScript interfaces and type aliases for challenges,
 *   categories, validation rules, and results.
 *
 * - **constants** — Static data like the category definitions array
 *   and related lookup helpers.
 *
 * - **utils** — Pure helper functions for challenge unlock logic,
 *   status determination, and progress calculation.
 *
 * Consumers import from "@lisp-koans/shared" and get access to all
 * exports without needing to know the internal module structure:
 *
 * ```typescript
 * import type { LispChallenge, LispValidationRule } from "@lisp-koans/shared";
 * import { CATEGORIES, isUnlocked, getCategoryProgress } from "@lisp-koans/shared";
 * ```
 */

// Types (re-exported as type-only to ensure they are erased at runtime)
export type {
  ChallengeDifficulty,
  Hint,
  Category,
  LispChallenge,
  ValidationDetail,
  ValidationResult,
  EvalMatchValidation,
  SexpStructureValidation,
  SexpCheck,
  FunctionOutputValidation,
  LispTestCase,
  CompositeValidation,
  LispValidationRule,
} from "./types/index.js";

// Constants (runtime values)
export { CATEGORIES, getCategoryById, TOTAL_CATEGORIES } from "./constants/index.js";

// Utility functions (runtime values)
export { isUnlocked, getStatus, getCategoryProgress } from "./utils/index.js";
