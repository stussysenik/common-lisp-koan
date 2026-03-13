/**
 * Lisp Executor — Runs Common Lisp code safely via SBCL
 *
 * Each validation spawns a fresh SBCL process:
 * 1. Inject security preamble (shadow dangerous functions)
 * 2. Load challenge environment prelude
 * 3. Evaluate learner code wrapped in output capture
 * 4. Parse stdout for result/error sentinels
 * 5. 5-second timeout, 128MB memory limit
 */

/**
 * Security preamble: create a sandbox package with shadowed dangerous functions.
 *
 * We use :shadow to create new bindings in the sandbox package that hide
 * the CL originals. This avoids violating SBCL's package locks on CL symbols.
 * The shadowed functions signal an error if called by learner code.
 */
const SECURITY_PREAMBLE = `
(defpackage :sandbox
  (:use :cl)
  (:shadow :open :delete-file :rename-file :load))
(in-package :sandbox)
(defun open (&rest args) (declare (ignore args)) (error "File operations are disabled in the sandbox"))
(defun delete-file (&rest args) (declare (ignore args)) (error "File operations are disabled in the sandbox"))
(defun rename-file (&rest args) (declare (ignore args)) (error "File operations are disabled in the sandbox"))
(defun load (&rest args) (declare (ignore args)) (error "File operations are disabled in the sandbox"))
`;

/** Sentinel markers for parsing SBCL output */
const RESULT_SENTINEL = "===KOAN-RESULT===";
const ERROR_SENTINEL = "===KOAN-ERROR===";

export interface LispExecutionResult {
  success: boolean;
  output: string;       // printed output (format, print, etc.)
  result: string;       // the return value as a string
  error?: string;       // error message if any
  rawStdout: string;
  rawStderr: string;
}

export async function executeLisp(
  code: string,
  environment?: string,
  bindings?: string,
  timeoutMs: number = 5000,
): Promise<LispExecutionResult> {
  // Build the full SBCL program
  const fullCode = buildProgram(code, environment, bindings);

  // Spawn SBCL with memory limit
  // IMPORTANT: --dynamic-space-size is a C runtime option and MUST come
  // before any Lisp options (--noinform, --script, etc.)
  // --script /dev/stdin reads from stdin, suppresses REPL prompts, and
  // exits after evaluation (no need for explicit sb-ext:exit).
  const proc = Bun.spawn(
    ["sbcl", "--dynamic-space-size", "128", "--noinform", "--no-userinit", "--no-sysinit", "--script", "/dev/stdin"],
    {
      stdout: "pipe",
      stderr: "pipe",
      stdin: new Response(fullCode),
      env: { ...process.env, HOME: "/tmp" },
    }
  );

  // Race against timeout
  const timeoutPromise = new Promise<never>((_, reject) =>
    setTimeout(() => {
      proc.kill();
      reject(new Error(`Execution timed out after ${timeoutMs}ms`));
    }, timeoutMs)
  );

  try {
    const exitCode = await Promise.race([proc.exited, timeoutPromise]);
    const stdout = await new Response(proc.stdout).text();
    const stderr = await new Response(proc.stderr).text();
    return parseOutput(stdout, stderr, exitCode as number);
  } catch (error) {
    return {
      success: false,
      output: "",
      result: "",
      error: error instanceof Error ? error.message : String(error),
      rawStdout: "",
      rawStderr: "",
    };
  }
}

function buildProgram(code: string, environment?: string, bindings?: string): string {
  const parts = [SECURITY_PREAMBLE];
  if (bindings) parts.push(bindings);
  if (environment) parts.push(environment);

  // Wrap learner code in output capture.
  // We save real stdout before rebinding *standard-output* so that
  // learner print/format calls are captured, but our sentinel output
  // goes to the actual stdout for parsing.
  parts.push(`
(let ((koan-real-stdout *standard-output*))
  (handler-case
    (let ((*standard-output* (make-string-output-stream)))
      (let ((result (progn ${code})))
        (let ((printed-output (get-output-stream-string *standard-output*)))
          (format koan-real-stdout "~a~%" printed-output)
          (format koan-real-stdout "${RESULT_SENTINEL}~a~%" (prin1-to-string result)))))
    (error (e)
      (format koan-real-stdout "${ERROR_SENTINEL}~a~%" e))))
`);

  return parts.join("\n");
}

function parseOutput(stdout: string, stderr: string, exitCode: number): LispExecutionResult {
  const lines = stdout.split("\n");
  let output = "";
  let result = "";
  let error: string | undefined;

  for (const line of lines) {
    if (line.startsWith(RESULT_SENTINEL)) {
      result = line.slice(RESULT_SENTINEL.length);
    } else if (line.startsWith(ERROR_SENTINEL)) {
      error = line.slice(ERROR_SENTINEL.length);
    } else if (line.trim()) {
      output += (output ? "\n" : "") + line;
    }
  }

  // Check stderr for SBCL errors
  if (!error && stderr.trim() && exitCode !== 0) {
    error = stderr.trim();
  }

  return {
    success: !error && exitCode === 0,
    output,
    result,
    error,
    rawStdout: stdout,
    rawStderr: stderr,
  };
}

/** Check if SBCL is installed and reachable */
export async function checkSBCL(): Promise<{ available: boolean; version?: string; error?: string }> {
  try {
    const proc = Bun.spawn(["sbcl", "--version"], { stdout: "pipe", stderr: "pipe" });
    const exitCode = await proc.exited;
    const stdout = await new Response(proc.stdout).text();
    if (exitCode === 0) {
      return { available: true, version: stdout.trim() };
    }
    return { available: false, error: `SBCL exited with code ${exitCode}` };
  } catch {
    return { available: false, error: "SBCL not found. Install with: brew install sbcl" };
  }
}
