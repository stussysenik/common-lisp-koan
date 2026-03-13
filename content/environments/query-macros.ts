/**
 * Query Macros — DSL for relational operations
 *
 * These macros are pre-loaded for koans 024+.
 * They provide a query DSL that the learner extends.
 */
export const QUERY_MACROS_ENVIRONMENT = `
;;; WHERE macro: generates a filter predicate from a field/value pair
(defmacro where (field value)
  "Generate a predicate that checks if a record's FIELD equals VALUE."
  \`(lambda (record) (equal (getf record ,field) ,value)))

;;; SELECT macro: generates a projection function
(defmacro select-fields (&rest fields)
  "Generate a function that extracts FIELDS from a record as a plist."
  \`(lambda (record)
     (list ,@(loop for f in fields
                   collect f
                   collect \`(getf record ,f)))))
`;
