<script>
  /**
   * EnvironmentPanel.svelte
   *
   * Displays the pre-loaded Lisp environment (prelude code) that runs before
   * the learner's code for a challenge. Shows what functions, variables, and
   * macros are available so the learner understands their working context.
   *
   * Svelte 5 runes: uses $props() for reactive props and $state() for local
   * reactive state. No stores or legacy `export let` syntax.
   *
   * Props:
   *   - environment: string — The Lisp prelude source code (defun, defmacro, etc.)
   *   - bindings: string   — Variable definitions like defvar / defparameter forms
   */

  let { environment = '', bindings = '' } = $props();

  /** Whether the panel body is expanded. Collapsed by default to save space. */
  let expanded = $state(false);

  /**
   * Count how many top-level definitions appear in a block of Lisp code.
   * We look for (defun ...), (defvar ...), (defmacro ...), (defparameter ...).
   * The regex matches an opening paren followed by the keyword, ensuring we
   * don't accidentally match substrings inside symbol names by requiring a
   * word boundary (\b) or whitespace after the keyword.
   */
  function countDefinitions(code) {
    if (!code) return 0;
    const pattern = /\(\s*(defun|defvar|defmacro|defparameter|defmethod|defclass)\b/gi;
    const matches = code.match(pattern);
    return matches ? matches.length : 0;
  }

  /**
   * Basic Lisp syntax highlighting via string replacement.
   *
   * Order matters — we process comments and strings first so that keywords
   * inside them are not double-wrapped in <span> tags. Each token type gets
   * a CSS class that maps to a Tokyo Night palette colour.
   */
  function highlightLisp(code) {
    if (!code) return '';

    // Escape HTML entities first so <, >, & in code don't break markup.
    let html = code
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

    // Placeholder approach: replace special tokens with placeholders, then
    // restore them after keyword colouring to avoid nested spans.
    const placeholders = [];

    function placeholder(match, cls) {
      const idx = placeholders.length;
      placeholders.push(`<span class="${cls}">${match}</span>`);
      return `\x00PH${idx}\x00`;
    }

    // 1. Line comments: ; to end of line
    html = html.replace(/;[^\n]*/g, (m) => placeholder(m, 'hl-comment'));

    // 2. Strings: "..." (handles escaped quotes)
    html = html.replace(/"(?:[^"\\]|\\.)*"/g, (m) => placeholder(m, 'hl-string'));

    // 3. Definition forms — purple
    html = html.replace(
      /\b(defun|defvar|defmacro|defparameter|defmethod|defclass|defgeneric|defpackage|in-package)\b/g,
      (m) => placeholder(m, 'hl-def')
    );

    // 4. Common Lisp keywords / special forms — orange
    html = html.replace(
      /\b(let|let\*|setq|setf|if|when|unless|cond|case|loop|do|dolist|dotimes|progn|block|return-from|lambda|funcall|apply|format|nil|t|quote|eval|values|multiple-value-bind)\b/g,
      (m) => placeholder(m, 'hl-keyword')
    );

    // 5. &-keywords (e.g. &optional, &rest, &key) — cyan
    html = html.replace(
      /&amp;(optional|rest|key|body|allow-other-keys)\b/g,
      (m) => placeholder(m, 'hl-ampkw')
    );

    // 6. :keyword symbols — cyan
    html = html.replace(
      /:[a-zA-Z_\-]+/g,
      (m) => placeholder(m, 'hl-symbol')
    );

    // 7. Numbers — orange
    html = html.replace(
      /\b(\d+(?:\.\d+)?)\b/g,
      (m) => placeholder(m, 'hl-number')
    );

    // Restore placeholders
    html = html.replace(/\x00PH(\d+)\x00/g, (_, idx) => placeholders[Number(idx)]);

    return html;
  }

  /**
   * Derive the summary text shown next to the header when collapsed.
   * e.g. "3 definitions loaded"
   */
  function summaryText(env, bind) {
    const total = countDefinitions(env) + countDefinitions(bind);
    if (total === 0) return 'no definitions';
    if (total === 1) return '1 definition loaded';
    return `${total} definitions loaded`;
  }
</script>

<section class="environment-panel" class:expanded>
  <!-- Header row: always visible, acts as the toggle button -->
  <button
    class="panel-header"
    onclick={() => (expanded = !expanded)}
    aria-expanded={expanded}
    aria-controls="environment-body"
  >
    <span class="header-left">
      <svg
        class="chevron"
        class:chevron-open={expanded}
        width="16"
        height="16"
        viewBox="0 0 16 16"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M6 4l4 4-4 4"
          stroke="currentColor"
          stroke-width="1.5"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>
      <span class="header-title">Environment</span>
    </span>

    {#if !expanded}
      <span class="header-summary">{summaryText(environment, bindings)}</span>
    {/if}
  </button>

  <!-- Collapsible body -->
  {#if expanded}
    <div id="environment-body" class="panel-body">
      {#if environment}
        <div class="code-section">
          <pre><code class="lisp">{@html highlightLisp(environment)}</code></pre>
        </div>
      {/if}

      {#if bindings}
        <div class="code-section">
          <h4 class="section-label">Bindings</h4>
          <pre><code class="lisp">{@html highlightLisp(bindings)}</code></pre>
        </div>
      {/if}

      {#if !environment && !bindings}
        <p class="empty-message">No environment prelude for this challenge.</p>
      {/if}
    </div>
  {/if}
</section>

<style>
  /* ------------------------------------------------------------------ */
  /* Panel container                                                     */
  /* ------------------------------------------------------------------ */
  .environment-panel {
    background: var(--bg-secondary, #24283b);
    border: 1px solid var(--border, #3b4261);
    border-radius: var(--radius, 8px);
    overflow: hidden;
  }

  /* ------------------------------------------------------------------ */
  /* Header / toggle button                                              */
  /* ------------------------------------------------------------------ */
  .panel-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
    padding: 10px 14px;
    background: transparent;
    border: none;
    cursor: pointer;
    color: var(--text-secondary, #a9b1d6);
    font-family: inherit;
    font-size: 0.85rem;
    line-height: 1.4;
    text-align: left;
    transition: background 0.15s ease;
  }

  .panel-header:hover {
    background: var(--bg-tertiary, #292e42);
  }

  .header-left {
    display: flex;
    align-items: center;
    gap: 6px;
  }

  .header-title {
    font-weight: 600;
    color: var(--text-primary, #c0caf5);
    letter-spacing: 0.02em;
  }

  .header-summary {
    font-size: 0.78rem;
    color: var(--text-muted, #565f89);
    margin-left: auto;
  }

  /* Chevron rotation */
  .chevron {
    flex-shrink: 0;
    transition: transform 0.2s ease;
    color: var(--text-muted, #565f89);
  }

  .chevron-open {
    transform: rotate(90deg);
  }

  /* ------------------------------------------------------------------ */
  /* Panel body                                                          */
  /* ------------------------------------------------------------------ */
  .panel-body {
    padding: 0 14px 14px;
  }

  .code-section + .code-section {
    margin-top: 12px;
  }

  .section-label {
    margin: 0 0 6px;
    font-size: 0.75rem;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: var(--text-muted, #565f89);
  }

  pre {
    margin: 0;
    padding: 12px;
    background: var(--bg-primary, #1a1b26);
    border-radius: var(--radius, 8px);
    overflow-x: auto;
    scrollbar-width: thin;
  }

  code.lisp {
    font-family: var(--font-mono, 'JetBrains Mono', 'Fira Code', 'Cascadia Code', monospace);
    font-size: 0.82rem;
    line-height: 1.55;
    color: var(--text-primary, #c0caf5);
    white-space: pre;
    tab-size: 2;
  }

  .empty-message {
    margin: 4px 0 0;
    font-size: 0.8rem;
    color: var(--text-muted, #565f89);
    font-style: italic;
  }

  /* ------------------------------------------------------------------ */
  /* Syntax-highlighting token colours (Tokyo Night)                     */
  /* ------------------------------------------------------------------ */
  :global(.hl-comment) {
    color: var(--text-muted, #565f89);
    font-style: italic;
  }

  :global(.hl-string) {
    color: var(--accent-green, #9ece6a);
  }

  :global(.hl-def) {
    color: var(--accent-purple, #bb9af7);
    font-weight: 600;
  }

  :global(.hl-keyword) {
    color: var(--accent-orange, #ff9e64);
  }

  :global(.hl-ampkw) {
    color: var(--accent-cyan, #7dcfff);
  }

  :global(.hl-symbol) {
    color: var(--accent-cyan, #7dcfff);
  }

  :global(.hl-number) {
    color: var(--accent-orange, #ff9e64);
  }
</style>
