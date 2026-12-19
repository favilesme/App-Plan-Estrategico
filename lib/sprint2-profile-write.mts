type ProfileSnapshot = { id: string; scope: string; calendar_notes: string;
  primary_sources: string; secondary_sources: string } | null;

const fields = (profile: NonNullable<ProfileSnapshot>) => [profile.id, profile.scope,
  profile.calendar_notes, profile.primary_sources, profile.secondary_sources];

export async function projectProfileFingerprint(profile: ProfileSnapshot, revisionId: string | null = null): Promise<string> {
  const content = profile ? JSON.stringify([fields(profile), revisionId]) : "null";
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(content));
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export function projectProfileChanged(profile: NonNullable<ProfileSnapshot>, next: {
  scope: string; calendar_notes: string; primary_sources: string; secondary_sources: string;
}) {
  return profile.scope !== next.scope || profile.calendar_notes !== next.calendar_notes ||
    profile.primary_sources !== next.primary_sources || profile.secondary_sources !== next.secondary_sources;
}

export const projectProfileInsertSql = `INSERT INTO project_profiles
  (id, cycle_id, scope, calendar_notes, primary_sources, secondary_sources, updated_by_user_id)
  VALUES (?, ?, ?, ?, ?, ?, ?) ON CONFLICT(cycle_id) DO NOTHING`;

export const projectProfileUpdateSql = `UPDATE project_profiles SET
  scope = ?, calendar_notes = ?, primary_sources = ?, secondary_sources = ?,
  updated_by_user_id = ?, updated_at = CURRENT_TIMESTAMP
  WHERE id = ? AND cycle_id = ? AND scope = ? AND calendar_notes = ?
    AND primary_sources = ? AND secondary_sources = ?
    AND COALESCE((SELECT id FROM audit_events
      WHERE cycle_id = ? AND event_type = 'profile.saved' AND subject_type = 'project_profile'
        AND subject_id = ? ORDER BY rowid DESC LIMIT 1), '') = ?`;

export const projectProfileRevisionSql = `SELECT id FROM audit_events
  WHERE cycle_id = ? AND event_type = 'profile.saved' AND subject_type = 'project_profile'
    AND subject_id = ? ORDER BY rowid DESC LIMIT 1`;

/** Only a saved profile edit may invalidate dependent statement approvals. */
export const dependentStatementBumpSql = `UPDATE philosophy_statements SET
  version = version + 1, updated_at = CURRENT_TIMESTAMP
  WHERE cycle_id = ? AND EXISTS (SELECT 1 FROM audit_events WHERE id = ?)`;
