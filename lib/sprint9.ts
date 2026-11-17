import { getD1 } from "@/db";
import { getActor } from "@/lib/authz";
import { getCurrentCycle, getMembers } from "@/lib/workspace";
import { buildExecutiveReport, canViewExecutiveReport, type ExecutiveReport, type ReportRows, type Row } from "@/lib/sprint9-policy.mts";

const queries: Record<string, string> = {
  project_profiles: "SELECT * FROM project_profiles WHERE cycle_id = ?",
  philosophy_statements: "SELECT * FROM philosophy_statements WHERE cycle_id = ?",
  diagnostic_inputs: "SELECT * FROM diagnostic_inputs WHERE cycle_id = ?",
  foda_set_snapshots: "SELECT fs.* FROM foda_set_snapshots fs JOIN foda_sets f ON f.id = fs.set_id WHERE f.cycle_id = ?",
  foda_matrix_versions: "SELECT fm.* FROM foda_matrix_versions fm JOIN foda_sets f ON f.id = fm.set_id WHERE f.cycle_id = ?",
  foda_cross_scores: "SELECT x.* FROM foda_cross_scores x JOIN foda_matrix_versions fm ON fm.id = x.matrix_id JOIN foda_sets f ON f.id = fm.set_id WHERE f.cycle_id = ?",
  foda_qualitative_notes: "SELECT x.* FROM foda_qualitative_notes x JOIN foda_matrix_versions fm ON fm.id = x.matrix_id JOIN foda_sets f ON f.id = fm.set_id WHERE f.cycle_id = ?",
  foda_vulnerabilities: "SELECT x.* FROM foda_vulnerabilities x JOIN foda_matrix_versions fm ON fm.id = x.matrix_id JOIN foda_sets f ON f.id = fm.set_id WHERE f.cycle_id = ?",
  strategic_action_sets: "SELECT * FROM strategic_action_sets WHERE cycle_id = ?",
  strategic_actions: "SELECT a.* FROM strategic_actions a JOIN strategic_action_sets s ON s.id = a.action_set_id WHERE s.cycle_id = ?",
  mdep_assessments: "SELECT m.* FROM mdep_assessments m JOIN strategic_action_sets s ON s.id = m.action_set_id WHERE s.cycle_id = ?",
  mdep_affinities: "SELECT x.* FROM mdep_affinities x JOIN mdep_assessments m ON m.id = x.assessment_id JOIN strategic_action_sets s ON s.id = m.action_set_id WHERE s.cycle_id = ?",
  mdep_criteria: "SELECT x.* FROM mdep_criteria x JOIN mdep_assessments m ON m.id = x.assessment_id JOIN strategic_action_sets s ON s.id = m.action_set_id WHERE s.cycle_id = ?",
  mdep_conditions: "SELECT x.* FROM mdep_conditions x JOIN mdep_assessments m ON m.id = x.assessment_id JOIN strategic_action_sets s ON s.id = m.action_set_id WHERE s.cycle_id = ?",
  mdep_direction_briefs: "SELECT x.* FROM mdep_direction_briefs x JOIN mdep_assessments m ON m.id = x.assessment_id JOIN strategic_action_sets s ON s.id = m.action_set_id WHERE s.cycle_id = ?",
  strategic_objectives: "SELECT * FROM strategic_objectives WHERE cycle_id = ?",
  strategic_initiatives: "SELECT * FROM strategic_initiatives WHERE cycle_id = ?",
  execution_plans: "SELECT * FROM execution_plans WHERE cycle_id = ?",
  kpi_specs: "SELECT * FROM kpi_specs WHERE cycle_id = ?",
  budget_entries: "SELECT * FROM budget_entries WHERE cycle_id = ?",
  area_scorecards: "SELECT * FROM area_scorecards WHERE cycle_id = ?",
  quarterly_followups: "SELECT * FROM quarterly_followups WHERE cycle_id = ?",
  annual_reviews: "SELECT * FROM annual_reviews WHERE cycle_id = ?",
  annual_review_observations: "SELECT * FROM annual_review_observations WHERE cycle_id = ?",
  approvals: "SELECT * FROM approvals WHERE cycle_id = ?",
  module_progress: "SELECT * FROM module_progress WHERE cycle_id = ?",
};

export async function executiveReportContext() {
  const actor = await getActor();
  if (!actor?.organizationId) return { actor, allowed: false as const };
  const members = await getMembers(actor.organizationId);
  const member = members.find((item) => item.id === actor.memberId);
  const allowed = canViewExecutiveReport(actor.role, actor.role === "owner" || member?.status === "active", Boolean(member?.is_director));
  if (!allowed) return { actor, allowed: false as const };
  const cycle = await getCurrentCycle(actor.organizationId);
  if (!cycle) return { actor, allowed: true as const, cycle: null, organization: null };
  const organization = await getD1().prepare("SELECT * FROM organizations WHERE id = ? LIMIT 1").bind(actor.organizationId).first<Row>();
  return { actor, allowed: true as const, cycle, organization };
}

export async function loadExecutiveReport(organization: Row, cycle: Row): Promise<ExecutiveReport> {
  const entries = await Promise.all(Object.entries(queries).map(async ([table, query]) => {
    const data = await getD1().prepare(query).bind(String(cycle.id)).all<Row>();
    return [table, [...(data.results ?? [])].sort((a, b) => String(a.id ?? "").localeCompare(String(b.id ?? "")))] as const;
  }));
  const rows: ReportRows = Object.fromEntries(entries);
  return buildExecutiveReport(organization, cycle, rows);
}

export async function reportFingerprint(report: ExecutiveReport): Promise<string> {
  const bytes = new TextEncoder().encode(JSON.stringify(report));
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export type SavedReport = { id: string; created_at: string; actor_user_id: string; payload_json: string; subject_id: string };
export async function reportHistory(cycleId: string): Promise<Pick<SavedReport, "id" | "created_at" | "actor_user_id">[]> {
  return (await getD1().prepare("SELECT id, created_at, actor_user_id FROM audit_events WHERE cycle_id = ? AND event_type = 'sprint9.report.captured' ORDER BY created_at DESC, rowid DESC LIMIT 30")
    .bind(cycleId).all<Pick<SavedReport, "id" | "created_at" | "actor_user_id">>()).results ?? [];
}

export async function savedReport(cycleId: string, id: string): Promise<SavedReport | null> {
  return getD1().prepare("SELECT id, created_at, actor_user_id, payload_json, subject_id FROM audit_events WHERE cycle_id = ? AND event_type = 'sprint9.report.captured' AND id = ? LIMIT 1")
    .bind(cycleId, id).first<SavedReport>();
}

export async function savedReportByFingerprint(cycleId: string, fingerprint: string): Promise<Pick<SavedReport, "id"> | null> {
  return getD1().prepare("SELECT id FROM audit_events WHERE cycle_id = ? AND event_type = 'sprint9.report.captured' AND subject_id = ? ORDER BY rowid DESC LIMIT 1")
    .bind(cycleId, fingerprint).first<Pick<SavedReport, "id">>();
}
