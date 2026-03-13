/**
 * Challenge and Category Types for the Common Lisp Koan Platform
 * ==============================================================
 *
 * These types define the core domain model for Lisp koans. A "koan" is a
 * small coding exercise where the learner fills in blanks (____) within
 * Lisp s-expressions. The platform evaluates the learner's code using
 * SBCL (Steel Bank Common Lisp) and checks the result against validation
 * rules.
 *
 * Key Lisp-specific adaptations from the original graphql-koans model:
 *
 * - `environment` replaces `schema`: Instead of a GraphQL schema string,
 *   this field holds a Lisp "prelude" — code that gets loaded before the
 *   learner's code runs. It might define helper functions, structs, or
 *   set up packages.
 *
 * - `bindings` replaces `mockData`: Instead of JSON mock data, this field
 *   holds `defvar` / `defparameter` forms that bind global variables the
 *   learner's code can reference.
 *
 * - `starterCode` is a single string of Lisp code with ____ blanks the
 *   learner must fill in. In Lisp the blank represents any valid
 *   s-expression — a symbol, a number, a list, a keyword, etc.
 */

import type { LispValidationRule } from "./validation.js";

// ---------------------------------------------------------------------------
// Difficulty
// ---------------------------------------------------------------------------

/**
 * Challenge difficulty levels, ordered from easiest to hardest.
 *
 * - **beginner**: First encounter with a concept. Blanks are single atoms
 *   (numbers, keywords, symbols).
 * - **elementary**: Requires filling in small s-expressions (1-3 elements).
 * - **intermediate**: Multi-part blanks; the learner must understand nesting
 *   or compose several forms together.
 * - **advanced**: Requires writing non-trivial Lisp — recursive functions,
 *   macros, or multi-step transformations.
 */
export type ChallengeDifficulty =
  | "beginner"
  | "elementary"
  | "intermediate"
  | "advanced";

// ---------------------------------------------------------------------------
// Hint
// ---------------------------------------------------------------------------

/**
 * A progressive hint that can be revealed by the learner.
 *
 * Hints are ordered so the first one is the gentlest nudge and the last
 * one is the most explicit. This Socratic approach mirrors the koan
 * tradition — the learner is guided toward insight rather than given
 * the answer outright.
 */
export interface Hint {
  /** Display order (1-based). Lower numbers are shown first. */
  order: number;

  /** The hint text, which may include Lisp code snippets in backticks. */
  text: string;
}

// ---------------------------------------------------------------------------
// Category
// ---------------------------------------------------------------------------

/**
 * A category groups related challenges into a thematic unit.
 *
 * Categories are presented in order and represent a learning progression.
 * For example, "The Parenthesized World" introduces s-expressions before
 * "Trees All the Way Down" explores nested cons cells.
 */
export interface Category {
  /** Unique slug identifier, e.g. "sexp-duality". */
  id: string;

  /** Human-readable title shown in the UI. */
  title: string;

  /** Short description explaining the category's theme. */
  description: string;

  /**
   * Display and progression order (1-based).
   * Categories with lower order numbers appear first.
   */
  order: number;

  /** Emoji icon used as a visual marker in the UI. */
  icon: string;

  /**
   * The general difficulty level of challenges in this category.
   * Individual challenges may vary, but this sets expectations.
   */
  difficulty: ChallengeDifficulty;
}

// ---------------------------------------------------------------------------
// LispChallenge
// ---------------------------------------------------------------------------

/**
 * A single Lisp koan challenge.
 *
 * The learner sees `starterCode` with ____ blanks and must fill them in
 * so that the code, when evaluated by SBCL, satisfies the `validation`
 * rules. The platform wraps the learner's code with the `environment`
 * prelude and `bindings` before sending it to the evaluator.
 *
 * **Lifecycle of a challenge evaluation:**
 * 1. The `environment` prelude is loaded (defines helpers, packages, etc.)
 * 2. The `bindings` are evaluated (sets up global variables via defvar)
 * 3. The learner's completed code is evaluated
 * 4. The result is checked against `validation` rules
 * 5. A `successMessage` or `failureMessage` is shown
 */
export interface LispChallenge {
  /** Unique identifier for this challenge. */
  id: string;

  /** Human-readable title, e.g. "Your First S-Expression". */
  title: string;

  /** The category this challenge belongs to. References Category.id. */
  categoryId: string;

  /**
   * Global ordering across all challenges (1-based).
   * Determines unlock progression — challenge N+1 unlocks when N is completed.
   */
  order: number;

  /** Difficulty level for this specific challenge. */
  difficulty: ChallengeDifficulty;

  /**
   * Educational text shown before the coding area.
   *
   * This is the "teaching" part of the koan — it explains the Lisp concept
   * the challenge is about. May include Markdown formatting and code blocks.
   */
  teachingText: string;

  /**
   * Concise description of what the learner needs to do.
   *
   * Example: "Fill in the blank so the expression evaluates to 42."
   */
  taskDescription: string;

  /**
   * Lisp prelude code evaluated before the learner's code.
   *
   * This replaces the `schema` field from graphql-koans. It sets up the
   * environment — defining helper functions, importing packages, creating
   * structures, etc. The learner does NOT see or edit this code directly,
   * though it may be shown for reference.
   *
   * Example:
   * ```lisp
   * (defstruct point x y)
   * (defun distance (p1 p2) ...)
   * ```
   */
  environment: string;

  /**
   * Global variable bindings evaluated after the environment.
   *
   * This replaces the `mockData` field from graphql-koans. Instead of JSON,
   * it holds `defvar` or `defparameter` forms that create variables the
   * learner's code can reference.
   *
   * Example:
   * ```lisp
   * (defvar *origin* (make-point :x 0 :y 0))
   * (defvar *unit* (make-point :x 1 :y 1))
   * ```
   */
  bindings: string;

  /**
   * The Lisp code the learner starts with, containing ____ blanks.
   *
   * Each ____ represents a place where the learner must fill in a valid
   * Lisp expression. The blanks can represent anything — an atom, a list,
   * a function call, a keyword argument, etc.
   *
   * Example:
   * ```lisp
   * ;; Fill in the blank so this evaluates to 42
   * (+ ____ 40)
   * ```
   */
  starterCode: string;

  /**
   * Validation rules that determine whether the learner's code is correct.
   *
   * This can be a simple eval-match (does the result equal X?), a structural
   * check (does the s-expression have the right shape?), a function output
   * test (does the function produce correct outputs for given inputs?), or
   * a composite of multiple rules.
   */
  validation: LispValidationRule;

  /**
   * Progressive hints, ordered from gentle nudge to near-solution.
   * The learner can choose to reveal hints one at a time.
   */
  hints: Hint[];

  /**
   * Message shown when the learner's code passes validation.
   * Should be encouraging and may include a brief explanation of WHY
   * the solution works, reinforcing the Lisp concept.
   */
  successMessage: string;

  /**
   * Message shown when the learner's code fails validation.
   * Should be helpful without giving away the answer. May suggest
   * what to look at or which hint to try next.
   */
  failureMessage: string;

  /**
   * The canonical correct solution for reference.
   *
   * This is never shown to the learner during normal flow — it exists
   * for content authors and for the "reveal solution" escape hatch.
   * It is the starterCode with all ____ blanks correctly filled in.
   */
  referenceSolution: string;
}
