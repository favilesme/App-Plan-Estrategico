/** Keep the statement version and every supporting answer version in one D1 write. */
export function philosophyStatementWriteSql(answerCount: number) {
  if (!Number.isSafeInteger(answerCount) || answerCount < 1) throw new RangeError("A statement needs supporting answers");
  const answerChecks = Array.from({ length: answerCount }, () =>
    "EXISTS (SELECT 1 FROM philosophy_answers WHERE id = ? AND cycle_id = ? AND question_key = ? AND version = ? AND length(trim(answer)) > 0)");
  return `INSERT INTO philosophy_statements (id, cycle_id, kind, statement, draft_origin, updated_by_user_id)
    SELECT ?, ?, ?, ?, ?, ? WHERE ${answerChecks.join(" AND ")}
    ON CONFLICT(cycle_id, kind) DO UPDATE SET
      statement = excluded.statement, draft_origin = excluded.draft_origin,
      version = philosophy_statements.version + 1,
      updated_by_user_id = excluded.updated_by_user_id, updated_at = CURRENT_TIMESTAMP
    WHERE philosophy_statements.version = ?`;
}
