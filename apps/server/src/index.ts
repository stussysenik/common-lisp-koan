/**
 * Common Lisp Koan Platform -- Elysia Server Entry Point
 * ========================================================
 *
 * Architecture overview:
 * ---------------------
 * This server is the backend for the interactive Common Lisp learning platform.
 * It follows a layered architecture:
 *
 *   [SvelteKit Client :5173]
 *         |
 *         v
 *   [Elysia HTTP Server :3001]  <-- you are here
 *     |        |         |
 *     v        v         v
 *   REST    GraphQL    Health
 *   /api/*  /graphql   /health
 *     |        |
 *     v        v
 *   [ValidationEngine]   -- strategy-based validation via SBCL
 *   [LispExecutor]       -- spawns sandboxed SBCL subprocesses
 *   [SQLite Progress]    -- persists learner progress via bun:sqlite
 *
 * Why Elysia?
 * -----------
 * Elysia is a Bun-native web framework that leverages Bun's fast HTTP server,
 * static analysis for type inference, and first-class TypeScript support. It
 * provides end-to-end type safety from route definitions to response bodies,
 * which pairs well with our shared type package (@lisp-koans/shared).
 *
 * Integration with @lisp-koans/shared:
 * -------------------------------------
 * The shared package provides the canonical types (LispChallenge, Category,
 * ValidationResult, etc.) and constants (CATEGORIES) used by both server and
 * client. This server imports those types and delegates validation to the
 * ValidationEngine class, which uses a Strategy Pattern with four strategies:
 *   - eval-match:      Execute Lisp, compare printed representation
 *   - sexp-structure:  Parse s-expressions, check tree shape
 *   - function-output: Run function with test inputs, check outputs
 *   - composite:       Combine multiple strategies (AND/OR)
 *
 * CORS is configured to allow the SvelteKit dev server at localhost:5173
 * to make cross-origin requests during development.
 */

import { Elysia, t } from "elysia";
import cors from "@elysiajs/cors";
import type {
  LispChallenge,
  Category,
  ValidationResult,
} from "@lisp-koans/shared";
import { CATEGORIES } from "@lisp-koans/shared";
import { ValidationEngine } from "./engine/validator.ts";
import { checkSBCL } from "./engine/lisp-executor.ts";
import { PersistentRepl } from "./engine/persistent-repl.ts";
import { createGraphQLHandler } from "./plugins/graphql.ts";
import {
  initDatabase,
  getProgress,
  getAllProgress,
  recordAttempt,
  revealHint,
  resetProgress,
} from "./storage/progress.ts";

// ---------------------------------------------------------------------------
// Challenge registry -- loaded from @lisp-koans/content
// ---------------------------------------------------------------------------

/**
 * Import all 30 challenges from the content package.
 *
 * The @lisp-koans/content package exports named challenges (challenge001
 * through challenge030) from its barrel index. Each challenge file defines
 * a LispChallenge object with all required fields: id, title, categoryId,
 * order, difficulty, teachingText, taskDescription, environment, bindings,
 * starterCode, validation, hints, successMessage, failureMessage,
 * referenceSolution.
 *
 * We collect them into a flat array sorted by order for consistent display.
 */
import * as contentExports from "@lisp-koans/content/challenges";

const challenges: LispChallenge[] = Object.values(contentExports)
  .filter((v): v is LispChallenge => typeof v === "object" && v !== null && "id" in v)
  .sort((a, b) => a.order - b.order);

/**
 * Build lookup maps for O(1) retrieval.
 *
 * challengesByCategory: groups challenges by their categoryId for the
 *   GET /api/challenges endpoint (returns challenges grouped by category).
 *
 * challengeById: flat lookup by challenge ID for the validation endpoint
 *   and single-challenge GET endpoint.
 */
const challengesByCategory = new Map<string, LispChallenge[]>();
const challengeById = new Map<string, LispChallenge>();

for (const ch of challenges) {
  challengeById.set(ch.id, ch);

  const existing = challengesByCategory.get(ch.categoryId);
  if (existing) {
    existing.push(ch);
  } else {
    challengesByCategory.set(ch.categoryId, [ch]);
  }
}

// ---------------------------------------------------------------------------
// Validation engine instance
// ---------------------------------------------------------------------------

/**
 * The ValidationEngine implements the Strategy Pattern for checking
 * learner code. It dispatches to the appropriate strategy based on the
 * challenge's `validation.strategy` field:
 *
 *   - "eval-match"       -> executeLisp + compare printed result
 *   - "sexp-structure"   -> parse s-expression tree + structural checks
 *   - "function-output"  -> execute + run test cases
 *   - "composite"        -> combine multiple rules
 *
 * Each strategy is defined in its own file under src/engine/strategies/.
 * The engine also uses the ErrorHumanizer to translate cryptic SBCL
 * errors into beginner-friendly messages.
 */
const validationEngine = new ValidationEngine();

// ---------------------------------------------------------------------------
// Database initialization
// ---------------------------------------------------------------------------

/**
 * Initialize the SQLite database for learner progress.
 *
 * This runs synchronously at startup using bun:sqlite, which is fine
 * because CREATE TABLE IF NOT EXISTS is fast and idempotent. The
 * database file (lisp-koans-progress.db) is created alongside the
 * server if it does not already exist.
 */
initDatabase();

// ---------------------------------------------------------------------------
// Persistent REPL -- keeps SBCL alive for instant evaluation
// ---------------------------------------------------------------------------

const repl = new PersistentRepl();
repl.start().catch((err) => {
  console.error("[persistent-repl] Failed to start:", err);
});

// ---------------------------------------------------------------------------
// Elysia application
// ---------------------------------------------------------------------------

/**
 * Build the Elysia application instance.
 *
 * Elysia uses a builder/chaining pattern: each .use(), .get(), .post()
 * call returns a new Elysia instance with the additional route or plugin
 * registered. This is similar to Express middleware but with full type
 * inference -- the response types flow through to the client.
 *
 * The TypeBox schema validation (t.Object, t.String, etc.) provides
 * both runtime validation AND compile-time type inference. When you
 * define a body schema, the `body` parameter in the handler is
 * automatically typed to match.
 */
const app = new Elysia()
  /**
   * CORS Plugin
   * -----------
   * Cross-Origin Resource Sharing headers are required because the
   * SvelteKit dev server (localhost:5173) and this API server (localhost:3001)
   * are on different origins. Without CORS, the browser would block
   * fetch() requests from the frontend.
   *
   * In production, you would restrict `origin` to your actual domain.
   */
  .use(
    cors({
      origin: "http://localhost:5173",
      methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
      allowedHeaders: ["Content-Type", "Authorization"],
    })
  )

  // -------------------------------------------------------------------------
  // Health check
  // -------------------------------------------------------------------------

  /**
   * GET /health
   *
   * Reports server health and whether SBCL (Steel Bank Common Lisp) is
   * available on this machine. The frontend can poll this endpoint to
   * show a "Lisp runtime connected" indicator.
   *
   * Delegates to the checkSBCL() utility from the LispExecutor module,
   * which spawns `sbcl --version` as a subprocess. If it exits with
   * code 0, SBCL is installed and on the PATH.
   */
  .get("/health", async () => {
    const sbclStatus = await checkSBCL();

    return {
      status: "ok",
      timestamp: new Date().toISOString(),
      runtime: {
        sbcl: {
          available: sbclStatus.available,
          version: sbclStatus.version ?? "not found",
          error: sbclStatus.error ?? null,
        },
        bun: Bun.version,
      },
      challenges: {
        total: challenges.length,
        categories: CATEGORIES.length,
      },
    };
  })

  // -------------------------------------------------------------------------
  // Challenge endpoints (REST)
  // -------------------------------------------------------------------------

  /**
   * GET /api/challenges
   *
   * Returns all challenges grouped by category. This powers the sidebar
   * navigation and category overview pages in the frontend.
   *
   * The response uses the canonical CATEGORIES array from @lisp-koans/shared
   * as the outer structure, enriched with the challenges for each category.
   *
   * Note: referenceSolution is stripped from each challenge to prevent
   * learners from viewing answers via the API. The validation rules and
   * environment/bindings are also omitted since they are server-internal.
   */
  .get("/api/challenges", () => {
    return CATEGORIES.map((cat) => ({
      id: cat.id,
      title: cat.title,
      description: cat.description,
      order: cat.order,
      icon: cat.icon,
      difficulty: cat.difficulty,
      challenges: (challengesByCategory.get(cat.id) ?? []).map((ch) => ({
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
        // Deliberately omit: referenceSolution, validation, environment, bindings
      })),
    }));
  })

  /**
   * GET /api/challenges/:categoryId/:challengeId
   *
   * Returns a single challenge by its category and challenge IDs.
   * The URL structure mirrors the filesystem layout under content/challenges/.
   *
   * The referenceSolution, validation rules, and environment/bindings are
   * excluded from the response to maintain the learning experience --
   * learners must solve challenges through reasoning, not by inspecting
   * the API.
   */
  .get(
    "/api/challenges/:categoryId/:challengeId",
    ({ params, set }) => {
      const challenge = challengeById.get(params.challengeId);

      if (!challenge || challenge.categoryId !== params.categoryId) {
        set.status = 404;
        return {
          error: "Challenge not found",
          categoryId: params.categoryId,
          challengeId: params.challengeId,
        };
      }

      /**
       * Find the parent category metadata from the shared CATEGORIES
       * constant. This enriches the response with the category's display
       * information (icon, description, etc.).
       */
      const category = CATEGORIES.find((c) => c.id === challenge.categoryId);

      return {
        id: challenge.id,
        title: challenge.title,
        categoryId: challenge.categoryId,
        order: challenge.order,
        difficulty: challenge.difficulty,
        teachingText: challenge.teachingText,
        taskDescription: challenge.taskDescription,
        starterCode: challenge.starterCode,
        hints: challenge.hints,
        successMessage: challenge.successMessage,
        failureMessage: challenge.failureMessage,
        category: category
          ? {
              id: category.id,
              title: category.title,
              description: category.description,
              order: category.order,
              icon: category.icon,
              difficulty: category.difficulty,
            }
          : null,
        // Deliberately omit: referenceSolution, validation, environment, bindings
      };
    }
  )

  // -------------------------------------------------------------------------
  // Validation endpoint
  // -------------------------------------------------------------------------

  /**
   * POST /api/validate
   *
   * The core learning endpoint. Accepts the learner's Lisp code and the
   * challenge they are working on, then:
   *
   *   1. Looks up the LispChallenge by its ID
   *   2. Delegates to the ValidationEngine, which:
   *      a. Selects the appropriate strategy (eval-match, sexp-structure, etc.)
   *      b. Spawns SBCL in a sandboxed subprocess (via LispExecutor)
   *      c. Runs the learner's code with the challenge's environment/bindings
   *      d. Checks the result against the challenge's validation rules
   *      e. Uses ErrorHumanizer for beginner-friendly error messages
   *   3. Records the attempt in the SQLite progress database
   *   4. Returns the ValidationResult with pass/fail, message, and details
   *
   * Request body schema (enforced by Elysia's TypeBox validation):
   *   { challengeId: string, code: string }
   *
   * The challengeId is the challenge's unique ID (e.g. "sexp-basics"),
   * not the composite categoryId/challengeId format.
   */
  .post(
    "/api/validate",
    async ({ body, set }) => {
      const { challengeId, code } = body;

      // Look up the full challenge definition (with validation rules)
      const challenge = challengeById.get(challengeId);

      if (!challenge) {
        set.status = 404;
        return {
          passed: false,
          message: `Challenge not found: ${challengeId}`,
          details: [],
        } satisfies ValidationResult;
      }

      /**
       * Create a modified challenge with the learner's code replacing
       * the starterCode. The ValidationEngine expects a complete
       * LispChallenge object -- it uses the environment, bindings,
       * and validation rule to determine how to check the code.
       */
      const challengeWithCode: LispChallenge = {
        ...challenge,
        starterCode: code,
      };

      // Delegate to the ValidationEngine (Strategy Pattern)
      const result: ValidationResult = await validationEngine.validate(
        challengeWithCode,
        code
      );

      // Persist the attempt in our progress database
      try {
        recordAttempt(challengeId, result.passed, code);
      } catch (err) {
        // Log but do not fail the request -- progress tracking is secondary
        // to the validation feedback loop
        console.error("[progress] Failed to record attempt:", err);
      }

      return result;
    },
    {
      /**
       * Elysia body validation using TypeBox schema.
       *
       * This is one of Elysia's key features: schemas defined here are
       * used for both runtime validation AND compile-time type inference.
       * The `body` parameter in the handler is automatically typed as
       * { challengeId: string, code: string }.
       */
      body: t.Object({
        challengeId: t.String({ minLength: 1 }),
        code: t.String({ minLength: 1 }),
      }),
    }
  )

  // -------------------------------------------------------------------------
  // Progress endpoints
  // -------------------------------------------------------------------------

  /**
   * GET /api/progress
   *
   * Returns all progress records as an object keyed by challengeId.
   * The frontend uses this to render completion status indicators
   * in the sidebar and challenge list.
   */
  .get("/api/progress", () => {
    const progressMap = getAllProgress();
    return Object.fromEntries(progressMap);
  })

  /**
   * GET /api/progress/:challengeId
   *
   * Returns the progress record for a single challenge.
   */
  .get("/api/progress/:challengeId", ({ params, set }) => {
    const progress = getProgress(params.challengeId);
    if (!progress) {
      set.status = 404;
      return { error: "No progress found", challengeId: params.challengeId };
    }
    return progress;
  })

  /**
   * POST /api/progress/:challengeId/hint
   *
   * Reveals the next hint for a challenge. Increments the hintsRevealed
   * counter in the progress database. The frontend uses this counter
   * to determine which hints to display.
   */
  .post("/api/progress/:challengeId/hint", ({ params }) => {
    const newCount = revealHint(params.challengeId);
    return { challengeId: params.challengeId, hintsRevealed: newCount };
  })

  /**
   * DELETE /api/progress/:challengeId
   *
   * Resets all progress for a specific challenge, returning it to a
   * pristine state. The frontend offers this as a "Start Over" button.
   */
  .delete("/api/progress/:challengeId", ({ params }) => {
    const deleted = resetProgress(params.challengeId);
    return { challengeId: params.challengeId, deleted };
  })

  // -------------------------------------------------------------------------
  // GraphQL (Yoga) integration
  // -------------------------------------------------------------------------

  /**
   * GraphQL endpoint powered by GraphQL Yoga.
   *
   * While the REST endpoints above cover the primary use cases, the
   * GraphQL endpoint provides a flexible query interface for advanced
   * clients and tooling (e.g. GraphiQL for exploration).
   *
   * GraphQL Yoga is framework-agnostic and returns a standard Web API
   * Response object, which Elysia can return directly. This is the
   * beauty of standards-based APIs -- no adapter glue code needed.
   */
  .all("/graphql", async ({ request }) => {
    const yoga = createGraphQLHandler(
      challenges,
      challengeById,
      validationEngine
    );
    return yoga.handle(request);
  })

  // -------------------------------------------------------------------------
  // WebSocket REPL endpoint
  // -------------------------------------------------------------------------

  .ws("/ws/repl", {
    open(ws) {
      ws.send(JSON.stringify({ type: "status", state: repl.getState() }));

      // Subscribe to state changes
      const unsub = repl.onStateChange((state) => {
        ws.send(JSON.stringify({ type: "status", state }));
      });
      (ws.data as any).__unsub = unsub;
    },

    async message(ws, raw) {
      let msg: any;
      try {
        msg = typeof raw === "string" ? JSON.parse(raw) : JSON.parse(new TextDecoder().decode(raw as ArrayBuffer));
      } catch {
        ws.send(JSON.stringify({ type: "error", message: "Invalid JSON" }));
        return;
      }

      const { type, id } = msg;

      if (type === "eval") {
        try {
          const result = await repl.eval(msg.code);
          ws.send(JSON.stringify({
            type: "eval-result",
            id,
            success: result.success,
            output: result.output,
            result: result.result,
            error: result.error,
            timeMs: result.timeMs,
          }));
        } catch (err) {
          ws.send(JSON.stringify({
            type: "eval-result",
            id,
            success: false,
            output: "",
            result: "",
            error: err instanceof Error ? err.message : String(err),
            timeMs: 0,
          }));
        }
      } else if (type === "validate") {
        const challenge = challengeById.get(msg.challengeId);
        if (!challenge) {
          ws.send(JSON.stringify({
            type: "validate-result",
            id,
            passed: false,
            message: `Challenge not found: ${msg.challengeId}`,
            details: [],
          }));
          return;
        }

        const challengeWithCode: LispChallenge = {
          ...challenge,
          starterCode: msg.code,
        };
        const result = await validationEngine.validate(challengeWithCode, msg.code);

        try {
          recordAttempt(msg.challengeId, result.passed, msg.code);
        } catch (err) {
          console.error("[progress] Failed to record attempt:", err);
        }

        ws.send(JSON.stringify({
          type: "validate-result",
          id,
          passed: result.passed,
          message: result.message,
          details: result.details,
        }));
      } else if (type === "load-challenge") {
        const challenge = challengeById.get(msg.challengeId);
        if (!challenge) {
          ws.send(JSON.stringify({
            type: "error",
            id,
            message: `Challenge not found: ${msg.challengeId}`,
          }));
          return;
        }

        try {
          await repl.loadChallenge(
            msg.challengeId,
            challenge.environment,
            challenge.bindings,
          );
          ws.send(JSON.stringify({
            type: "challenge-loaded",
            id,
            challengeId: msg.challengeId,
          }));
        } catch (err) {
          ws.send(JSON.stringify({
            type: "error",
            id,
            message: err instanceof Error ? err.message : String(err),
          }));
        }
      } else if (type === "reset") {
        try {
          await repl.resetSandbox();
          ws.send(JSON.stringify({ type: "reset-done", id }));
        } catch (err) {
          ws.send(JSON.stringify({
            type: "error",
            id,
            message: err instanceof Error ? err.message : String(err),
          }));
        }
      }
    },

    close(ws) {
      const unsub = (ws.data as any)?.__unsub;
      if (typeof unsub === "function") unsub();
    },
  })

  // -------------------------------------------------------------------------
  // Start server
  // -------------------------------------------------------------------------

  .listen(3001);

/**
 * Startup banner.
 *
 * Elysia's .listen() returns the app instance, and the server is
 * already running at this point. We log the URL for developer convenience.
 */
console.log(
  `\n  Common Lisp Koan Server\n` +
  `  -----------------------\n` +
  `  REST API:  http://localhost:${app.server?.port}/api/challenges\n` +
  `  GraphQL:   http://localhost:${app.server?.port}/graphql\n` +
  `  Health:    http://localhost:${app.server?.port}/health\n` +
  `  WS REPL:   ws://localhost:${app.server?.port}/ws/repl\n`
);

/**
 * Export the app instance and data structures for testing.
 *
 * In Bun test files, you can import the app and use Elysia's
 * .handle() method to send synthetic requests without starting a
 * real HTTP server. The validation engine and challenge data are
 * also exported for unit-testing validation logic independently.
 */
export { app, challenges, challengeById, challengesByCategory, validationEngine, repl };
