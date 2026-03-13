/**
 * Persistent REPL — Keeps a single SBCL process alive for instant evaluation
 *
 * Instead of spawning a fresh SBCL for every eval (~1-2s cold start), this
 * keeps one process alive with stdin/stdout pipes. Evaluations complete in
 * <100ms since the Lisp image is already loaded.
 *
 * Protocol:
 *   Write wrapped code to stdin → read stdout until ===KOAN-READY=== sentinel
 *   Results come as ===KOAN-RESULT===<value> or ===KOAN-ERROR===<message>
 *
 * Safety:
 *   - Same sandbox package (:shadow dangerous functions)
 *   - 5s timeout per eval (kill + auto-restart)
 *   - Single eval queue (one at a time)
 *   - Crash recovery with auto-restart
 */

const RESULT_SENTINEL = "===KOAN-RESULT===";
const ERROR_SENTINEL = "===KOAN-ERROR===";
const READY_SENTINEL = "===KOAN-READY===";

/** Security preamble — same as lisp-executor.ts */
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

/** Startup code that sets up the REPL protocol */
const REPL_SETUP = `
(defvar *koan-real-stdout* *standard-output*)
(defun koan-eval-wrapper (code-string)
  "Evaluate CODE-STRING, capturing output and using sentinel protocol."
  (handler-case
    (let ((*standard-output* (make-string-output-stream)))
      (let ((result (eval (read-from-string code-string))))
        (let ((printed-output (get-output-stream-string *standard-output*)))
          (when (> (length printed-output) 0)
            (format *koan-real-stdout* "~a" printed-output))
          (format *koan-real-stdout* "${RESULT_SENTINEL}~a~%" (prin1-to-string result)))))
    (error (e)
      (format *koan-real-stdout* "${ERROR_SENTINEL}~a~%" e)))
  (format *koan-real-stdout* "${READY_SENTINEL}~%")
  (force-output *koan-real-stdout*))
(format *koan-real-stdout* "${READY_SENTINEL}~%")
(force-output *koan-real-stdout*)
`;

export interface ReplEvalResult {
  success: boolean;
  output: string;
  result: string;
  error?: string;
  timeMs: number;
}

export type ReplState = "starting" | "ready" | "evaluating" | "crashed" | "stopped";

type StateListener = (state: ReplState) => void;

interface QueuedEval {
  code: string;
  resolve: (result: ReplEvalResult) => void;
  reject: (error: Error) => void;
}

export class PersistentRepl {
  private proc: any = null;
  private state: ReplState = "stopped";
  private stateListeners: Set<StateListener> = new Set();
  private buffer = "";
  private pendingResolve: ((result: ReplEvalResult) => void) | null = null;
  private pendingReject: ((error: Error) => void) | null = null;
  private evalStartTime = 0;
  private timeoutTimer: ReturnType<typeof setTimeout> | null = null;
  private queue: QueuedEval[] = [];
  private currentChallenge: { environment?: string; bindings?: string } | null = null;
  private evalTimeoutMs: number;

  constructor(options?: { evalTimeoutMs?: number }) {
    this.evalTimeoutMs = options?.evalTimeoutMs ?? 5000;
  }

  getState(): ReplState {
    return this.state;
  }

  onStateChange(listener: StateListener): () => void {
    this.stateListeners.add(listener);
    return () => this.stateListeners.delete(listener);
  }

  private setState(state: ReplState) {
    this.state = state;
    for (const listener of this.stateListeners) {
      listener(state);
    }
  }

  async start(): Promise<void> {
    if (this.proc) return;

    this.setState("starting");
    this.buffer = "";

    this.proc = Bun.spawn(
      ["sbcl", "--dynamic-space-size", "128", "--noinform", "--no-userinit", "--no-sysinit"],
      {
        stdout: "pipe",
        stderr: "pipe",
        stdin: "pipe",
        env: { ...process.env, HOME: "/tmp" },
      }
    );

    // Handle process exit for crash recovery
    this.proc.exited.then((exitCode: number) => {
      const wasRunning = this.state !== "stopped";
      this.proc = null;

      if (this.pendingReject) {
        this.pendingReject(new Error(`SBCL process exited with code ${exitCode}`));
        this.pendingResolve = null;
        this.pendingReject = null;
      }

      if (this.timeoutTimer) {
        clearTimeout(this.timeoutTimer);
        this.timeoutTimer = null;
      }

      if (wasRunning) {
        this.setState("crashed");
        console.error(`[persistent-repl] SBCL exited (code ${exitCode}), auto-restarting...`);
        // Auto-restart after crash
        setTimeout(() => this.restart(), 500);
      }
    });

    // Start reading stdout
    this.readStdout();

    // Send security preamble + REPL setup
    await this.writeToStdin(SECURITY_PREAMBLE + "\n" + REPL_SETUP);

    // Wait for initial READY sentinel
    await new Promise<void>((resolve, reject) => {
      const timeout = setTimeout(() => {
        reject(new Error("SBCL startup timed out"));
      }, 10000);

      const checkReady = () => {
        if (this.buffer.includes(READY_SENTINEL)) {
          clearTimeout(timeout);
          this.buffer = "";
          resolve();
        } else {
          setTimeout(checkReady, 50);
        }
      };
      checkReady();
    });

    this.setState("ready");
    console.log("[persistent-repl] SBCL ready");
  }

  async stop(): Promise<void> {
    this.setState("stopped");

    // Reject any pending eval
    if (this.pendingReject) {
      this.pendingReject(new Error("REPL stopped"));
      this.pendingResolve = null;
      this.pendingReject = null;
    }

    // Reject queued evals
    for (const queued of this.queue) {
      queued.reject(new Error("REPL stopped"));
    }
    this.queue = [];

    if (this.timeoutTimer) {
      clearTimeout(this.timeoutTimer);
      this.timeoutTimer = null;
    }

    if (this.proc) {
      try {
        await this.writeToStdin("(sb-ext:exit)\n");
      } catch {
        // Process may already be dead
      }
      // Give it a moment to exit gracefully, then force kill
      const exitPromise = this.proc.exited;
      const forceKill = setTimeout(() => {
        if (this.proc) this.proc.kill();
      }, 1000);
      await exitPromise;
      clearTimeout(forceKill);
      this.proc = null;
    }
  }

  async restart(): Promise<void> {
    await this.stop();
    await this.start();

    // Reload current challenge environment if any
    if (this.currentChallenge) {
      await this.loadEnvironment(
        this.currentChallenge.environment,
        this.currentChallenge.bindings
      );
    }
  }

  async eval(code: string): Promise<ReplEvalResult> {
    if (this.state === "stopped" || this.state === "crashed") {
      throw new Error("REPL is not running");
    }

    // Queue if busy
    if (this.state === "evaluating") {
      return new Promise<ReplEvalResult>((resolve, reject) => {
        this.queue.push({ code, resolve, reject });
      });
    }

    return this.executeEval(code);
  }

  private async executeEval(code: string): Promise<ReplEvalResult> {
    if (!this.proc) throw new Error("No SBCL process");

    this.setState("evaluating");
    this.buffer = "";
    this.evalStartTime = performance.now();

    return new Promise<ReplEvalResult>((resolve, reject) => {
      this.pendingResolve = resolve;
      this.pendingReject = reject;

      // Set timeout
      this.timeoutTimer = setTimeout(() => {
        this.timeoutTimer = null;
        if (this.pendingReject) {
          this.pendingReject(new Error(`Evaluation timed out after ${this.evalTimeoutMs}ms`));
          this.pendingResolve = null;
          this.pendingReject = null;
        }
        // Kill and restart
        if (this.proc) this.proc.kill();
      }, this.evalTimeoutMs);

      // Escape code for Lisp string (double backslashes and quotes)
      const escaped = code.replace(/\\/g, "\\\\").replace(/"/g, '\\"');

      // Send eval command
      this.writeToStdin(`(koan-eval-wrapper "${escaped}")\n`).catch((err) => {
        if (this.pendingReject) {
          this.pendingReject(err);
          this.pendingResolve = null;
          this.pendingReject = null;
        }
      });
    });
  }

  async loadChallenge(challengeId: string, environment?: string, bindings?: string): Promise<void> {
    this.currentChallenge = { environment, bindings };
    await this.resetSandbox();
    await this.loadEnvironment(environment, bindings);
  }

  async resetSandbox(): Promise<void> {
    // Clear user-defined symbols in sandbox package
    const resetCode = `
(in-package :sandbox)
(do-symbols (s (find-package :sandbox))
  (when (eq (symbol-package s) (find-package :sandbox))
    (unless (member s '(open delete-file rename-file load koan-eval-wrapper))
      (when (boundp s) (makunbound s))
      (when (fboundp s) (fmakunbound s)))))
(format *koan-real-stdout* "${READY_SENTINEL}~%")
(force-output *koan-real-stdout*)
`;
    if (!this.proc) return;

    this.buffer = "";
    await this.writeToStdin(resetCode);
    await this.waitForReady(5000);
  }

  private async loadEnvironment(environment?: string, bindings?: string): Promise<void> {
    if (!this.proc) return;

    if (bindings) {
      this.buffer = "";
      const code = `(in-package :sandbox)\n${bindings}\n(format *koan-real-stdout* "${READY_SENTINEL}~%")\n(force-output *koan-real-stdout*)\n`;
      await this.writeToStdin(code);
      await this.waitForReady(5000);
    }

    if (environment) {
      this.buffer = "";
      const code = `(in-package :sandbox)\n${environment}\n(format *koan-real-stdout* "${READY_SENTINEL}~%")\n(force-output *koan-real-stdout*)\n`;
      await this.writeToStdin(code);
      await this.waitForReady(5000);
    }
  }

  private async waitForReady(timeoutMs: number): Promise<void> {
    return new Promise<void>((resolve, reject) => {
      const timeout = setTimeout(() => {
        reject(new Error("Timed out waiting for SBCL ready"));
      }, timeoutMs);

      const check = () => {
        if (this.buffer.includes(READY_SENTINEL)) {
          clearTimeout(timeout);
          this.buffer = "";
          resolve();
        } else {
          setTimeout(check, 20);
        }
      };
      check();
    });
  }

  private async writeToStdin(data: string): Promise<void> {
    if (!this.proc?.stdin) throw new Error("No stdin available");
    const writer = this.proc.stdin.getWriter();
    await writer.write(new TextEncoder().encode(data));
    writer.releaseLock();
  }

  private async readStdout(): Promise<void> {
    if (!this.proc?.stdout) return;

    const reader = this.proc.stdout.getReader();
    const decoder = new TextDecoder();

    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const text = decoder.decode(value, { stream: true });
        this.buffer += text;

        // Check if we got a complete response (READY sentinel)
        if (this.pendingResolve && this.buffer.includes(READY_SENTINEL)) {
          const timeMs = performance.now() - this.evalStartTime;

          if (this.timeoutTimer) {
            clearTimeout(this.timeoutTimer);
            this.timeoutTimer = null;
          }

          const result = this.parseBuffer();
          result.timeMs = timeMs;

          const resolve = this.pendingResolve;
          this.pendingResolve = null;
          this.pendingReject = null;
          this.buffer = "";

          this.setState("ready");
          resolve(result);

          // Process next in queue
          this.processQueue();
        }
      }
    } catch {
      // Reader closed — process exited
    }
  }

  private parseBuffer(): ReplEvalResult {
    const lines = this.buffer.split("\n");
    let output = "";
    let result = "";
    let error: string | undefined;

    for (const line of lines) {
      if (line.startsWith(RESULT_SENTINEL)) {
        result = line.slice(RESULT_SENTINEL.length);
      } else if (line.startsWith(ERROR_SENTINEL)) {
        error = line.slice(ERROR_SENTINEL.length);
      } else if (line.startsWith(READY_SENTINEL)) {
        // Skip
      } else if (line.trim()) {
        output += (output ? "\n" : "") + line;
      }
    }

    return {
      success: !error,
      output,
      result,
      error,
      timeMs: 0,
    };
  }

  private processQueue(): void {
    if (this.queue.length === 0) return;

    const next = this.queue.shift()!;
    this.executeEval(next.code).then(next.resolve).catch(next.reject);
  }
}
