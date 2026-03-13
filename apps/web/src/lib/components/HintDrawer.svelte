<!--
  HintDrawer.svelte — Progressive hint reveal drawer for Common Lisp Koans

  Slides in from the right edge of the viewport. Hints are revealed one at a time
  via a "Reveal Next Hint" button. Each reveal POSTs to the backend so the server
  can track how many hints the learner consumed (which may affect scoring).

  Svelte 5 runes API — no `export let`, no stores.
-->
<script>
  /**
   * @typedef {{ order: number; text: string }} Hint
   *
   * Props accepted by HintDrawer:
   *  - hints        Ordered list of hint objects for the current challenge.
   *  - challengeId  Used to build the POST endpoint for recording reveals.
   */
  let { hints = [], challengeId = '' } = $props();

  /** Whether the drawer is currently visible. */
  let open = $state(false);

  /** How many hints have been progressively revealed so far. */
  let revealedCount = $state(0);

  /** True while a reveal POST is in-flight (prevents double-clicks). */
  let revealing = $state(false);

  /** Hints sorted by their `order` field so rendering is deterministic. */
  let sortedHints = $derived(
    [...hints].sort((a, b) => a.order - b.order)
  );

  /** The subset of hints the learner has unlocked. */
  let visibleHints = $derived(sortedHints.slice(0, revealedCount));

  /** True when every available hint has already been shown. */
  let allRevealed = $derived(revealedCount >= sortedHints.length);

  // ---------------------------------------------------------------------------
  // Actions
  // ---------------------------------------------------------------------------

  function toggle() {
    open = !open;
  }

  function close() {
    open = false;
  }

  /**
   * Reveal the next hint in the sequence.
   *
   * Fires a POST to `/api/progress/{challengeId}/hint` so the server can
   * record that this learner consumed a hint. The UI updates optimistically —
   * the hint appears immediately while the network request settles in the
   * background.
   */
  async function revealNext() {
    if (allRevealed || revealing) return;

    revealing = true;
    revealedCount += 1;

    try {
      await fetch(`/api/progress/${encodeURIComponent(challengeId)}/hint`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          hintIndex: revealedCount - 1,
          hintOrder: sortedHints[revealedCount - 1]?.order
        })
      });
    } catch (_) {
      // Silently swallow network errors — the hint is already shown
      // optimistically and we don't want to degrade the learning UX.
    } finally {
      revealing = false;
    }
  }

  /**
   * Close the drawer when the user presses Escape.
   * Attached to the overlay so it only fires when the drawer is open.
   */
  function handleKeydown(e) {
    if (e.key === 'Escape') {
      close();
    }
  }
</script>

<!-- Toggle button — always visible, pinned to the right edge -->
<button class="toggle-btn" onclick={toggle} aria-label="Toggle hints drawer">
  <svg
    class="toggle-icon"
    class:rotated={open}
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="2"
    stroke-linecap="round"
    stroke-linejoin="round"
  >
    <circle cx="12" cy="12" r="10" />
    <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
    <line x1="12" y1="17" x2="12.01" y2="17" />
  </svg>
  <span class="toggle-label">Hints</span>
  {#if revealedCount > 0}
    <span class="badge">{revealedCount}</span>
  {/if}
</button>

<!-- Overlay + Drawer — only rendered when open -->
{#if open}
  <!-- svelte-ignore a11y_no_static_element_interactions -->
  <div
    class="overlay"
    onclick={close}
    onkeydown={handleKeydown}
    role="presentation"
  ></div>

  <aside class="drawer" aria-label="Hints drawer">
    <!-- Header -->
    <header class="drawer-header">
      <h2 class="drawer-title">Hints</h2>
      <button class="close-btn" onclick={close} aria-label="Close hints drawer">
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <line x1="18" y1="6" x2="6" y2="18" />
          <line x1="6" y1="6" x2="18" y2="18" />
        </svg>
      </button>
    </header>

    <!-- Hint list -->
    <div class="drawer-body">
      {#if sortedHints.length === 0}
        <p class="empty-state">No hints available for this challenge.</p>
      {:else if revealedCount === 0}
        <p class="empty-state">
          No hints revealed yet. Click the button below to reveal your first
          hint.
        </p>
      {:else}
        <ul class="hint-list">
          {#each visibleHints as hint, i (hint.order)}
            <li class="hint-item fade-in">
              <span class="hint-label">Hint {i + 1}</span>
              <p class="hint-text">{hint.text}</p>
            </li>
          {/each}
        </ul>
      {/if}
    </div>

    <!-- Footer -->
    <footer class="drawer-footer">
      <p class="cost-warning">
        Revealing hints may affect your enlightenment score
      </p>

      <button
        class="reveal-btn"
        onclick={revealNext}
        disabled={allRevealed || revealing}
      >
        {#if allRevealed}
          All Hints Revealed
        {:else if revealing}
          Revealing...
        {:else}
          Reveal Next Hint
          ({revealedCount}/{sortedHints.length})
        {/if}
      </button>
    </footer>
  </aside>
{/if}

<style>
  /* ------------------------------------------------------------------ */
  /* Toggle button                                                       */
  /* ------------------------------------------------------------------ */
  .toggle-btn {
    position: fixed;
    right: 16px;
    top: 50%;
    transform: translateY(-50%);
    z-index: 1000;

    display: flex;
    align-items: center;
    gap: 6px;
    padding: 10px 14px;
    border: 1px solid var(--border, #3b4261);
    border-radius: var(--radius, 8px);
    background: var(--bg-secondary, #24283b);
    color: var(--text-primary, #c0caf5);
    font-family: var(--font-mono, 'JetBrains Mono', 'Fira Code', 'Cascadia Code', monospace);
    font-size: 0.8rem;
    cursor: pointer;
    transition: background 0.2s, border-color 0.2s;
    white-space: nowrap;
  }

  .toggle-btn:hover {
    background: var(--bg-tertiary, #292e42);
    border-color: var(--accent-blue, #7aa2f7);
  }

  .toggle-icon {
    flex-shrink: 0;
    transition: transform 0.25s ease;
  }

  .toggle-icon.rotated {
    transform: rotate(15deg);
  }

  .toggle-label {
    /* Hide label on very narrow screens */
  }

  .badge {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 18px;
    height: 18px;
    padding: 0 5px;
    border-radius: 9px;
    background: var(--accent-purple, #bb9af7);
    color: var(--bg-primary, #1a1b26);
    font-size: 0.65rem;
    font-weight: 700;
    line-height: 1;
  }

  /* ------------------------------------------------------------------ */
  /* Overlay                                                             */
  /* ------------------------------------------------------------------ */
  .overlay {
    position: fixed;
    inset: 0;
    z-index: 1001;
    background: rgba(0, 0, 0, 0.45);
    animation: overlayIn 0.25s ease forwards;
  }

  @keyframes overlayIn {
    from { opacity: 0; }
    to   { opacity: 1; }
  }

  /* ------------------------------------------------------------------ */
  /* Drawer                                                              */
  /* ------------------------------------------------------------------ */
  .drawer {
    position: fixed;
    top: 0;
    right: 0;
    z-index: 1002;

    display: flex;
    flex-direction: column;
    width: 380px;
    max-width: 90vw;
    height: 100vh;
    background: var(--bg-primary, #1a1b26);
    border-left: 1px solid var(--border, #3b4261);
    box-shadow: -4px 0 24px rgba(0, 0, 0, 0.35);
    font-family: var(--font-mono, 'JetBrains Mono', 'Fira Code', 'Cascadia Code', monospace);

    animation: slideIn 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards;
  }

  @keyframes slideIn {
    from { transform: translateX(100%); }
    to   { transform: translateX(0); }
  }

  /* ------------------------------------------------------------------ */
  /* Drawer header                                                       */
  /* ------------------------------------------------------------------ */
  .drawer-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 16px 20px;
    border-bottom: 1px solid var(--border, #3b4261);
    flex-shrink: 0;
  }

  .drawer-title {
    margin: 0;
    font-size: 1rem;
    font-weight: 600;
    color: var(--text-primary, #c0caf5);
    letter-spacing: 0.02em;
  }

  .close-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 32px;
    height: 32px;
    padding: 0;
    border: 1px solid transparent;
    border-radius: var(--radius, 8px);
    background: transparent;
    color: var(--text-muted, #565f89);
    cursor: pointer;
    transition: background 0.15s, color 0.15s, border-color 0.15s;
  }

  .close-btn:hover {
    background: var(--bg-tertiary, #292e42);
    color: var(--text-primary, #c0caf5);
    border-color: var(--border, #3b4261);
  }

  /* ------------------------------------------------------------------ */
  /* Drawer body (scrollable)                                            */
  /* ------------------------------------------------------------------ */
  .drawer-body {
    flex: 1;
    overflow-y: auto;
    padding: 20px;
  }

  .empty-state {
    margin: 0;
    padding: 24px 0;
    text-align: center;
    color: var(--text-muted, #565f89);
    font-size: 0.85rem;
    line-height: 1.6;
  }

  .hint-list {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .hint-item {
    padding: 14px 16px;
    border: 1px solid var(--border, #3b4261);
    border-radius: var(--radius, 8px);
    background: var(--bg-secondary, #24283b);
  }

  .hint-label {
    display: inline-block;
    margin-bottom: 6px;
    font-size: 0.75rem;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: var(--accent-orange, #ff9e64);
  }

  .hint-text {
    margin: 0;
    font-size: 0.85rem;
    line-height: 1.65;
    color: var(--text-secondary, #a9b1d6);
  }

  /* Fade-in animation applied to each newly-revealed hint */
  .fade-in {
    animation: fadeIn 0.4s ease forwards;
  }

  @keyframes fadeIn {
    from {
      opacity: 0;
      transform: translateY(6px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  /* ------------------------------------------------------------------ */
  /* Drawer footer                                                       */
  /* ------------------------------------------------------------------ */
  .drawer-footer {
    flex-shrink: 0;
    padding: 16px 20px;
    border-top: 1px solid var(--border, #3b4261);
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .cost-warning {
    margin: 0;
    font-size: 0.7rem;
    color: var(--text-muted, #565f89);
    text-align: center;
    line-height: 1.4;
    font-style: italic;
  }

  .reveal-btn {
    width: 100%;
    padding: 10px 16px;
    border: 1px solid var(--accent-green, #9ece6a);
    border-radius: var(--radius, 8px);
    background: transparent;
    color: var(--accent-green, #9ece6a);
    font-family: var(--font-mono, 'JetBrains Mono', 'Fira Code', 'Cascadia Code', monospace);
    font-size: 0.8rem;
    font-weight: 600;
    cursor: pointer;
    transition: background 0.2s, color 0.2s, border-color 0.2s, opacity 0.2s;
  }

  .reveal-btn:hover:not(:disabled) {
    background: var(--accent-green, #9ece6a);
    color: var(--bg-primary, #1a1b26);
  }

  .reveal-btn:disabled {
    opacity: 0.4;
    cursor: not-allowed;
    border-color: var(--text-muted, #565f89);
    color: var(--text-muted, #565f89);
  }

  /* ------------------------------------------------------------------ */
  /* Scrollbar styling (Webkit)                                          */
  /* ------------------------------------------------------------------ */
  .drawer-body::-webkit-scrollbar {
    width: 6px;
  }

  .drawer-body::-webkit-scrollbar-track {
    background: transparent;
  }

  .drawer-body::-webkit-scrollbar-thumb {
    background: var(--border, #3b4261);
    border-radius: 3px;
  }

  .drawer-body::-webkit-scrollbar-thumb:hover {
    background: var(--text-muted, #565f89);
  }
</style>
