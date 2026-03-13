/**
 * SQLite Progress Storage for the Common Lisp Koan Platform
 * ==========================================================
 *
 * This module manages learner progress using Bun's built-in SQLite driver
 * (bun:sqlite). Every validation attempt, hint reveal, and completion is
 * persisted to a local database file.
 *
 * Why bun:sqlite?
 * ---------------
 * Bun ships with a high-performance SQLite3 binding written in Zig. Unlike
 * external packages (better-sqlite3, sql.js), bun:sqlite is:
 *
 *   1. **Zero-dependency**: no native compilation step, no node-gyp issues.
 *   2. **Synchronous API**: SQLite is an in-process database; blocking I/O
 *      is actually faster than async for local file operations because
 *      there is no event-loop overhead for what is essentially a memory read.
 *   3. **Prepared statements**: we use .prepare() for all queries, which
 *      means SQLite compiles the SQL once and re-uses the execution plan.
 *
 * Schema design:
 * --------------
 * A single `progress` table tracks the learner's state per challenge:
 *
 *   challengeId    TEXT PRIMARY KEY  -- unique challenge ID (e.g. "sexp-basics")
 *   status         TEXT              -- 'incomplete' | 'attempted' | 'completed'
 *   attempts       INTEGER           -- total submission count
 *   hintsRevealed  INTEGER           -- how many hints have been shown
 *   lastCode       TEXT              -- most recent code submission
 *   completedAt    TEXT              -- ISO 8601 timestamp or NULL
 *
 * State machine:
 * --------------
 *   incomplete  -- first attempt -->  attempted
 *   attempted   -- passing attempt --> completed
 *   completed   -- any attempt -->     completed (stays completed)
 *
 * Once a challenge is completed, it remains completed regardless of
 * subsequent attempts. This prevents accidental regression if a learner
 * experiments with different solutions after solving.
 */

import { Database } from "bun:sqlite";

// ---------------------------------------------------------------------------
// Database path
// ---------------------------------------------------------------------------

/**
 * The database file lives alongside the server code.
 *
 * Using a relative path means the database is created in the current
 * working directory, which is fine for local development. In production
 * you would use an absolute path or a volume mount.
 *
 * The `{ create: true }` option tells bun:sqlite to create the file
 * if it does not exist, rather than throwing an error.
 */
const DB_PATH = "lisp-koans-progress.db";

/**
 * Module-level database instance.
 *
 * SQLite connections are lightweight -- they are just file handles with
 * an in-process cache. It is safe and performant to keep a single
 * connection open for the lifetime of the server process.
 *
 * WAL (Write-Ahead Logging) mode is enabled for better concurrent read
 * performance. In WAL mode, readers do not block writers and writers do
 * not block readers, which is ideal for a server that reads progress
 * while simultaneously recording new attempts.
 */
let db: Database;

// ---------------------------------------------------------------------------
// Progress record type
// ---------------------------------------------------------------------------

/**
 * Represents a single row in the progress table.
 *
 * This shape matches the GraphQL Progress type defined in the schema
 * and the REST endpoint response format. It is the canonical progress
 * record that flows through the entire stack.
 */
export interface ProgressRecord {
  /** Unique challenge identifier (e.g. "sexp-basics") */
  challengeId: string;

  /** Current learning status */
  status: "incomplete" | "attempted" | "completed";

  /** Total number of code submission attempts */
  attempts: number;

  /** How many progressive hints have been revealed */
  hintsRevealed: number;

  /** The learner's most recently submitted code, or null if never attempted */
  lastCode: string | null;

  /** ISO 8601 timestamp when the challenge was first solved, or null */
  completedAt: string | null;
}

// ---------------------------------------------------------------------------
// Database initialization
// ---------------------------------------------------------------------------

/**
 * Initialize the SQLite database and create the progress table.
 *
 * This function is idempotent -- calling it multiple times is safe because
 * we use CREATE TABLE IF NOT EXISTS. It should be called once at server
 * startup before any other storage functions are used.
 *
 * Technical notes:
 * ----------------
 * - `PRAGMA journal_mode = WAL` enables Write-Ahead Logging. This is the
 *   recommended mode for server applications because it allows concurrent
 *   reads during writes. The default rollback journal mode would block
 *   all readers while a write is in progress.
 *
 * - `PRAGMA foreign_keys = ON` is a no-op here (we have no foreign keys)
 *   but is good practice to enable for future schema additions.
 *
 * - DEFAULT values ensure that new rows start with sensible state:
 *   status='incomplete', attempts=0, hintsRevealed=0.
 */
export function initDatabase(): void {
  db = new Database(DB_PATH, { create: true });

  // Enable WAL mode for concurrent read performance
  db.run("PRAGMA journal_mode = WAL");
  db.run("PRAGMA foreign_keys = ON");

  db.run(`
    CREATE TABLE IF NOT EXISTS progress (
      challengeId    TEXT PRIMARY KEY,
      status         TEXT NOT NULL DEFAULT 'incomplete',
      attempts       INTEGER NOT NULL DEFAULT 0,
      hintsRevealed  INTEGER NOT NULL DEFAULT 0,
      lastCode       TEXT,
      completedAt    TEXT
    )
  `);
}

// ---------------------------------------------------------------------------
// Query functions
// ---------------------------------------------------------------------------

/**
 * Retrieve the progress record for a single challenge.
 *
 * @param challengeId - The challenge's unique ID (e.g. "sexp-basics")
 * @returns The progress record, or null if the learner has never interacted
 *          with this challenge.
 *
 * Implementation note:
 * --------------------
 * We use .get() which returns the first matching row or undefined.
 * The `as ProgressRecord | undefined` cast is needed because bun:sqlite
 * returns an untyped object. In a larger codebase, you would use a
 * query builder like Drizzle or Kysely for type-safe database access.
 */
export function getProgress(challengeId: string): ProgressRecord | null {
  const stmt = db.prepare("SELECT * FROM progress WHERE challengeId = ?");
  const row = stmt.get(challengeId) as ProgressRecord | undefined;
  return row ?? null;
}

/**
 * Retrieve all progress records as a Map keyed by challengeId.
 *
 * @returns Map<string, ProgressRecord> with one entry per attempted challenge.
 *
 * The Map structure is chosen because:
 *   1. O(1) lookup by challengeId (the frontend often needs to check
 *      completion status for a specific challenge).
 *   2. Easy to serialize to a JSON object with Object.fromEntries().
 *   3. Preserves insertion order, which corresponds to the order
 *      challenges were first attempted.
 *
 * Implementation note:
 * --------------------
 * .all() returns every row as an array. For a platform with hundreds of
 * challenges this is fine -- SQLite can return thousands of rows in
 * microseconds from an in-process database.
 */
export function getAllProgress(): Map<string, ProgressRecord> {
  const stmt = db.prepare("SELECT * FROM progress ORDER BY challengeId");
  const rows = stmt.all() as ProgressRecord[];

  const map = new Map<string, ProgressRecord>();
  for (const row of rows) {
    map.set(row.challengeId, row);
  }
  return map;
}

// ---------------------------------------------------------------------------
// Write functions
// ---------------------------------------------------------------------------

/**
 * Record a code validation attempt for a challenge.
 *
 * This is called after every POST /api/validate and every GraphQL
 * validate mutation. It performs an UPSERT (INSERT ... ON CONFLICT ...
 * UPDATE) to either create a new progress record or update an existing one.
 *
 * @param challengeId - The challenge's unique ID (e.g. "sexp-basics")
 * @param passed      - Whether the validation assertions all succeeded
 * @param code        - The Lisp code the learner submitted
 *
 * State transitions:
 * ------------------
 *   incomplete  -- first attempt, failed  --> attempted
 *   incomplete  -- first attempt, passed  --> completed
 *   attempted   -- subsequent, failed     --> attempted (no change)
 *   attempted   -- subsequent, passed     --> completed
 *   completed   -- any attempt            --> completed (never regresses)
 *
 * SQL technique: UPSERT
 * ---------------------
 * The INSERT ... ON CONFLICT ... DO UPDATE pattern (also called "upsert")
 * is an atomic operation that avoids the read-then-write race condition
 * you would get with a separate SELECT + INSERT/UPDATE approach. This is
 * important even for a single-user app because the GraphQL and REST
 * endpoints could theoretically handle concurrent requests.
 */
export function recordAttempt(
  challengeId: string,
  passed: boolean,
  code: string
): void {
  const now = new Date().toISOString();

  /**
   * Determine the new status based on the attempt outcome and existing state.
   *
   * We read the existing record first to implement the "never regress from
   * completed" invariant. This is a deliberate choice over purely SQL-based
   * logic for clarity.
   */
  const existing = getProgress(challengeId);
  let newStatus: string;

  if (passed) {
    newStatus = "completed";
  } else if (existing?.status === "completed") {
    // Never regress from completed -- the learner already proved understanding
    newStatus = "completed";
  } else {
    newStatus = "attempted";
  }

  /**
   * Set completedAt only on the FIRST successful attempt.
   * Subsequent successful attempts do not update the timestamp.
   */
  const completedAt = passed && !existing?.completedAt
    ? now
    : (existing?.completedAt ?? null);

  const stmt = db.prepare(`
    INSERT INTO progress (challengeId, status, attempts, hintsRevealed, lastCode, completedAt)
    VALUES (?, ?, 1, 0, ?, ?)
    ON CONFLICT(challengeId) DO UPDATE SET
      status = ?,
      attempts = attempts + 1,
      lastCode = ?,
      completedAt = COALESCE(progress.completedAt, ?)
  `);

  stmt.run(
    challengeId,
    newStatus,
    code,
    completedAt,
    // ON CONFLICT (update) values:
    newStatus,
    code,
    completedAt
  );
}

/**
 * Reveal the next hint for a challenge.
 *
 * Increments the hintsRevealed counter by 1. The frontend uses this
 * counter to determine which hints to display -- hints[0..hintsRevealed-1]
 * are shown, the rest are hidden.
 *
 * @param challengeId - The challenge's unique ID (e.g. "sexp-basics")
 * @returns The updated hints revealed count.
 *
 * If no progress record exists yet (the learner has never attempted the
 * challenge), we create one with status='incomplete' and hintsRevealed=1.
 * This models the real-world scenario where a learner reads hints before
 * writing any code.
 */
export function revealHint(challengeId: string): number {
  const existing = getProgress(challengeId);

  if (!existing) {
    // Create a new record for hint-only interaction
    const stmt = db.prepare(`
      INSERT INTO progress (challengeId, status, attempts, hintsRevealed, lastCode, completedAt)
      VALUES (?, 'incomplete', 0, 1, NULL, NULL)
    `);
    stmt.run(challengeId);
    return 1;
  }

  const newCount = existing.hintsRevealed + 1;
  const stmt = db.prepare(`
    UPDATE progress SET hintsRevealed = ? WHERE challengeId = ?
  `);
  stmt.run(newCount, challengeId);
  return newCount;
}

/**
 * Reset all progress for a specific challenge.
 *
 * Deletes the progress record entirely, returning the challenge to a
 * pristine state. The frontend might offer this as a "Start Over" button.
 *
 * @param challengeId - The challenge's unique ID (e.g. "sexp-basics")
 * @returns true if a record was deleted, false if none existed.
 *
 * Implementation note:
 * --------------------
 * bun:sqlite's .run() returns an object with a `changes` property
 * indicating how many rows were affected by the statement. We use
 * this to report whether anything was actually deleted.
 */
export function resetProgress(challengeId: string): boolean {
  const stmt = db.prepare("DELETE FROM progress WHERE challengeId = ?");
  const result = stmt.run(challengeId);

  return (result as unknown as { changes: number }).changes > 0;
}

/**
 * Close the database connection.
 *
 * Call this during graceful server shutdown to ensure all pending WAL
 * data is flushed to the main database file. In practice, SQLite handles
 * this automatically on process exit, but explicit cleanup is good hygiene
 * and prevents "database is locked" errors in test teardown.
 */
export function closeDatabase(): void {
  db.close();
}
