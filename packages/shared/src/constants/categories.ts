/**
 * Category Definitions for the Common Lisp Koan Platform
 * =======================================================
 *
 * These six categories form the learning progression of the platform.
 * They are ordered so that each category builds on concepts introduced
 * in the previous one:
 *
 * 1. **The Parenthesized World** — S-expressions are both data AND code.
 *    This is the fundamental insight of Lisp: the same notation `(+ 1 2)`
 *    is simultaneously a list of three elements and an instruction to add.
 *
 * 2. **Self-Labeling Data** — Keywords (`:name`, `:age`) and property
 *    lists let you create structured data without defining types. This
 *    category introduces plists and keyword arguments.
 *
 * 3. **Trees All the Way Down** — Lisp lists are built from cons cells,
 *    forming binary trees. Understanding `cons`, `car`, `cdr`, and
 *    nested structures unlocks the full power of list manipulation.
 *
 * 4. **Lists as Tables** — A list of plists is remarkably similar to a
 *    database table. This category teaches relational thinking: filtering,
 *    mapping, and reducing over structured data.
 *
 * 5. **Code that Writes Code** — Macros are Lisp's superpower. Because
 *    code is data (s-expressions), you can write functions that generate
 *    code at compile time. This category introduces `defmacro` and
 *    backquote/unquote.
 *
 * 6. **The Immutable Way** — Functional programming patterns in Lisp:
 *    non-destructive updates, persistent data structures, and the
 *    discipline of avoiding mutation.
 *
 * The `as const` assertion ensures TypeScript treats this array as a
 * readonly tuple of literal types, enabling precise type inference
 * downstream.
 */

import type { Category } from "../types/index.js";

/**
 * All categories in learning progression order.
 *
 * This is the authoritative source of category data. The backend seeds
 * the database from this array, and the frontend uses it for display
 * order and metadata.
 */
export const CATEGORIES: readonly Category[] = [
  {
    id: "sexp-duality",
    title: "The Parenthesized World",
    description: "S-expressions are both data AND code",
    order: 1,
    icon: "\u{1F300}",
    difficulty: "beginner",
  },
  {
    id: "keywords-data",
    title: "Self-Labeling Data",
    description: "Keywords and structured data patterns",
    order: 2,
    icon: "\u{1F3F7}\uFE0F",
    difficulty: "elementary",
  },
  {
    id: "tree-syntax",
    title: "Trees All the Way Down",
    description: "Cons cells, nesting, and tree traversal",
    order: 3,
    icon: "\u{1F333}",
    difficulty: "intermediate",
  },
  {
    id: "relational-modeling",
    title: "Lists as Tables",
    description: "Relational thinking with lists of plists",
    order: 4,
    icon: "\u{1F4CA}",
    difficulty: "intermediate",
  },
  {
    id: "macros-codegen",
    title: "Code that Writes Code",
    description: "Macros and code generation",
    order: 5,
    icon: "\u{2699}\uFE0F",
    difficulty: "advanced",
  },
  {
    id: "immutability",
    title: "The Immutable Way",
    description: "Functional updates and persistent data",
    order: 6,
    icon: "\u{1F48E}",
    difficulty: "advanced",
  },
] as const;

/**
 * Lookup a category by its unique ID.
 *
 * Returns `undefined` if no category matches, which is useful for
 * defensive coding when the ID comes from user input or a database.
 *
 * @param id - The category slug, e.g. "sexp-duality"
 * @returns The matching Category or undefined
 */
export function getCategoryById(id: string): Category | undefined {
  return CATEGORIES.find((cat) => cat.id === id);
}

/**
 * Get the total number of categories.
 *
 * Useful for progress displays like "Category 3 of 6".
 */
export const TOTAL_CATEGORIES = CATEGORIES.length;
