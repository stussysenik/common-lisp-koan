/**
 * S-expression Parser — Structural analysis of Lisp code
 *
 * This parser tokenizes and parses Common Lisp source code into a tree
 * that the sexp-structure validation strategy can inspect.
 *
 * Unlike SBCL execution (which checks what code DOES), this checks
 * what code LOOKS LIKE — its syntactic structure.
 */

export type SexpNode =
  | { type: "list"; children: SexpNode[]; raw: string }
  | { type: "symbol"; value: string }
  | { type: "number"; value: number }
  | { type: "string"; value: string }
  | { type: "keyword"; value: string }
  | { type: "quote"; child: SexpNode }
  | { type: "backquote"; child: SexpNode }
  | { type: "comma"; child: SexpNode }
  | { type: "boolean"; value: boolean };

/** Tokenize Lisp source into atoms and delimiters */
function tokenize(source: string): string[] {
  const tokens: string[] = [];
  let i = 0;
  while (i < source.length) {
    // Skip whitespace
    if (/\s/.test(source[i]!)) { i++; continue; }
    // Skip comments
    if (source[i] === ";") {
      while (i < source.length && source[i] !== "\n") i++;
      continue;
    }
    // Parens
    if (source[i] === "(" || source[i] === ")") {
      tokens.push(source[i]!); i++; continue;
    }
    // Quote shorthands
    if (source[i] === "'" || source[i] === "`" || source[i] === ",") {
      tokens.push(source[i]!); i++; continue;
    }
    // Strings
    if (source[i] === '"') {
      let s = '"';
      i++;
      while (i < source.length && source[i] !== '"') {
        if (source[i] === '\\') { s += source[i]!; i++; }
        s += source[i]!; i++;
      }
      s += '"'; i++;
      tokens.push(s); continue;
    }
    // Atoms (symbols, numbers, keywords)
    let atom = "";
    while (i < source.length && !/[\s()\";]/.test(source[i]!)) {
      atom += source[i]!; i++;
    }
    if (atom) tokens.push(atom);
  }
  return tokens;
}

/** Parse tokens into SexpNode tree */
export function parseSexp(source: string): SexpNode[] {
  const tokens = tokenize(source);
  let pos = 0;

  function parseOne(): SexpNode | null {
    if (pos >= tokens.length) return null;
    const token = tokens[pos]!;

    if (token === "(") {
      pos++;
      const children: SexpNode[] = [];
      while (pos < tokens.length && tokens[pos] !== ")") {
        const child = parseOne();
        if (child) children.push(child);
      }
      pos++; // consume ")"
      const raw = `(${children.map(nodeToString).join(" ")})`;
      return { type: "list", children, raw };
    }

    if (token === "'") {
      pos++;
      const child = parseOne();
      return child ? { type: "quote", child } : null;
    }

    if (token === "`") {
      pos++;
      const child = parseOne();
      return child ? { type: "backquote", child } : null;
    }

    if (token === ",") {
      pos++;
      const child = parseOne();
      return child ? { type: "comma", child } : null;
    }

    pos++;

    // String
    if (token.startsWith('"')) {
      return { type: "string", value: token.slice(1, -1) };
    }
    // Keyword
    if (token.startsWith(":")) {
      return { type: "keyword", value: token };
    }
    // Boolean
    if (token.toUpperCase() === "T") return { type: "boolean", value: true };
    if (token.toUpperCase() === "NIL") return { type: "boolean", value: false };
    // Number
    const num = Number(token);
    if (!isNaN(num) && token !== "") {
      return { type: "number", value: num };
    }
    // Symbol
    return { type: "symbol", value: token.toUpperCase() };
  }

  const nodes: SexpNode[] = [];
  while (pos < tokens.length) {
    const node = parseOne();
    if (node) nodes.push(node);
  }
  return nodes;
}

/** Convert a node back to string representation */
export function nodeToString(node: SexpNode): string {
  switch (node.type) {
    case "list": return `(${node.children.map(nodeToString).join(" ")})`;
    case "symbol": return node.value;
    case "number": return String(node.value);
    case "string": return `"${node.value}"`;
    case "keyword": return node.value;
    case "quote": return `'${nodeToString(node.child)}`;
    case "backquote": return `\`${nodeToString(node.child)}`;
    case "comma": return `,${nodeToString(node.child)}`;
    case "boolean": return node.value ? "T" : "NIL";
  }
}

/** Navigate to a node by path (array of child indices) */
export function navigateToNode(roots: SexpNode[], path: number[]): SexpNode | null {
  let current: SexpNode | null = roots[path[0]!] ?? null;
  for (let i = 1; i < path.length; i++) {
    if (!current || current.type !== "list") return null;
    current = current.children[path[i]!] ?? null;
  }
  return current;
}

/** Count the depth of nested lists */
export function maxDepth(node: SexpNode): number {
  if (node.type !== "list") return 0;
  if (node.children.length === 0) return 1;
  return 1 + Math.max(...node.children.map(maxDepth));
}

/** Find all nodes matching a predicate */
export function findNodes(nodes: SexpNode[], predicate: (n: SexpNode) => boolean): SexpNode[] {
  const results: SexpNode[] = [];
  function walk(node: SexpNode) {
    if (predicate(node)) results.push(node);
    if (node.type === "list") node.children.forEach(walk);
    if (node.type === "quote" || node.type === "backquote" || node.type === "comma") walk(node.child);
  }
  nodes.forEach(walk);
  return results;
}
