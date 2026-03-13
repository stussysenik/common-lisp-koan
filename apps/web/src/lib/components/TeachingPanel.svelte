<script lang="ts">
  let { teachingText = '', taskDescription = '', hints = [] } = $props<{
    teachingText: string;
    taskDescription: string;
    hints: { order: number; text: string }[];
  }>();

  let revealedHints = $state(0);

  function revealNextHint() {
    if (revealedHints < hints.length) revealedHints++;
  }
</script>

<div class="teaching">
  <div class="teaching__content">
    <div class="teaching__text">
      {@html teachingText.replace(/\n/g, '<br>').replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>').replace(/`([^`]+)`/g, '<code>$1</code>').replace(/```(\w*)\n?([\s\S]*?)```/g, '<pre><code>$2</code></pre>')}
    </div>

    <div class="teaching__task">
      <h3>Task</h3>
      <p>{taskDescription}</p>
    </div>

    {#if hints.length > 0}
      <div class="teaching__hints">
        <h3>Hints</h3>
        {#each hints.slice(0, revealedHints) as hint}
          <div class="hint">
            <span class="hint__number">Hint {hint.order}</span>
            <p>{hint.text}</p>
          </div>
        {/each}
        {#if revealedHints < hints.length}
          <button class="btn btn--ghost" onclick={revealNextHint}>
            Show Hint ({revealedHints + 1}/{hints.length})
          </button>
        {/if}
      </div>
    {/if}
  </div>
</div>

<style>
  .teaching { padding: 1.25rem; height: 100%; overflow-y: auto; }
  .teaching__text {
    font-size: 0.9rem;
    line-height: 1.7;
    color: var(--text-secondary);
    margin-bottom: 1.5rem;
  }
  .teaching__text :global(code) {
    background: var(--bg-tertiary);
    padding: 2px 6px;
    border-radius: 3px;
    font-size: 0.8rem;
    color: var(--accent-cyan);
  }
  .teaching__text :global(pre) {
    background: var(--bg-primary);
    border: 1px solid var(--border);
    border-radius: var(--radius);
    padding: 1rem;
    margin: 0.75rem 0;
    overflow-x: auto;
  }
  .teaching__text :global(pre code) {
    background: none;
    padding: 0;
    color: var(--accent-green);
  }
  .teaching__task {
    background: var(--bg-tertiary);
    border-left: 3px solid var(--accent-blue);
    padding: 0.75rem 1rem;
    border-radius: 0 var(--radius) var(--radius) 0;
    margin-bottom: 1.5rem;
  }
  .teaching__task h3 {
    font-size: 0.75rem;
    text-transform: uppercase;
    color: var(--accent-blue);
    margin-bottom: 0.25rem;
  }
  .teaching__task p { font-size: 0.875rem; }
  .teaching__hints h3 {
    font-size: 0.75rem;
    text-transform: uppercase;
    color: var(--text-muted);
    margin-bottom: 0.5rem;
  }
  .hint {
    background: var(--bg-tertiary);
    border-radius: var(--radius);
    padding: 0.75rem;
    margin-bottom: 0.5rem;
  }
  .hint__number {
    font-size: 0.7rem;
    font-weight: 700;
    text-transform: uppercase;
    color: var(--accent-orange);
  }
  .hint p { font-size: 0.85rem; color: var(--text-secondary); margin-top: 0.25rem; }
</style>
