/**
 * S-expression Structure Strategy — Check code structure without executing
 *
 * Instead of running the code, we parse it into an s-expression tree
 * and check its shape. This validates HOW the learner wrote the code,
 * not just what it returns.
 *
 * Example: "Use the quote operator" → check that a quote node exists
 */

import type { SexpStructureValidation, ValidationResult, ValidationDetail } from "@lisp-koans/shared";
import { parseSexp, navigateToNode, nodeToString, maxDepth, findNodes } from "../sexp-parser.ts";
import type { SexpNode } from "../sexp-parser.ts";

export function validateSexpStructure(
  code: string,
  rule: SexpStructureValidation,
): ValidationResult {
  const details: ValidationDetail[] = [];
  let allPassed = true;

  // Parse the code
  let nodes: SexpNode[];
  try {
    nodes = parseSexp(code);
  } catch (e) {
    return {
      passed: false,
      message: `Could not parse your code: ${e instanceof Error ? e.message : String(e)}`,
      details: [{
        label: "S-expression parsing",
        passed: false,
        expected: "Valid s-expression",
        actual: "Parse error",
      }],
    };
  }

  // Run each check
  for (const check of rule.checks) {
    let passed = true;

    // Path navigation check
    if (check.path) {
      const node = navigateToNode(nodes, check.path);
      if (check.shouldExist === false) {
        passed = node === null;
        details.push({
          label: check.description,
          passed,
          expected: "Node should not exist at path",
          actual: node ? nodeToString(node) : "Not found",
        });
      } else if (node === null) {
        passed = false;
        details.push({
          label: check.description,
          passed,
          expected: check.expectedForm ?? "A node at this path",
          actual: "No node found",
        });
      } else {
        if (check.expectedForm) {
          const nodeStr = nodeToString(node);
          passed = nodeStr.toUpperCase() === check.expectedForm.toUpperCase();
          details.push({
            label: check.description,
            passed,
            expected: check.expectedForm,
            actual: nodeStr,
          });
        } else {
          details.push({ label: check.description, passed: true });
        }
      }
    }

    // Depth check
    if (check.minDepth !== undefined) {
      const depth = nodes.length > 0 ? Math.max(...nodes.map(maxDepth)) : 0;
      passed = depth >= check.minDepth;
      details.push({
        label: check.description,
        passed,
        expected: `Depth >= ${check.minDepth}`,
        actual: `Depth = ${depth}`,
      });
    }

    if (!passed) allPassed = false;
  }

  return {
    passed: allPassed,
    message: allPassed
      ? "Your code has the correct structure!"
      : "The structure of your code doesn't quite match what's expected.",
    details,
  };
}
