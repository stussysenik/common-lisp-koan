<script lang="ts">
  const categories = [
    { id: 'sexp-duality', title: 'The Parenthesized World', icon: '🌀', difficulty: 'beginner', description: 'S-expressions are both data AND code', count: 5 },
    { id: 'keywords-data', title: 'Self-Labeling Data', icon: '🏷️', difficulty: 'elementary', description: 'Keywords and structured data patterns', count: 5 },
    { id: 'tree-syntax', title: 'Trees All the Way Down', icon: '🌳', difficulty: 'intermediate', description: 'Cons cells, nesting, and tree traversal', count: 5 },
    { id: 'relational-modeling', title: 'Lists as Tables', icon: '📊', difficulty: 'intermediate', description: 'Relational thinking with lists of plists', count: 5 },
    { id: 'macros-codegen', title: 'Code that Writes Code', icon: '⚙️', difficulty: 'advanced', description: 'Macros and code generation', count: 5 },
    { id: 'immutability', title: 'The Immutable Way', icon: '💎', difficulty: 'advanced', description: 'Functional updates and persistent data', count: 5 },
  ];
</script>

<div class="container">
  <header class="hero">
    <h1 class="hero__title">Common Lisp Koans</h1>
    <p class="hero__subtitle">"A list is a tree is a program."</p>
    <p class="hero__description">
      Learn Common Lisp through 30 interactive puzzles exploring three principles:
      <strong>data is code</strong>, <strong>immutability</strong>, and <strong>tree-syntax as relational modeling</strong>.
    </p>
  </header>

  <section class="categories">
    {#each categories as cat, i}
      <a href="/challenge/{cat.id}/1" class="category-card panel">
        <div class="category-card__icon">{cat.icon}</div>
        <div class="category-card__content">
          <div class="category-card__header">
            <h2 class="category-card__title">{cat.title}</h2>
            <span class="badge badge--{cat.difficulty}">{cat.difficulty}</span>
          </div>
          <p class="category-card__description">{cat.description}</p>
          <div class="category-card__meta">
            <span>{cat.count} koans</span>
            <span class="category-card__number">Category {i + 1}</span>
          </div>
        </div>
      </a>
    {/each}
  </section>

  <footer class="principles">
    <div class="principle">
      <h3>🌀 Data is Code</h3>
      <p>Lisp programs are made of the same lists they manipulate. Quote any expression and it becomes data. Eval any data and it becomes code.</p>
    </div>
    <div class="principle">
      <h3>💎 Immutability</h3>
      <p>Functional operations create new values instead of mutating existing ones. CONS, REMOVE-IF, MAPCAR — all return new lists.</p>
    </div>
    <div class="principle">
      <h3>🌳 Trees as Relations</h3>
      <p>Nested lists form trees. Lists of plists form tables. MAPCAR is SELECT, REMOVE-IF-NOT is WHERE. It's all one notation.</p>
    </div>
  </footer>
</div>

<style>
  .hero {
    text-align: center;
    padding: 2rem 0 3rem;
  }
  .hero__title {
    font-size: 2.5rem;
    font-weight: 800;
    font-family: var(--font-mono);
    color: var(--accent-purple);
  }
  .hero__subtitle {
    font-size: 1.125rem;
    color: var(--text-muted);
    font-style: italic;
    margin: 0.5rem 0;
  }
  .hero__description {
    max-width: 600px;
    margin: 1rem auto 0;
    color: var(--text-secondary);
  }

  .categories {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(380px, 1fr));
    gap: 1rem;
    margin-bottom: 3rem;
  }

  .category-card {
    display: flex;
    gap: 1rem;
    padding: 1.25rem;
    color: var(--text-primary);
    transition: border-color 0.2s, transform 0.2s;
  }
  .category-card:hover {
    border-color: var(--accent-blue);
    transform: translateY(-2px);
    text-decoration: none;
  }
  .category-card__icon { font-size: 2rem; }
  .category-card__content { flex: 1; }
  .category-card__header { display: flex; align-items: center; gap: 0.75rem; margin-bottom: 0.25rem; }
  .category-card__title { font-size: 1.125rem; font-weight: 700; }
  .category-card__description { color: var(--text-secondary); font-size: 0.875rem; margin-bottom: 0.5rem; }
  .category-card__meta { display: flex; justify-content: space-between; font-size: 0.75rem; color: var(--text-muted); }

  .principles {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 1.5rem;
    padding: 2rem 0;
    border-top: 1px solid var(--border);
  }
  .principle h3 { font-size: 1rem; margin-bottom: 0.5rem; }
  .principle p { font-size: 0.875rem; color: var(--text-secondary); }

  @media (max-width: 768px) {
    .categories { grid-template-columns: 1fr; }
    .principles { grid-template-columns: 1fr; }
  }
</style>
