/**
 * Tree Utilities — Helper functions for tree koans
 *
 * These are pre-loaded into the environment for koans 011+.
 * They provide tree traversal utilities that the learner uses.
 */
export const TREE_UTILS_ENVIRONMENT = `
;;; Count the leaf nodes (non-list atoms) in a tree
(defun count-leaves (tree)
  "Count the number of leaf (non-list) nodes in a tree."
  (cond
    ((null tree) 0)
    ((atom tree) 1)
    (t (+ (count-leaves (car tree))
          (count-leaves (cdr tree))))))

;;; Flatten a tree into a single list of leaves
(defun flatten-tree (tree)
  "Flatten a nested tree into a flat list of atoms."
  (cond
    ((null tree) nil)
    ((atom tree) (list tree))
    (t (append (flatten-tree (car tree))
               (flatten-tree (cdr tree))))))

;;; Map a function over every leaf in a tree
(defun map-tree (fn tree)
  "Apply FN to every leaf node in TREE, preserving structure."
  (cond
    ((null tree) nil)
    ((atom tree) (funcall fn tree))
    (t (cons (map-tree fn (car tree))
             (map-tree fn (cdr tree))))))
`;
