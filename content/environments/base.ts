/**
 * Base Environment — Security sandbox + basic Lisp setup
 *
 * This Lisp prelude is injected before every learner code execution.
 * It shadows dangerous functions and provides helper utilities.
 */
export const BASE_ENVIRONMENT = `
;;; Security: shadow dangerous functions
(defun cl-user::delete-file (&rest args) (declare (ignore args)) (error "Sandbox: file operations disabled"))
(defun cl-user::rename-file (&rest args) (declare (ignore args)) (error "Sandbox: file operations disabled"))
(defun cl-user::run-program (&rest args) (declare (ignore args)) (error "Sandbox: external programs disabled"))

;;; Helper: pretty-print a value for display
(defun display (x) (format t "~S~%" x) x)
`;
