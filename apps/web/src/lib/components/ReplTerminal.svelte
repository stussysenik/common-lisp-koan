<script lang="ts">
  import { replConnection } from '$lib/stores/repl-connection.js';
  import { onMount } from 'svelte';

  let {
    challengeId = '',
    starterCode = '',
    taskDescription = '',
    onValidationResult = (_r: any) => {},
    onInputChange = (_s: string) => {},
  } = $props<{
    challengeId: string;
    starterCode: string;
    taskDescription: string;
    onValidationResult?: (result: any) => void;
    onInputChange?: (input: string) => void;
  }>();

  // --- REPL state ---
  interface HistoryEntry {
    type: 'system' | 'input' | 'result' | 'error' | 'info';
    text: string;
  }

  let history = $state<HistoryEntry[]>([]);
  let currentInput = $state('');
  let commandHistory = $state<string[]>([]);
  let historyIndex = $state(-1);
  let scrollContainer: HTMLDivElement;
  let inputEl: HTMLTextAreaElement;

  const PROMPT = 'SANDBOX> ';
  const CONTINUATION = '...... ';

  // --- Challenge loading ---
  let loadedChallengeId = $state('');

  $effect(() => {
    if (challengeId && challengeId !== loadedChallengeId) {
      loadNewChallenge(challengeId);
    }
  });

  async function loadNewChallenge(id: string) {
    loadedChallengeId = id;
    history = [];

    // Show challenge intro
    history.push({ type: 'system', text: `;; Challenge: ${id}` });
    if (taskDescription) {
      history.push({ type: 'system', text: `;; ${taskDescription}` });
    }
    if (starterCode) {
      history.push({ type: 'system', text: `;; Starter code:` });
      for (const line of starterCode.split('\n')) {
        history.push({ type: 'info', text: `;;   ${line}` });
      }
    }
    history.push({ type: 'system', text: '' });

    // Load environment via WebSocket
    if (replConnection.connected) {
      try {
        history.push({ type: 'system', text: ';; Loading environment...' });
        await replConnection.loadChallenge(id);
        history.push({ type: 'system', text: ';; Environment ready.' });
        history.push({ type: 'system', text: '' });
      } catch (e) {
        history.push({ type: 'error', text: `Failed to load environment: ${e}` });
      }
    }

    scrollToBottom();
  }

  // --- Auto-scroll ---
  function scrollToBottom() {
    requestAnimationFrame(() => {
      if (scrollContainer) {
        scrollContainer.scrollTop = scrollContainer.scrollHeight;
      }
    });
  }

  $effect(() => {
    // Trigger scroll on any history change
    if (history.length) scrollToBottom();
  });

  // --- Paren balancing ---
  function getParenDepth(code: string): number {
    let depth = 0;
    let inString = false;
    let inComment = false;
    let escape = false;

    for (let i = 0; i < code.length; i++) {
      const ch = code[i];

      if (escape) {
        escape = false;
        continue;
      }

      if (ch === '\\' && inString) {
        escape = true;
        continue;
      }

      if (ch === '\n') {
        inComment = false;
        continue;
      }

      if (inComment) continue;

      if (ch === ';' && !inString) {
        inComment = true;
        continue;
      }

      if (ch === '"') {
        inString = !inString;
        continue;
      }

      if (inString) continue;

      if (ch === '(') depth++;
      else if (ch === ')') depth--;
    }

    return depth;
  }

  // --- Input handling ---
  function handleKeydown(e: KeyboardEvent) {
    // Ctrl+L: Clear
    if (e.ctrlKey && e.key === 'l') {
      e.preventDefault();
      history = [];
      return;
    }

    // Up arrow: History navigation
    if (e.key === 'ArrowUp' && !currentInput.includes('\n')) {
      e.preventDefault();
      if (commandHistory.length > 0) {
        if (historyIndex === -1) {
          historyIndex = commandHistory.length - 1;
        } else if (historyIndex > 0) {
          historyIndex--;
        }
        currentInput = commandHistory[historyIndex];
        onInputChange(currentInput);
      }
      return;
    }

    // Down arrow: History navigation
    if (e.key === 'ArrowDown' && !currentInput.includes('\n')) {
      e.preventDefault();
      if (historyIndex >= 0) {
        if (historyIndex < commandHistory.length - 1) {
          historyIndex++;
          currentInput = commandHistory[historyIndex];
        } else {
          historyIndex = -1;
          currentInput = '';
        }
        onInputChange(currentInput);
      }
      return;
    }

    // Tab: Insert 2 spaces
    if (e.key === 'Tab') {
      e.preventDefault();
      const start = inputEl.selectionStart;
      const end = inputEl.selectionEnd;
      currentInput = currentInput.substring(0, start) + '  ' + currentInput.substring(end);
      requestAnimationFrame(() => {
        inputEl.selectionStart = inputEl.selectionEnd = start + 2;
      });
      return;
    }

    // Enter: Submit or newline
    if (e.key === 'Enter' && !e.shiftKey) {
      const trimmed = currentInput.trim();
      if (!trimmed) {
        e.preventDefault();
        return;
      }

      const depth = getParenDepth(currentInput);
      if (depth > 0) {
        // Unbalanced — insert newline for multi-line
        return; // Let default behavior add newline
      }

      e.preventDefault();
      submitExpression(currentInput);
    }
  }

  async function submitExpression(expr: string) {
    const trimmed = expr.trim();
    if (!trimmed) return;

    // Add to command history
    commandHistory = [...commandHistory, trimmed];
    historyIndex = -1;

    // Show input in history
    const lines = trimmed.split('\n');
    history.push({ type: 'input', text: PROMPT + lines[0] });
    for (let i = 1; i < lines.length; i++) {
      history.push({ type: 'input', text: CONTINUATION + lines[i] });
    }

    currentInput = '';
    onInputChange('');
    scrollToBottom();

    // Eval via WebSocket
    if (!replConnection.connected) {
      history.push({ type: 'error', text: 'Not connected to REPL server' });
      scrollToBottom();
      return;
    }

    try {
      const result = await replConnection.evalCode(trimmed);

      if (result.output) {
        history.push({ type: 'info', text: result.output });
      }

      if (result.success) {
        history.push({ type: 'result', text: result.result });
      } else if (result.error) {
        history.push({ type: 'error', text: result.error });
      }
    } catch (e) {
      history.push({ type: 'error', text: `Error: ${e instanceof Error ? e.message : e}` });
    }

    scrollToBottom();
  }

  // --- Check Solution ---
  async function checkSolution() {
    if (!replConnection.connected || !challengeId) return;

    // Collect all user inputs as the "solution"
    const userCode = commandHistory.join('\n');
    if (!userCode.trim()) {
      history.push({ type: 'system', text: ';; No code to check. Type some expressions first.' });
      scrollToBottom();
      return;
    }

    history.push({ type: 'system', text: ';; Checking solution...' });
    scrollToBottom();

    try {
      const result = await replConnection.validateCode(challengeId, userCode);
      if (result.passed) {
        history.push({ type: 'result', text: `PASSED: ${result.message}` });
      } else {
        history.push({ type: 'error', text: `FAILED: ${result.message}` });
      }
      if (result.details) {
        for (const d of result.details) {
          const icon = d.passed ? 'OK' : 'FAIL';
          history.push({
            type: d.passed ? 'result' : 'error',
            text: `  [${icon}] ${d.label}${!d.passed && d.expected ? ` — expected: ${d.expected}, got: ${d.actual}` : ''}`,
          });
        }
      }
      onValidationResult(result);
    } catch (e) {
      history.push({ type: 'error', text: `Validation error: ${e}` });
    }

    scrollToBottom();
  }

  // --- Focus management ---
  function focusInput() {
    inputEl?.focus();
  }

  onMount(() => {
    focusInput();
  });

  // --- Handle textarea auto-resize ---
  let inputLines = $derived(currentInput.split('\n').length);
  let inputRows = $derived(Math.max(1, Math.min(inputLines, 8)));

  // Track input changes for SexpViewer
  $effect(() => {
    onInputChange(currentInput);
  });

  // --- Status dot color ---
  let statusColor = $derived(
    replConnection.status === 'ready' ? 'var(--accent-green)' :
    replConnection.status === 'evaluating' ? 'var(--accent-orange)' :
    replConnection.status === 'connecting' ? 'var(--accent-orange)' :
    'var(--accent-red)'
  );

  let statusLabel = $derived(
    replConnection.status === 'ready' ? 'connected' :
    replConnection.status === 'evaluating' ? 'evaluating...' :
    replConnection.status === 'connecting' ? 'connecting...' :
    'disconnected'
  );
</script>

<!-- svelte-ignore a11y_click_events_have_key_events -->
<!-- svelte-ignore a11y_no_static_element_interactions -->
<div class="repl-terminal" onclick={focusInput}>
  <div class="repl-terminal__header">
    <div class="repl-terminal__title">
      <span>REPL</span>
      <span class="repl-terminal__status-dot" style="background: {statusColor}"></span>
      <span class="repl-terminal__status-label">{statusLabel}</span>
    </div>
    <button class="btn btn--primary btn--sm" onclick={checkSolution} disabled={!replConnection.connected}>
      Check Solution
    </button>
  </div>

  <div class="repl-terminal__body" bind:this={scrollContainer}>
    {#each history as entry}
      <div class="repl-line repl-line--{entry.type}">
        <pre>{entry.text}</pre>
      </div>
    {/each}

    <!-- Active input line -->
    <div class="repl-input-line">
      <span class="repl-prompt">{currentInput.includes('\n') ? CONTINUATION : PROMPT}</span>
      <textarea
        bind:this={inputEl}
        bind:value={currentInput}
        onkeydown={handleKeydown}
        rows={inputRows}
        class="repl-input"
        spellcheck="false"
        autocomplete="off"
        autocapitalize="off"
        placeholder="Type a Lisp expression..."
      ></textarea>
    </div>
  </div>
</div>

<style>
  .repl-terminal {
    display: flex;
    flex-direction: column;
    height: 100%;
    background: var(--bg-primary);
    border: 1px solid var(--border);
    border-radius: var(--radius);
    overflow: hidden;
    font-family: var(--font-mono);
    cursor: text;
  }

  .repl-terminal__header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0.5rem 1rem;
    background: var(--bg-secondary);
    border-bottom: 1px solid var(--border);
    font-size: 0.8rem;
    font-weight: 600;
    color: var(--text-muted);
    flex-shrink: 0;
  }

  .repl-terminal__title {
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }

  .repl-terminal__status-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    display: inline-block;
  }

  .repl-terminal__status-label {
    font-size: 0.7rem;
    font-weight: 400;
  }

  .btn--sm {
    padding: 0.3rem 0.75rem;
    font-size: 0.75rem;
  }

  .repl-terminal__body {
    flex: 1;
    overflow-y: auto;
    padding: 0.75rem;
    display: flex;
    flex-direction: column;
    gap: 0;
  }

  .repl-line pre {
    margin: 0;
    white-space: pre-wrap;
    word-break: break-all;
    font-size: 0.85rem;
    line-height: 1.5;
    font-family: var(--font-mono);
  }

  .repl-line--system pre { color: var(--text-muted); }
  .repl-line--input pre { color: var(--accent-green); }
  .repl-line--result pre { color: var(--accent-cyan); }
  .repl-line--error pre { color: var(--accent-red); }
  .repl-line--info pre { color: var(--text-secondary); }

  .repl-input-line {
    display: flex;
    align-items: flex-start;
    min-height: 1.5em;
  }

  .repl-prompt {
    color: var(--text-muted);
    font-size: 0.85rem;
    line-height: 1.5;
    flex-shrink: 0;
    padding-top: 1px;
    user-select: none;
  }

  .repl-input {
    flex: 1;
    background: transparent;
    border: none;
    outline: none;
    color: var(--accent-green);
    font-family: var(--font-mono);
    font-size: 0.85rem;
    line-height: 1.5;
    resize: none;
    padding: 0;
    margin: 0;
    overflow: hidden;
  }

  .repl-input::placeholder {
    color: var(--border);
  }
</style>
