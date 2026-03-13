<script>
  import '../app.css';
  let { children } = $props();
</script>

<nav class="topnav">
  <div class="container topnav__inner">
    <a href="/" class="topnav__brand">
      <span class="topnav__logo">(</span>
      <span>Common Lisp Koans</span>
      <span class="topnav__logo">)</span>
    </a>
    <div class="topnav__links">
      <a href="/">Dashboard</a>
      <a href="https://lisp-lang.org" target="_blank" rel="noopener">Lisp Reference</a>
    </div>
  </div>
</nav>

<main>
  {@render children()}
</main>

<style>
  .topnav {
    background: var(--bg-secondary);
    border-bottom: 1px solid var(--border);
    padding: 0.75rem 0;
    position: sticky;
    top: 0;
    z-index: 100;
  }
  .topnav__inner {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .topnav__brand {
    display: flex;
    align-items: center;
    gap: 0.25rem;
    font-size: 1.125rem;
    font-weight: 700;
    color: var(--text-primary);
  }
  .topnav__brand:hover { text-decoration: none; }
  .topnav__logo { color: var(--accent-purple); font-family: var(--font-mono); }
  .topnav__links { display: flex; gap: 1.5rem; }
  .topnav__links a { color: var(--text-secondary); font-size: 0.875rem; }
  main { padding: 2rem 0; }
</style>
