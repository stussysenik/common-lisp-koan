<script lang="ts">
  let { categories = [], currentCategoryId = '' } = $props<{
    categories: { id: string; title: string; icon: string }[];
    currentCategoryId: string;
  }>();
</script>

<nav class="category-list">
  {#each categories as cat}
    <a
      href="/challenge/{cat.id}/1"
      class="category-list__item"
      class:category-list__item--active={cat.id === currentCategoryId}
    >
      <span class="category-list__icon">{cat.icon}</span>
      <span class="category-list__title">{cat.title}</span>
    </a>
  {/each}
</nav>

<style>
  .category-list { display: flex; flex-direction: column; gap: 2px; }
  .category-list__item {
    display: flex; align-items: center; gap: 0.75rem;
    padding: 0.5rem 0.75rem; border-radius: var(--radius);
    color: var(--text-secondary); font-size: 0.875rem;
    transition: background 0.15s;
  }
  .category-list__item:hover { background: var(--bg-tertiary); text-decoration: none; }
  .category-list__item--active { background: var(--bg-tertiary); color: var(--accent-blue); font-weight: 600; }
  .category-list__icon { font-size: 1.25rem; }
</style>
