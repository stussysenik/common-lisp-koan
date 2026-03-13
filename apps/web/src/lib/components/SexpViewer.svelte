<script lang="ts">
  /**
   * SexpViewer -- S-Expression Tree Visualizer
   *
   * Parses a Lisp code string into a tree of tokens and renders it as an
   * interactive, collapsible tree. Each parenthesized list becomes a
   * collapsible node; atoms (symbols, numbers, strings, keywords) are leaves.
   *
   * Architecture note: the parser is a lightweight client-side tokenizer that
   * walks the string character-by-character, building a recursive SexpNode[]
   * tree. It intentionally does NOT import from any server-side engine --
   * keeping the component self-contained and instantaneous.
   */

  // ---------------------------------------------------------------------------
  // Types
  // ---------------------------------------------------------------------------

  type AtomKind = 'symbol' | 'number' | 'string' | 'keyword' | 'special' | 'quote';

  interface AtomNode {
    type: 'atom';
    kind: AtomKind;
    value: string;
  }

  interface ListNode {
    type: 'list';
    children: SexpNode[];
    /** The head symbol of the list, used for display labels like (defun ...) */
    head: string | null;
  }

  type SexpNode = AtomNode | ListNode;

  // ---------------------------------------------------------------------------
  // Constants
  // ---------------------------------------------------------------------------

  /** Common Lisp special forms get accent-purple highlighting. */
  const SPECIAL_FORMS = new Set([
    'defun', 'defmacro', 'defvar', 'defparameter', 'defconstant', 'defclass',
    'defmethod', 'defgeneric', 'defpackage', 'defstruct', 'define',
    'let', 'let*', 'flet', 'labels', 'macrolet',
    'if', 'when', 'unless', 'cond', 'case', 'typecase', 'ecase', 'etypecase',
    'lambda', 'progn', 'prog1', 'prog2', 'block', 'tagbody',
    'loop', 'do', 'do*', 'dotimes', 'dolist',
    'setf', 'setq', 'multiple-value-bind', 'destructuring-bind',
    'handler-case', 'handler-bind', 'restart-case', 'unwind-protect',
    'with-open-file', 'with-slots', 'with-accessors',
    'quote', 'function', 'declare', 'the', 'values',
  ]);

  // ---------------------------------------------------------------------------
  // Props & state
  // ---------------------------------------------------------------------------

  let { code = '' } = $props<{ code: string }>();

  /** Flat set of node identity keys that are currently collapsed. */
  let collapsed = $state<Set<string>>(new Set());

  // ---------------------------------------------------------------------------
  // Parser
  // ---------------------------------------------------------------------------

  /**
   * Tokenise + parse a Lisp string into a tree of SexpNodes.
   *
   * The approach: we maintain a position cursor `pos` and consume characters
   * one at a time. Whitespace is skipped, `(` opens a new ListNode, `)` closes
   * one, `"` starts a string literal, `;` starts a line comment (skipped), and
   * anything else is an atom (symbol / number / keyword).
   */
  function parse(src: string): SexpNode[] {
    let pos = 0;
    const len = src.length;

    function skipWhitespace() {
      while (pos < len) {
        const ch = src[pos];
        if (ch === ' ' || ch === '\t' || ch === '\n' || ch === '\r') {
          pos++;
        } else if (ch === ';') {
          // Line comment -- skip to end of line
          while (pos < len && src[pos] !== '\n') pos++;
        } else {
          break;
        }
      }
    }

    function readString(): AtomNode {
      // pos is on the opening `"`
      let value = '"';
      pos++; // skip opening quote
      while (pos < len) {
        const ch = src[pos];
        if (ch === '\\' && pos + 1 < len) {
          value += ch + src[pos + 1];
          pos += 2;
        } else if (ch === '"') {
          value += '"';
          pos++;
          break;
        } else {
          value += ch;
          pos++;
        }
      }
      return { type: 'atom', kind: 'string', value };
    }

    function readAtom(): AtomNode {
      let value = '';
      while (pos < len) {
        const ch = src[pos];
        if (ch === '(' || ch === ')' || ch === ' ' || ch === '\t' ||
            ch === '\n' || ch === '\r' || ch === '"' || ch === ';') {
          break;
        }
        value += ch;
        pos++;
      }

      // Classify the atom
      if (value.startsWith(':')) {
        return { type: 'atom', kind: 'keyword', value };
      }
      if (/^-?[0-9]*\.?[0-9]+([eE][+-]?[0-9]+)?$/.test(value)) {
        return { type: 'atom', kind: 'number', value };
      }
      if (SPECIAL_FORMS.has(value.toLowerCase())) {
        return { type: 'atom', kind: 'special', value };
      }
      return { type: 'atom', kind: 'symbol', value };
    }

    function readList(): ListNode {
      // pos is on the opening `(`
      pos++; // skip `(`
      const children: SexpNode[] = [];

      skipWhitespace();
      while (pos < len && src[pos] !== ')') {
        children.push(readExpr());
        skipWhitespace();
      }
      if (pos < len) pos++; // skip closing `)`

      // Determine the "head" label for collapsed display
      let head: string | null = null;
      if (children.length > 0 && children[0].type === 'atom') {
        head = children[0].value;
      }

      return { type: 'list', children, head };
    }

    function readExpr(): SexpNode {
      skipWhitespace();
      if (pos >= len) return { type: 'atom', kind: 'symbol', value: '' };

      const ch = src[pos];

      // Quoted form -- wrap in a virtual quote atom + the following expr
      if (ch === "'" || ch === '`') {
        const quoteChar = ch;
        pos++;
        const inner = readExpr();
        return {
          type: 'list',
          children: [
            { type: 'atom', kind: 'quote', value: quoteChar },
            inner,
          ],
          head: quoteChar,
        };
      }

      // Comma (unquote) inside quasi-quotes
      if (ch === ',') {
        pos++;
        let prefix = ',';
        if (pos < len && src[pos] === '@') {
          prefix = ',@';
          pos++;
        }
        const inner = readExpr();
        return {
          type: 'list',
          children: [
            { type: 'atom', kind: 'quote', value: prefix },
            inner,
          ],
          head: prefix,
        };
      }

      // Reader macros: #' (function shorthand)
      if (ch === '#' && pos + 1 < len && src[pos + 1] === "'") {
        pos += 2;
        const inner = readExpr();
        return {
          type: 'list',
          children: [
            { type: 'atom', kind: 'quote', value: "#'" },
            inner,
          ],
          head: "#'",
        };
      }

      if (ch === '(') return readList();
      if (ch === '"') return readString();
      if (ch === ')') {
        // Unmatched close paren -- just skip and return empty
        pos++;
        return { type: 'atom', kind: 'symbol', value: ')' };
      }

      return readAtom();
    }

    // Parse all top-level expressions
    const roots: SexpNode[] = [];
    skipWhitespace();
    while (pos < len) {
      roots.push(readExpr());
      skipWhitespace();
    }
    return roots;
  }

  // ---------------------------------------------------------------------------
  // Derived tree
  // ---------------------------------------------------------------------------

  let tree = $derived(parse(code.trim()));
  let hasContent = $derived(code.trim().length > 0 && tree.length > 0);

  // ---------------------------------------------------------------------------
  // Interaction helpers
  // ---------------------------------------------------------------------------

  function toggle(key: string) {
    collapsed = new Set(collapsed);
    if (collapsed.has(key)) {
      collapsed.delete(key);
    } else {
      collapsed.add(key);
    }
  }

  function expandAll() {
    collapsed = new Set();
  }

  function collapseAll() {
    const keys = new Set<string>();
    function walk(nodes: SexpNode[], prefix: string) {
      nodes.forEach((node, i) => {
        const key = `${prefix}-${i}`;
        if (node.type === 'list') {
          keys.add(key);
          walk(node.children, key);
        }
      });
    }
    walk(tree, 'r');
    collapsed = keys;
  }

  /**
   * Classify a head string to determine its color class when shown in the
   * collapsed preview. Mirrors the atom classification from the parser.
   */
  function classifyHeadKind(value: string): AtomKind {
    if (value === "'" || value === '`' || value === ',' || value === ',@' || value === "#'") {
      return 'quote';
    }
    if (value.startsWith(':')) return 'keyword';
    if (/^-?[0-9]*\.?[0-9]+([eE][+-]?[0-9]+)?$/.test(value)) return 'number';
    if (SPECIAL_FORMS.has(value.toLowerCase())) return 'special';
    return 'symbol';
  }
</script>

<!-- ======================================================================= -->
<!-- Template                                                                -->
<!-- ======================================================================= -->

<div class="sexp-viewer">
  <!-- Panel header -->
  <div class="sexp-viewer__header">
    <span class="sexp-viewer__title">S-Expression Tree</span>
    {#if hasContent}
      <div class="sexp-viewer__actions">
        <button class="sexp-viewer__btn" onclick={expandAll} title="Expand all">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M7 2l5 5 5-5"/>
            <path d="M7 12l5 5 5-5"/>
          </svg>
        </button>
        <button class="sexp-viewer__btn" onclick={collapseAll} title="Collapse all">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M17 22l-5-5-5 5"/>
            <path d="M17 12l-5-5-5 5"/>
          </svg>
        </button>
      </div>
    {/if}
  </div>

  <!-- Tree body -->
  <div class="sexp-viewer__body">
    {#if hasContent}
      <div class="sexp-tree">
        {#each tree as node, i}
          {@render renderNode(node, `r-${i}`, 0)}
        {/each}
      </div>
    {:else}
      <div class="sexp-viewer__empty">
        <span class="sexp-viewer__empty-icon">( )</span>
        <p>Enter a Lisp expression to see its tree structure.</p>
      </div>
    {/if}
  </div>
</div>

<!-- ======================================================================= -->
<!-- Snippet renderers                                                       -->
<!-- ======================================================================= -->

{#snippet renderNode(node: SexpNode, key: string, depth: number)}
  {#if node.type === 'atom'}
    <span class="sexp-atom sexp-atom--{node.kind}">{node.value}</span>
  {:else}
    {@render renderList(node, key, depth)}
  {/if}
{/snippet}

{#snippet renderList(node: ListNode, key: string, depth: number)}
  {@const isCollapsed = collapsed.has(key)}
  {@const childCount = node.children.length}

  <div class="sexp-list" style:--depth={depth}>
    <!-- Toggle button + opening paren -->
    <button
      class="sexp-list__toggle"
      onclick={() => toggle(key)}
      aria-expanded={!isCollapsed}
      title={isCollapsed ? 'Expand' : 'Collapse'}
    >
      <svg
        class="sexp-list__chevron"
        class:sexp-list__chevron--collapsed={isCollapsed}
        width="12"
        height="12"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2.5"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <polyline points="6 9 12 15 18 9"/>
      </svg>
      <span class="sexp-paren">(</span>
      {#if isCollapsed}
        {#if node.head}
          <span class="sexp-atom sexp-atom--{classifyHeadKind(node.head)}">{node.head}</span>
        {/if}
        <span class="sexp-ellipsis">{node.head ? `\u2026${childCount - 1} more` : `\u2026${childCount}`}</span>
        <span class="sexp-paren">)</span>
      {/if}
    </button>

    <!-- Expanded children -->
    {#if !isCollapsed}
      <div class="sexp-list__children">
        {#each node.children as child, ci}
          {@render renderNode(child, `${key}-${ci}`, depth + 1)}
        {/each}
      </div>
      <span class="sexp-paren sexp-paren--close">)</span>
    {/if}
  </div>
{/snippet}

<style>
  /* ========================================================================
     Panel chrome
     ======================================================================== */

  .sexp-viewer {
    display: flex;
    flex-direction: column;
    height: 100%;
    background: var(--bg-primary);
    color: var(--text-primary);
    font-family: var(--font-mono);
    font-size: 0.8125rem;
    line-height: 1.6;
  }

  .sexp-viewer__header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0.5rem 1rem;
    border-bottom: 1px solid var(--border);
    background: var(--bg-secondary);
    flex-shrink: 0;
  }

  .sexp-viewer__title {
    font-size: 0.7rem;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: var(--text-muted);
  }

  .sexp-viewer__actions {
    display: flex;
    gap: 0.25rem;
  }

  .sexp-viewer__btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 24px;
    height: 24px;
    padding: 0;
    border: none;
    border-radius: 4px;
    background: transparent;
    color: var(--text-muted);
    cursor: pointer;
    transition: background 0.15s, color 0.15s;
  }

  .sexp-viewer__btn:hover {
    background: var(--bg-tertiary);
    color: var(--text-secondary);
  }

  /* ========================================================================
     Body & empty state
     ======================================================================== */

  .sexp-viewer__body {
    flex: 1;
    overflow-y: auto;
    padding: 0.75rem 1rem;
  }

  .sexp-viewer__empty {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 0.75rem;
    height: 100%;
    min-height: 120px;
    color: var(--text-muted);
    text-align: center;
  }

  .sexp-viewer__empty-icon {
    font-size: 1.75rem;
    opacity: 0.5;
  }

  .sexp-viewer__empty p {
    font-size: 0.8rem;
    max-width: 240px;
    line-height: 1.5;
  }

  /* ========================================================================
     Tree layout
     ======================================================================== */

  .sexp-tree {
    display: flex;
    flex-direction: column;
    gap: 0.125rem;
  }

  /* ---- List node -------------------------------------------------------- */

  .sexp-list {
    display: flex;
    flex-direction: column;
    padding-left: calc(var(--depth, 0) * 1rem);
  }

  .sexp-list__toggle {
    display: inline-flex;
    align-items: center;
    gap: 0.25rem;
    padding: 1px 4px;
    border: none;
    border-radius: 3px;
    background: transparent;
    color: inherit;
    font-family: var(--font-mono);
    font-size: 0.8125rem;
    line-height: 1.6;
    cursor: pointer;
    text-align: left;
    width: fit-content;
    transition: background 0.1s;
  }

  .sexp-list__toggle:hover {
    background: var(--bg-tertiary);
  }

  .sexp-list__chevron {
    flex-shrink: 0;
    transition: transform 0.15s ease;
    color: var(--text-muted);
  }

  .sexp-list__chevron--collapsed {
    transform: rotate(-90deg);
  }

  .sexp-list__children {
    display: flex;
    flex-direction: column;
    gap: 0.0625rem;
    padding-left: 1.25rem;
  }

  /* ---- Parentheses ------------------------------------------------------ */

  .sexp-paren {
    color: var(--text-muted);
    opacity: 0.7;
  }

  .sexp-paren--close {
    padding-left: 1.25rem;
    user-select: none;
  }

  /* ---- Collapsed ellipsis ----------------------------------------------- */

  .sexp-ellipsis {
    color: var(--text-muted);
    font-size: 0.75rem;
    font-style: italic;
    margin-left: 0.125rem;
  }

  /* ========================================================================
     Atom colors -- each kind maps to a design-system token
     ======================================================================== */

  .sexp-atom {
    white-space: pre;
  }

  .sexp-atom--symbol {
    color: var(--text-primary);
  }

  .sexp-atom--number {
    color: var(--accent-cyan);
  }

  .sexp-atom--string {
    color: var(--accent-green);
  }

  .sexp-atom--keyword {
    color: var(--accent-orange);
  }

  .sexp-atom--special {
    color: var(--accent-purple);
    font-weight: 600;
  }

  .sexp-atom--quote {
    color: var(--accent-red);
  }
</style>
