/**
 * Error Humanizer — Translates SBCL errors into beginner-friendly messages
 *
 * SBCL error messages are precise but cryptic for beginners. This module
 * pattern-matches common errors and provides educational explanations.
 */

interface ErrorPattern {
  pattern: RegExp;
  humanize: (match: RegExpMatchArray) => string;
}

const ERROR_PATTERNS: ErrorPattern[] = [
  {
    pattern: /The variable (\S+) is unbound/i,
    humanize: (m) =>
      `The variable ${m[1]} hasn't been defined yet. ` +
      `In Lisp, you define variables with (defvar *name* value) or (let ((name value)) ...). ` +
      `Check that you've spelled the variable name correctly.`,
  },
  {
    pattern: /The function (\S+) is undefined/i,
    humanize: (m) =>
      `The function ${m[1]} doesn't exist. ` +
      `Check spelling and remember that Lisp function names are case-insensitive. ` +
      `Common functions: car, cdr, cons, list, mapcar, remove-if-not.`,
  },
  {
    pattern: /illegal function call/i,
    humanize: () =>
      `You tried to call something that isn't a function. ` +
      `In Lisp, the first element of a list is the function: (function arg1 arg2). ` +
      `If you have a literal list, use quote: '(1 2 3), not (1 2 3).`,
  },
  {
    pattern: /too (few|many) arguments/i,
    humanize: (m) =>
      `You passed too ${m[1]} arguments to a function. ` +
      `Check the function's expected parameters. In Lisp, (+ 1 2 3) is fine ` +
      `(+ takes any number), but (car 1 2) is wrong (car takes exactly one list).`,
  },
  {
    pattern: /The value (\S+) is not of type (\S+)/i,
    humanize: (m) =>
      `Expected a ${m[2]} but got ${m[1]}. ` +
      `This often happens when you pass a number where a list is expected, ` +
      `or a list where a number is expected. Check your argument types.`,
  },
  {
    pattern: /unmatched close parenthesis/i,
    humanize: () =>
      `You have an extra closing parenthesis ). ` +
      `Count your parentheses: every ( needs exactly one matching ). ` +
      `Tip: use the rainbow parentheses in the editor to match them visually.`,
  },
  {
    pattern: /end of file.*reading/i,
    humanize: () =>
      `Your code is missing a closing parenthesis ). ` +
      `Every ( needs a matching ). Count your parens or use the editor's ` +
      `rainbow parentheses to find the unmatched one.`,
  },
  {
    pattern: /odd number of (keyword|&KEY) arguments/i,
    humanize: () =>
      `Keyword arguments come in pairs: :key value. You seem to have a missing value. ` +
      `Example: (getf plist :name) — :name is the key, and getf retrieves its value.`,
  },
  {
    pattern: /Reader error.*token "____"/i,
    humanize: () =>
      `You still have ____ blanks in your code. ` +
      `Replace each ____ with the correct Lisp expression to solve the koan.`,
  },
  {
    pattern: /Heap exhausted/i,
    humanize: () =>
      `Your code used too much memory. This usually means an infinite loop ` +
      `or unbounded recursion. Check that recursive functions have a proper base case.`,
  },
  {
    pattern: /Control stack guard/i,
    humanize: () =>
      `Stack overflow — your code has infinite recursion. ` +
      `Every recursive function needs a base case that stops the recursion. ` +
      `Example: (if (null list) 0 (+ 1 (my-fn (cdr list))))`,
  },
];

/** Convert any error into a beginner-friendly message */
export function humanizeError(error: unknown): string {
  const message = error instanceof Error ? error.message : String(error);

  for (const { pattern, humanize } of ERROR_PATTERNS) {
    const match = message.match(pattern);
    if (match) return humanize(match);
  }

  // Fallback: return the original with a gentle wrapper
  return `Something went wrong: ${message}. ` +
    `If this doesn't make sense, check your parentheses and make sure all blanks (____) are filled in.`;
}
