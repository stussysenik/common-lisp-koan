<script lang="ts">
  let { code = $bindable(''), onSubmit } = $props<{ code: string; onSubmit: () => void }>();

  function handleKeydown(e: KeyboardEvent) {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      onSubmit();
    }
  }
</script>

<div class="editor-wrapper">
  <textarea
    class="editor-textarea"
    bind:value={code}
    onkeydown={handleKeydown}
    spellcheck="false"
    autocomplete="off"
    autocapitalize="off"
  ></textarea>
</div>

<style>
  .editor-wrapper {
    height: 100%;
    display: flex;
    flex-direction: column;
  }
  .editor-textarea {
    flex: 1;
    background: var(--bg-primary);
    color: var(--accent-green);
    border: none;
    padding: 1rem;
    font-family: var(--font-mono);
    font-size: 0.875rem;
    line-height: 1.6;
    resize: none;
    outline: none;
    tab-size: 2;
  }
  .editor-textarea::placeholder { color: var(--text-muted); }
</style>
