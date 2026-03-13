/**
 * WebSocket REPL Connection Store (Svelte 5 runes)
 *
 * Manages a persistent WebSocket connection to the server's SBCL REPL.
 * Provides eval, validate, load-challenge, and reset operations with
 * correlation IDs for matching responses to requests.
 */

export type ConnectionStatus = "disconnected" | "connecting" | "ready" | "evaluating";

export interface ReplEvalResult {
  success: boolean;
  output: string;
  result: string;
  error?: string;
  timeMs: number;
}

export interface ValidationResult {
  passed: boolean;
  message: string;
  details?: { label: string; passed: boolean; expected?: string; actual?: string }[];
}

interface PendingRequest {
  resolve: (value: any) => void;
  reject: (error: Error) => void;
  timer: ReturnType<typeof setTimeout>;
}

function createReplConnection() {
  let ws: WebSocket | null = null;
  let status = $state<ConnectionStatus>("disconnected");
  let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  let reconnectAttempts = 0;
  const pending = new Map<string, PendingRequest>();
  const MAX_RECONNECT_DELAY = 10000;

  function getWsUrl(): string {
    const proto = window.location.protocol === "https:" ? "wss:" : "ws:";
    return `${proto}//${window.location.host}/ws/repl`;
  }

  function connect() {
    if (ws?.readyState === WebSocket.OPEN || ws?.readyState === WebSocket.CONNECTING) return;

    status = "connecting";

    ws = new WebSocket(getWsUrl());

    ws.onopen = () => {
      reconnectAttempts = 0;
      // Status will be set to "ready" when we receive a status message from server
    };

    ws.onmessage = (event) => {
      let msg: any;
      try {
        msg = JSON.parse(event.data);
      } catch {
        return;
      }

      // Handle status updates from server
      if (msg.type === "status") {
        if (msg.state === "ready") {
          status = "ready";
        } else if (msg.state === "evaluating") {
          status = "evaluating";
        } else if (msg.state === "starting" || msg.state === "crashed") {
          status = "connecting";
        }
        return;
      }

      // Resolve pending requests by correlation ID
      if (msg.id && pending.has(msg.id)) {
        const req = pending.get(msg.id)!;
        pending.delete(msg.id);
        clearTimeout(req.timer);
        req.resolve(msg);
        return;
      }
    };

    ws.onclose = () => {
      ws = null;
      status = "disconnected";

      // Reject all pending requests
      for (const [id, req] of pending) {
        clearTimeout(req.timer);
        req.reject(new Error("WebSocket disconnected"));
      }
      pending.clear();

      // Auto-reconnect with exponential backoff
      const delay = Math.min(1000 * Math.pow(2, reconnectAttempts), MAX_RECONNECT_DELAY);
      reconnectAttempts++;
      reconnectTimer = setTimeout(connect, delay);
    };

    ws.onerror = () => {
      // onclose will fire after this
    };
  }

  function disconnect() {
    if (reconnectTimer) {
      clearTimeout(reconnectTimer);
      reconnectTimer = null;
    }
    reconnectAttempts = 0;

    if (ws) {
      ws.onclose = null; // Prevent auto-reconnect
      ws.close();
      ws = null;
    }

    // Reject all pending
    for (const [id, req] of pending) {
      clearTimeout(req.timer);
      req.reject(new Error("Disconnected"));
    }
    pending.clear();
    status = "disconnected";
  }

  function send<T>(msg: Record<string, any>, timeoutMs = 10000): Promise<T> {
    return new Promise((resolve, reject) => {
      if (!ws || ws.readyState !== WebSocket.OPEN) {
        reject(new Error("WebSocket not connected"));
        return;
      }

      const id = crypto.randomUUID();
      const timer = setTimeout(() => {
        pending.delete(id);
        reject(new Error("Request timed out"));
      }, timeoutMs);

      pending.set(id, { resolve, reject, timer });
      ws.send(JSON.stringify({ ...msg, id }));
    });
  }

  async function evalCode(code: string): Promise<ReplEvalResult> {
    const msg = await send<any>({ type: "eval", code });
    return {
      success: msg.success,
      output: msg.output,
      result: msg.result,
      error: msg.error,
      timeMs: msg.timeMs,
    };
  }

  async function validateCode(challengeId: string, code: string): Promise<ValidationResult> {
    const msg = await send<any>({ type: "validate", challengeId, code });
    return {
      passed: msg.passed,
      message: msg.message,
      details: msg.details,
    };
  }

  async function loadChallenge(challengeId: string): Promise<void> {
    await send({ type: "load-challenge", challengeId });
  }

  async function resetSandbox(): Promise<void> {
    await send({ type: "reset" });
  }

  return {
    get status() { return status; },
    get connected() { return status === "ready" || status === "evaluating"; },
    connect,
    disconnect,
    evalCode,
    validateCode,
    loadChallenge,
    resetSandbox,
  };
}

export const replConnection = createReplConnection();
