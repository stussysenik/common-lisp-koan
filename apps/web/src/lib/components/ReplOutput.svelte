<script lang="ts">
  let { result = null, code = '' } = $props<{
    result: { passed: boolean; message: string; details?: { label: string; passed: boolean; expected?: string; actual?: string }[] } | null;
    code: string;
  }>();
</script>

<div class="repl">
  <div class="repl__header">
    <span>REPL Output</span>
    {#if result}
      <span class="repl__status" class:repl__status--pass={result.passed} class:repl__status--fail={!result.passed}>
        {result.passed ? '✓ PASSED' : '✗ FAILED'}
      </span>
    {/if}
  </div>

  <div class="repl__body">
    {#if !result}
      <div class="repl__empty">
        <p>Submit your code to see the result.</p>
        <p class="repl__shortcut">Ctrl+Enter to submit</p>
      </div>
    {:else}
      <div class="repl__message" class:repl__message--pass={result.passed} class:repl__message--fail={!result.passed}>
        {result.message}
      </div>

      {#if result.details && result.details.length > 0}
        <div class="repl__details">
          {#each result.details as detail}
            <div class="repl__detail">
              <span class="repl__detail-icon">{detail.passed ? '✓' : '✗'}</span>
              <span class="repl__detail-label">{detail.label}</span>
              {#if detail.expected && !detail.passed}
                <div class="repl__detail-diff">
                  <span class="expected">Expected: {detail.expected}</span>
                  <span class="actual">Got: {detail.actual}</span>
                </div>
              {/if}
            </div>
          {/each}
        </div>
      {/if}
    {/if}
  </div>
</div>

<style>
  .repl { display: flex; flex-direction: column; height: 100%; }
  .repl__header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0.75rem 1rem;
    border-bottom: 1px solid var(--border);
    font-size: 0.875rem;
    font-weight: 600;
    color: var(--text-muted);
  }
  .repl__status { font-family: var(--font-mono); font-size: 0.8rem; }
  .repl__status--pass { color: var(--accent-green); }
  .repl__status--fail { color: var(--accent-red); }
  .repl__body { flex: 1; padding: 1rem; overflow-y: auto; font-family: var(--font-mono); font-size: 0.85rem; }
  .repl__empty { color: var(--text-muted); text-align: center; padding: 2rem 0; }
  .repl__shortcut { font-size: 0.75rem; margin-top: 0.5rem; }
  .repl__message { padding: 0.75rem; border-radius: var(--radius); margin-bottom: 0.75rem; line-height: 1.5; }
  .repl__message--pass { background: #9ece6a15; color: var(--accent-green); border: 1px solid #9ece6a33; }
  .repl__message--fail { background: #f7768e15; color: var(--accent-red); border: 1px solid #f7768e33; }
  .repl__details { display: flex; flex-direction: column; gap: 0.5rem; }
  .repl__detail { display: flex; align-items: flex-start; gap: 0.5rem; font-size: 0.8rem; }
  .repl__detail-icon { font-weight: 700; }
  .repl__detail-diff { margin-top: 0.25rem; font-size: 0.75rem; color: var(--text-muted); }
  .repl__detail-diff .expected { color: var(--accent-green); display: block; }
  .repl__detail-diff .actual { color: var(--accent-red); display: block; }
</style>
