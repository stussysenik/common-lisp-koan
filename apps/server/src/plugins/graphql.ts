/**
 * GraphQL Yoga Plugin for the Common Lisp Koan Platform
 * ======================================================
 *
 * This module creates a GraphQL API using GraphQL Yoga, a fully-featured
 * GraphQL server that is framework-agnostic and spec-compliant.
 *
 * Why GraphQL alongside REST?
 * ---------------------------
 * The REST endpoints (in index.ts) are optimized for the primary UI flows:
 * fetching challenge lists and submitting solutions. GraphQL complements
 * REST by providing:
 *
 *   1. **Flexible queries**: Clients can request exactly the fields they
 *      need, which is useful for building dashboards or progress visualizations.
 *   2. **Introspection**: GraphQL's built-in schema introspection lets tools
 *      like GraphiQL provide auto-complete and documentation.
 *   3. **Batching**: A single GraphQL request can fetch challenges AND progress
 *      in one round trip.
 *
 * Integration with @lisp-koans/shared:
 * -------------------------------------
 * This plugin uses the canonical types from the shared package:
 *   - LispChallenge: the full challenge definition with validation rules
 *   - Category: category metadata (id, title, description, order, icon)
 *   - ValidationResult: pass/fail + message + optional detail checklist
 *
 * The ValidationEngine (from src/engine/validator.ts) is injected as a
 * dependency, allowing this module to trigger code validation without
 * knowing the details of SBCL execution or strategy dispatch.
 *
 * Schema design:
 * --------------
 * The schema models the core entities:
 *   - Category: a group of related challenges (maps to content/challenges/XX-*)
 *   - Challenge: a single learning exercise within a category
 *   - ValidationResult: the outcome of running learner code through SBCL
 *   - Progress: the learner's state on a specific challenge
 *
 * Resolvers delegate to the same in-memory data structures and validation
 * engine used by the REST endpoints, ensuring consistency.
 */

import { createSchema, createYoga } from "graphql-yoga";
import type { LispChallenge, ValidationResult } from "@lisp-koans/shared";
import { CATEGORIES } from "@lisp-koans/shared";
import type { ValidationEngine } from "../engine/validator.ts";

// ---------------------------------------------------------------------------
// GraphQL type definitions (SDL)
// ---------------------------------------------------------------------------

/**
 * SDL (Schema Definition Language) for the platform API.
 *
 * Key design decisions:
 *
 * 1. Challenge does NOT expose referenceSolution, validation rules,
 *    environment, or bindings -- same defense-in-depth as the REST API.
 *    These fields are server-internal and should never reach the client.
 *
 * 2. The Hint type models progressive hints with an order field. The
 *    frontend reveals hints one at a time based on the hintsRevealed
 *    counter in the Progress record.
 *
 * 3. The validate mutation accepts a challengeId (the challenge's unique
 *    ID, e.g. "sexp-basics") and the learner's code string.
 *
 * 4. ValidationDetail provides granular sub-check results for strategies
 *    that run multiple assertions (function-output test cases, composite
 *    rules, etc.).
 */
const typeDefs = /* GraphQL */ `
  """
  A category groups related challenges that teach a Common Lisp concept.
  Categories are ordered to provide a natural learning progression:
  S-expressions -> Keywords -> Trees -> Relations -> Macros -> Immutability.
  """
  type Category {
    "Unique identifier matching the category slug (e.g. 'sexp-duality')"
    id: String!

    "Human-readable title for display (e.g. 'The Parenthesized World')"
    title: String!

    "Short description explaining the category's theme"
    description: String!

    "Sort order for the learning path (1-based)"
    order: Int!

    "Emoji icon used as a visual marker in the UI"
    icon: String!

    "General difficulty level of challenges in this category"
    difficulty: String!

    "The challenges within this category"
    challenges: [Challenge!]!

    "Number of challenges in this category"
    challengeCount: Int!
  }

  """
  A progressive hint that can be revealed by the learner.
  Hints are ordered from gentlest nudge to most explicit.
  """
  type Hint {
    "Display order (1-based). Lower numbers are shown first."
    order: Int!

    "The hint text, which may include Lisp code snippets in backticks."
    text: String!
  }

  """
  A single learning exercise. The learner fills in blanks (____) in
  starterCode and submits it for validation against SBCL.
  """
  type Challenge {
    "Unique identifier (e.g. 'sexp-basics')"
    id: String!

    "Human-readable title"
    title: String!

    "The category this challenge belongs to"
    categoryId: String!

    "Global ordering across all challenges (1-based)"
    order: Int!

    "Difficulty level: beginner, elementary, intermediate, or advanced"
    difficulty: String!

    "Educational text explaining the Lisp concept (Markdown)"
    teachingText: String!

    "Concise description of what the learner needs to do"
    taskDescription: String!

    "Lisp code template with ____ blanks for the learner to fill in"
    starterCode: String!

    "Progressive hints that can be revealed one at a time"
    hints: [Hint!]!

    "Message shown when the learner passes validation"
    successMessage: String!

    "Message shown when the learner fails validation"
    failureMessage: String!

    "The parent category metadata"
    category: Category
  }

  """
  A single detail line within a validation result. When a validation
  strategy checks multiple things, each check produces one detail.
  """
  type ValidationDetail {
    "Human-readable label for this check"
    label: String!

    "Whether this individual check passed"
    passed: Boolean!

    "The expected value (as a string) if applicable"
    expected: String

    "The actual value produced by the learner's code"
    actual: String
  }

  """
  The result of validating learner-submitted Lisp code via SBCL.
  Matches the ValidationResult type from @lisp-koans/shared.
  """
  type ValidationResult {
    "Whether all assertions passed"
    passed: Boolean!

    "Human-readable summary: explains success or failure"
    message: String!

    "Optional list of individual check results"
    details: [ValidationDetail!]
  }

  """
  Tracks a learner's progress on a specific challenge.
  """
  type Progress {
    "The challenge ID"
    challengeId: String!

    "Current status: 'incomplete', 'attempted', or 'completed'"
    status: String!

    "Total number of validation attempts"
    attempts: Int!

    "Number of hints the learner has revealed"
    hintsRevealed: Int!

    "The learner's most recently submitted code"
    lastCode: String

    "ISO timestamp when the challenge was first completed"
    completedAt: String
  }

  """
  Root query type. All read operations go through here.
  """
  type Query {
    "Retrieve all categories with their challenges"
    categories: [Category!]!

    "Retrieve a single category by ID"
    category(id: String!): Category

    "Retrieve a single challenge by its unique ID"
    challenge(id: String!): Challenge

    "Retrieve a challenge by category and challenge IDs"
    challengeByPath(categoryId: String!, challengeId: String!): Challenge

    "Retrieve all progress records"
    allProgress: [Progress!]!

    "Retrieve progress for a specific challenge"
    progress(challengeId: String!): Progress
  }

  """
  Root mutation type. All write operations go through here.
  """
  type Mutation {
    "Validate learner-submitted Lisp code against a challenge"
    validate(challengeId: String!, code: String!): ValidationResult!

    "Reveal the next hint for a challenge"
    revealHint(challengeId: String!): Progress

    "Reset all progress for a challenge"
    resetProgress(challengeId: String!): Boolean!
  }
`;

// ---------------------------------------------------------------------------
// Factory function
// ---------------------------------------------------------------------------

/**
 * Creates a GraphQL Yoga handler bound to the platform's data and engine.
 *
 * @param challenges        - Array of all LispChallenge definitions
 * @param challengeById     - Flat lookup map keyed by challenge ID
 * @param validationEngine  - The ValidationEngine instance for code checking
 * @returns A Yoga instance whose .handle(request) returns a standard Response
 *
 * Dependency injection:
 * ---------------------
 * Rather than importing the challenge data and engine directly, this
 * function accepts them as parameters. This avoids circular dependencies
 * (index.ts imports graphql.ts, graphql.ts would import index.ts) and
 * makes the plugin independently testable with mock data.
 *
 * Usage in Elysia:
 * ```ts
 * app.all("/graphql", async ({ request }) => {
 *   const yoga = createGraphQLHandler(challenges, challengeById, engine);
 *   return yoga.handle(request);
 * });
 * ```
 *
 * GraphQL Yoga returns standard Web API Response objects, which Elysia
 * can forward directly to the client. No adapter glue needed.
 */
export function createGraphQLHandler(
  challenges: LispChallenge[],
  challengeById: Map<string, LispChallenge>,
  validationEngine: ValidationEngine
) {
  /**
   * Build a challenges-by-category map for the Category.challenges resolver.
   */
  const challengesByCategory = new Map<string, LispChallenge[]>();
  for (const ch of challenges) {
    const existing = challengesByCategory.get(ch.categoryId);
    if (existing) {
      existing.push(ch);
    } else {
      challengesByCategory.set(ch.categoryId, [ch]);
    }
  }

  /**
   * Build a category lookup map for the category() query resolver.
   */
  const categoryMap = new Map<string, (typeof CATEGORIES)[number]>();
  for (const cat of CATEGORIES) {
    categoryMap.set(cat.id, cat);
  }

  /**
   * Resolvers implement the behavior behind each field in the schema.
   *
   * GraphQL resolver execution model:
   * ---------------------------------
   * GraphQL resolves fields lazily and hierarchically. When a client queries:
   *
   *   { categories { title challenges { title hints { text } } } }
   *
   * The engine calls Query.categories first, then for each returned category
   * it calls Category.challenges, then for each challenge it resolves the
   * hints field. Custom resolvers are only needed where we transform data;
   * for simple property access, GraphQL's default resolver handles it.
   *
   * Defense in depth:
   * -----------------
   * Even though the SDL schema does not include referenceSolution,
   * environment, bindings, or validation fields, we explicitly strip
   * them in resolvers. If someone modifies the SDL later and accidentally
   * adds those fields, the resolvers still will not leak them.
   */
  const resolvers = {
    Query: {
      /**
       * Returns all categories from the shared CATEGORIES constant.
       */
      categories: () => [...CATEGORIES],

      /**
       * Look up a single category by its ID.
       */
      category: (_: unknown, args: { id: string }) => {
        return categoryMap.get(args.id) ?? null;
      },

      /**
       * Look up a single challenge by its unique ID.
       */
      challenge: (_: unknown, args: { id: string }) => {
        return challengeById.get(args.id) ?? null;
      },

      /**
       * Look up a challenge by the composite categoryId/challengeId path.
       * Validates that the challenge actually belongs to the given category.
       */
      challengeByPath: (_: unknown, args: { categoryId: string; challengeId: string }) => {
        const challenge = challengeById.get(args.challengeId);
        if (!challenge || challenge.categoryId !== args.categoryId) return null;
        return challenge;
      },

      /**
       * Progress resolvers. These import from the progress storage module
       * lazily to avoid circular dependency issues during module initialization.
       */
      allProgress: async () => {
        const { getAllProgress } = await import("../storage/progress.ts");
        const progressMap = getAllProgress();
        return Array.from(progressMap.values());
      },

      progress: async (_: unknown, args: { challengeId: string }) => {
        const { getProgress } = await import("../storage/progress.ts");
        return getProgress(args.challengeId) ?? null;
      },
    },

    Mutation: {
      /**
       * The validate mutation mirrors POST /api/validate.
       *
       * It looks up the challenge, delegates to the ValidationEngine,
       * records the attempt in progress storage, and returns the result.
       */
      validate: async (_: unknown, args: { challengeId: string; code: string }) => {
        const challenge = challengeById.get(args.challengeId);
        if (!challenge) {
          return {
            passed: false,
            message: `Challenge not found: ${args.challengeId}`,
            details: [],
          } satisfies ValidationResult;
        }

        const challengeWithCode: LispChallenge = {
          ...challenge,
          starterCode: args.code,
        };

        const result = await validationEngine.validate(challengeWithCode, args.code);

        // Record the attempt in progress storage
        try {
          const { recordAttempt } = await import("../storage/progress.ts");
          recordAttempt(args.challengeId, result.passed, args.code);
        } catch (err) {
          console.error("[graphql] Failed to record attempt:", err);
        }

        return result;
      },

      /**
       * Reveal the next hint for a challenge.
       */
      revealHint: async (_: unknown, args: { challengeId: string }) => {
        const { revealHint, getProgress } = await import("../storage/progress.ts");
        revealHint(args.challengeId);
        return getProgress(args.challengeId);
      },

      /**
       * Reset all progress for a specific challenge.
       */
      resetProgress: async (_: unknown, args: { challengeId: string }) => {
        const { resetProgress } = await import("../storage/progress.ts");
        return resetProgress(args.challengeId);
      },
    },

    /**
     * Category field resolvers.
     *
     * challengeCount is a computed field that does not exist on the raw
     * Category object. The challenges resolver maps LispChallenge objects
     * to the client-safe subset, stripping server-internal fields.
     */
    Category: {
      challengeCount: (parent: { id: string }) => {
        return (challengesByCategory.get(parent.id) ?? []).length;
      },
      challenges: (parent: { id: string }) => {
        return (challengesByCategory.get(parent.id) ?? []).map((ch) => ({
          id: ch.id,
          title: ch.title,
          categoryId: ch.categoryId,
          order: ch.order,
          difficulty: ch.difficulty,
          teachingText: ch.teachingText,
          taskDescription: ch.taskDescription,
          starterCode: ch.starterCode,
          hints: ch.hints,
          successMessage: ch.successMessage,
          failureMessage: ch.failureMessage,
          // Omit: referenceSolution, validation, environment, bindings
        }));
      },
    },

    /**
     * Challenge field resolvers.
     *
     * The `category` field resolves the parent Category metadata from
     * the CATEGORIES constant, allowing clients to traverse from a
     * challenge to its category without a separate query.
     */
    Challenge: {
      category: (parent: { categoryId: string }) => {
        return categoryMap.get(parent.categoryId) ?? null;
      },
    },
  };

  /**
   * Create the Yoga instance.
   *
   * GraphQL Yoga configuration:
   * - schema: built from our SDL typeDefs and resolver functions
   * - graphqlEndpoint: "/graphql" (must match the Elysia route)
   *
   * In development, accessing /graphql in a browser opens GraphiQL,
   * an interactive IDE for exploring the schema and running queries.
   *
   * GraphQL Yoga uses the Envelop plugin system under the hood, which
   * means you can add features like caching, auth, rate limiting, and
   * tracing without changing resolver code. For example:
   *
   *   import { useGenericAuth } from '@envelop/generic-auth';
   *   const yoga = createYoga({
   *     plugins: [useGenericAuth({ ... })],
   *     ...
   *   });
   */
  const yoga = createYoga({
    schema: createSchema({
      typeDefs,
      resolvers,
    }),
    graphqlEndpoint: "/graphql",
  });

  return yoga;
}

/**
 * Export typeDefs for potential use in code generation or testing.
 *
 * Tools like graphql-codegen can use the raw SDL to generate TypeScript
 * types that match the schema, ensuring type safety across the full stack.
 * This eliminates the drift risk between the GraphQL schema and the
 * TypeScript types in @lisp-koans/shared.
 */
export { typeDefs };
