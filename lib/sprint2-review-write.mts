const insert = `INSERT INTO approvals
  (id, cycle_id, gate_key, subject_id, status, reviewer_user_id, rationale, source_ids_json, methodology_version)
  SELECT ?, ?, ?, ?, ?, ?, ?, ?, ?`;

/** The displayed statement must still be current when its review is recorded. */
export const statementReviewSql = `${insert}
  WHERE EXISTS (SELECT 1 FROM philosophy_statements
    WHERE id = ? AND cycle_id = ? AND kind = ? AND version = ?)`;

/** A value review requires the same value and two still-approved statement versions. */
export const valueReviewSql = `${insert}
  WHERE EXISTS (SELECT 1 FROM value_behaviors
    WHERE id = ? AND cycle_id = ? AND version = ? AND (mission_link IS NOT NULL OR vision_link IS NOT NULL))
  AND EXISTS (SELECT 1 FROM philosophy_statements
    WHERE id = ? AND cycle_id = ? AND kind = 'mission' AND version = ?)
  AND EXISTS (SELECT 1 FROM philosophy_statements
    WHERE id = ? AND cycle_id = ? AND kind = 'vision' AND version = ?)
  AND (SELECT status FROM approvals WHERE cycle_id = ? AND gate_key = 'philosophy.mission'
    AND subject_id = ? ORDER BY rowid DESC LIMIT 1) = 'approved'
  AND (SELECT status FROM approvals WHERE cycle_id = ? AND gate_key = 'philosophy.vision'
    AND subject_id = ? ORDER BY rowid DESC LIMIT 1) = 'approved'`;

/** Compare all captured revisions with a fixed number of D1 parameters. */
export const diagnosticReviewSql = `${insert}
  WHERE NOT EXISTS (SELECT 1 FROM diagnostic_inputs d WHERE d.cycle_id = ?
    AND NOT EXISTS (SELECT 1 FROM json_each(?) source
      WHERE source.value = d.id || ':v' || d.version))
  AND (SELECT count(*) FROM diagnostic_inputs WHERE cycle_id = ?) = json_array_length(?)`;
