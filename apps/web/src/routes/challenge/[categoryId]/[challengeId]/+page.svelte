<script lang="ts">
  import { page } from '$app/stores';
  import { onMount, onDestroy } from 'svelte';
  import TeachingPanel from '$lib/components/TeachingPanel.svelte';
  import ReplTerminal from '$lib/components/ReplTerminal.svelte';
  import SexpViewer from '$lib/components/SexpViewer.svelte';
  import EnvironmentPanel from '$lib/components/EnvironmentPanel.svelte';
  import HintDrawer from '$lib/components/HintDrawer.svelte';
  import { replConnection } from '$lib/stores/repl-connection.js';

  let challenge = $state<any>(null);
  let error = $state<string | null>(null);
  let replInput = $state('');
  let validationResult = $state<any>(null);

  const categoryId = $derived($page.params.categoryId);
  const challengeId = $derived($page.params.challengeId);

  async function loadChallenge() {
    try {
      const res = await fetch(`/api/challenges/${categoryId}/${challengeId}`);
      if (!res.ok) throw new Error('Challenge not found');
      challenge = await res.json();
    } catch (e) {
      error = e instanceof Error ? e.message : 'Failed to load challenge';
    }
  }

  $effect(() => {
    if (categoryId && challengeId) loadChallenge();
  });

  onMount(() => {
    replConnection.connect();
  });

  onDestroy(() => {
    replConnection.disconnect();
  });
</script>

<div class="challenge-page container">
  {#if error}
    <div class="error-state">
      <h2>Challenge Not Found</h2>
      <p>{error}</p>
      <a href="/" class="btn btn--ghost">Back to Dashboard</a>
    </div>
  {:else if challenge}
    <header class="challenge-header">
      <div>
        <span class="badge badge--{challenge.difficulty}">{challenge.difficulty}</span>
        <h1>{challenge.title}</h1>
      </div>
      <div class="challenge-header__actions">
        {#if validationResult?.passed}
          <span class="validation-badge validation-badge--pass">PASSED</span>
        {/if}
        <a href="/" class="btn btn--ghost">Dashboard</a>
      </div>
    </header>

    <div class="challenge-grid">
      <!-- Left column: Teaching text -->
      <div class="challenge-grid__teaching panel">
        <TeachingPanel
          teachingText={challenge.teachingText}
          taskDescription={challenge.taskDescription}
          hints={challenge.hints ?? []}
        />
      </div>

      <!-- Center column: Live REPL terminal -->
      <div class="challenge-grid__repl">
        <ReplTerminal
          challengeId={challenge.id}
          starterCode={challenge.starterCode}
          taskDescription={challenge.taskDescription}
          onValidationResult={(r) => { validationResult = r; }}
          onInputChange={(input) => { replInput = input; }}
        />
      </div>

      <!-- Right column: S-expression tree + Environment -->
      <div class="challenge-grid__sidebar">
        <div class="panel">
          <SexpViewer code={replInput || challenge.starterCode} />
        </div>
        {#if challenge.environment || challenge.bindings}
          <div class="panel">
            <EnvironmentPanel
              environment={challenge.environment ?? ''}
              bindings={challenge.bindings ?? ''}
            />
          </div>
        {/if}
      </div>
    </div>

    <!-- Hint drawer (floating) -->
    <HintDrawer hints={challenge.hints ?? []} challengeId={challenge.id} />
  {:else}
    <div class="loading-state">Loading koan...</div>
  {/if}
</div>

<style>
  .challenge-page { padding-bottom: 2rem; }

  .challenge-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 1rem;
  }
  .challenge-header h1 {
    font-size: 1.5rem;
    font-weight: 700;
    margin-top: 0.25rem;
  }
  .challenge-header__actions {
    display: flex;
    align-items: center;
    gap: 0.75rem;
  }

  .validation-badge {
    font-family: var(--font-mono);
    font-size: 0.75rem;
    font-weight: 700;
    padding: 0.25rem 0.75rem;
    border-radius: 4px;
  }
  .validation-badge--pass {
    background: #9ece6a22;
    color: var(--accent-green);
    border: 1px solid #9ece6a44;
  }

  .challenge-grid {
    display: grid;
    grid-template-columns: 1fr 1.5fr 0.6fr;
    gap: 1rem;
    height: calc(100vh - 160px);
  }

  .challenge-grid__teaching { overflow-y: auto; }

  .challenge-grid__repl {
    display: flex;
    flex-direction: column;
    min-height: 0;
  }

  .challenge-grid__sidebar {
    display: flex;
    flex-direction: column;
    gap: 1rem;
    overflow-y: auto;
  }

  .error-state, .loading-state {
    text-align: center;
    padding: 4rem 0;
    color: var(--text-muted);
  }
  .error-state h2 { color: var(--accent-red); margin-bottom: 0.5rem; }

  @media (max-width: 1200px) {
    .challenge-grid {
      grid-template-columns: 1fr 1fr;
      grid-template-rows: auto 1fr;
    }
    .challenge-grid__teaching { grid-column: 1; grid-row: 1 / 3; max-height: none; }
    .challenge-grid__repl { grid-column: 2; grid-row: 1; }
    .challenge-grid__sidebar { grid-column: 2; grid-row: 2; }
  }

  @media (max-width: 768px) {
    .challenge-grid {
      grid-template-columns: 1fr;
      height: auto;
    }
    .challenge-grid__teaching { max-height: 300px; }
    .challenge-grid__repl { min-height: 400px; }
  }
</style>
