/**
 * Challenge Utility Functions
 * ===========================
 *
 * Helper functions for managing challenge progression, unlock logic,
 * and category progress tracking. These are pure functions with no
 * side effects — they take data in and return results, making them
 * easy to test and safe to use in both server and client code.
 *
 * **Progression Model:**
 * Challenges are ordered globally (1, 2, 3, ...). A challenge is unlocked
 * when the previous challenge in the sequence has been completed. The very
 * first challenge (order 1) is always unlocked. This creates a linear
 * progression that ensures learners build on prior knowledge.
 *
 * **Status Model:**
 * Each challenge is in one of four states:
 * - `completed` — The learner has already solved it
 * - `current`   — The learner is actively working on it
 * - `available` — Unlocked but not yet attempted
 * - `locked`    — Not yet unlocked (prerequisite not completed)
 */

// ---------------------------------------------------------------------------
// Unlock Logic
// ---------------------------------------------------------------------------

/**
 * Determines whether a challenge is unlocked based on the learner's
 * completed challenges.
 *
 * A challenge is unlocked if:
 * 1. Its order is 1 (the very first challenge is always available), OR
 * 2. The challenge with `order - 1` has been completed
 *
 * This implements a strictly linear progression. Every learner must
 * complete challenges in order, ensuring they build foundational
 * understanding before tackling harder material.
 *
 * @param challengeOrder - The global order number of the challenge to check
 * @param completedOrders - Array of order numbers the learner has completed
 * @returns true if the challenge is unlocked and available to attempt
 *
 * @example
 * ```typescript
 * // Challenge 1 is always unlocked
 * isUnlocked(1, []);         // => true
 *
 * // Challenge 2 unlocks after completing challenge 1
 * isUnlocked(2, [1]);        // => true
 * isUnlocked(2, []);         // => false
 *
 * // Challenge 5 unlocks after completing challenge 4
 * isUnlocked(5, [1, 2, 3, 4]); // => true
 * isUnlocked(5, [1, 2, 3]);    // => false
 * ```
 */
export function isUnlocked(
  challengeOrder: number,
  completedOrders: number[],
): boolean {
  // The first challenge is always unlocked — everyone starts here.
  if (challengeOrder === 1) {
    return true;
  }

  // A challenge unlocks when the immediately preceding one is completed.
  // We use `includes` for a simple O(n) check. For large arrays, a Set
  // would be more efficient, but koan platforms typically have < 100
  // challenges, so clarity wins over optimization here.
  return completedOrders.includes(challengeOrder - 1);
}

// ---------------------------------------------------------------------------
// Status Logic
// ---------------------------------------------------------------------------

/**
 * Determines the display status of a challenge.
 *
 * The status drives the UI presentation:
 * - `"completed"` — Shown with a checkmark; the learner solved it
 * - `"current"`   — Highlighted; the learner is working on it right now
 * - `"available"` — Clickable; the learner can start it
 * - `"locked"`    — Grayed out; prerequisite not met
 *
 * Note: This function does NOT check unlock logic — it relies on the
 * caller to only pass challenges that make sense in context. The `locked`
 * status is a fallback for challenges that are neither completed, current,
 * nor explicitly available.
 *
 * @param challengeId - The unique ID of the challenge to check
 * @param completedIds - Array of challenge IDs the learner has completed
 * @param currentId - The ID of the challenge the learner is currently on
 * @returns The status string for UI rendering
 *
 * @example
 * ```typescript
 * getStatus("ch-1", ["ch-1", "ch-2"], "ch-3");
 * // => "completed"
 *
 * getStatus("ch-3", ["ch-1", "ch-2"], "ch-3");
 * // => "current"
 *
 * getStatus("ch-4", ["ch-1", "ch-2"], "ch-3");
 * // => "locked"
 * ```
 */
export function getStatus(
  challengeId: string,
  completedIds: string[],
  currentId?: string,
): "locked" | "current" | "completed" | "available" {
  // Already solved — show the victory state
  if (completedIds.includes(challengeId)) {
    return "completed";
  }

  // Actively being worked on — highlight it
  if (currentId !== undefined && challengeId === currentId) {
    return "current";
  }

  // Not completed, not current — it's locked by default.
  // The caller can layer unlock logic on top if needed to distinguish
  // "available" from "locked", but this function uses a simple model:
  // if it's not completed and not current, it's locked.
  return "locked";
}

// ---------------------------------------------------------------------------
// Category Progress
// ---------------------------------------------------------------------------

/**
 * Calculates progress within a specific category.
 *
 * Returns the total number of challenges in the category, how many are
 * completed, and a percentage (0-100). This powers progress bars and
 * category completion badges in the UI.
 *
 * The percentage is floored to avoid showing "100%" when not all
 * challenges are done (e.g. 2/3 = 66%, not 67%).
 *
 * @param categoryId - The category to calculate progress for
 * @param challenges - All challenges (we filter by categoryId)
 * @param completedIds - Array of challenge IDs the learner has completed
 * @returns An object with total, completed count, and percentage
 *
 * @example
 * ```typescript
 * const challenges = [
 *   { id: "ch-1", categoryId: "sexp-duality" },
 *   { id: "ch-2", categoryId: "sexp-duality" },
 *   { id: "ch-3", categoryId: "sexp-duality" },
 *   { id: "ch-4", categoryId: "keywords-data" },
 * ];
 *
 * getCategoryProgress("sexp-duality", challenges, ["ch-1", "ch-2"]);
 * // => { total: 3, completed: 2, percentage: 66 }
 *
 * getCategoryProgress("keywords-data", challenges, []);
 * // => { total: 1, completed: 0, percentage: 0 }
 * ```
 */
export function getCategoryProgress(
  categoryId: string,
  challenges: { categoryId: string; id: string }[],
  completedIds: string[],
): { total: number; completed: number; percentage: number } {
  // Filter to only challenges in this category
  const categoryChallenges = challenges.filter(
    (ch) => ch.categoryId === categoryId,
  );

  const total = categoryChallenges.length;

  // Count how many of the category's challenges are in the completed set.
  // Using a Set for completedIds would be O(1) per lookup, but for the
  // small number of challenges in a koan platform, the clarity of
  // `includes` is preferred.
  const completed = categoryChallenges.filter((ch) =>
    completedIds.includes(ch.id),
  ).length;

  // Floor the percentage to avoid misleading "100%" displays.
  // When total is 0 (empty category), percentage is 0 to avoid division by zero.
  const percentage = total > 0 ? Math.floor((completed / total) * 100) : 0;

  return { total, completed, percentage };
}
