import { getD1 } from "@/db";
import type { SourceRow, SourceRows } from "./sprint10-policy.mts";

// Fixed SQL whitelist. Every child table is joined back to the authenticated
// cycle; an arbitrary table name or organization ID never comes from a URL.
const byCycle: Record<string, string> = {
  module_progress: "SELECT * FROM module_progress WHERE cycle_id = ? AND module_slug IN ('organizacion','diagnostico','analisis-interno','analisis-externo','foda','formulacion','porter','objetivos','iniciativas','ejecucion','kpis')",
  approvals: "SELECT * FROM approvals WHERE cycle_id = ?",
  evidence_files: "SELECT e.* FROM evidence_files e JOIN strategy_cycles c ON c.id = e.cycle_id WHERE c.id = ? AND e.organization_id = c.organization_id",
  project_profiles: "SELECT * FROM project_profiles WHERE cycle_id = ?",
  philosophy_answers: "SELECT * FROM philosophy_answers WHERE cycle_id = ?",
  philosophy_statements: "SELECT * FROM philosophy_statements WHERE cycle_id = ?",
  value_behaviors: "SELECT * FROM value_behaviors WHERE cycle_id = ?",
  diagnostic_inputs: "SELECT * FROM diagnostic_inputs WHERE cycle_id = ?",
  foda_sets: "SELECT * FROM foda_sets WHERE cycle_id = ?",
  foda_factors: "SELECT * FROM foda_factors WHERE cycle_id = ?",
  foda_evidence: "SELECT e.* FROM foda_evidence e JOIN foda_factors f ON f.id = e.factor_id WHERE f.cycle_id = ?",
  foda_validations: "SELECT x.* FROM foda_validations x JOIN foda_sets s ON s.id = x.set_id WHERE s.cycle_id = ?",
  foda_set_snapshots: "SELECT x.* FROM foda_set_snapshots x JOIN foda_sets s ON s.id = x.set_id WHERE s.cycle_id = ?",
  foda_change_requests: "SELECT x.* FROM foda_change_requests x JOIN foda_sets s ON s.id = x.set_id WHERE s.cycle_id = ?",
  foda_matrix_versions: "SELECT x.* FROM foda_matrix_versions x JOIN foda_sets s ON s.id = x.set_id WHERE s.cycle_id = ?",
  foda_cross_scores: "SELECT x.* FROM foda_cross_scores x JOIN foda_matrix_versions m ON m.id = x.matrix_id JOIN foda_sets s ON s.id = m.set_id WHERE s.cycle_id = ?",
  foda_matrix_votes: "SELECT x.* FROM foda_matrix_votes x JOIN foda_matrix_versions m ON m.id = x.matrix_id JOIN foda_sets s ON s.id = m.set_id WHERE s.cycle_id = ?",
  foda_qualitative_notes: "SELECT x.* FROM foda_qualitative_notes x JOIN foda_matrix_versions m ON m.id = x.matrix_id JOIN foda_sets s ON s.id = m.set_id WHERE s.cycle_id = ?",
  foda_vulnerabilities: "SELECT x.* FROM foda_vulnerabilities x JOIN foda_matrix_versions m ON m.id = x.matrix_id JOIN foda_sets s ON s.id = m.set_id WHERE s.cycle_id = ?",
  strategic_action_sets: "SELECT * FROM strategic_action_sets WHERE cycle_id = ?",
  strategic_actions: "SELECT x.* FROM strategic_actions x JOIN strategic_action_sets s ON s.id = x.action_set_id WHERE s.cycle_id = ?",
  strategic_action_votes: "SELECT x.* FROM strategic_action_votes x JOIN strategic_action_sets s ON s.id = x.action_set_id WHERE s.cycle_id = ?",
  mdep_assessments: "SELECT x.* FROM mdep_assessments x JOIN strategic_action_sets s ON s.id = x.action_set_id WHERE s.cycle_id = ?",
  mdep_affinities: "SELECT x.* FROM mdep_affinities x JOIN mdep_assessments m ON m.id = x.assessment_id JOIN strategic_action_sets s ON s.id = m.action_set_id WHERE s.cycle_id = ?",
  mdep_affinity_drafts: "SELECT x.* FROM mdep_affinity_drafts x JOIN mdep_assessments m ON m.id = x.assessment_id JOIN strategic_action_sets s ON s.id = m.action_set_id WHERE s.cycle_id = ?",
  mdep_criteria: "SELECT x.* FROM mdep_criteria x JOIN mdep_assessments m ON m.id = x.assessment_id JOIN strategic_action_sets s ON s.id = m.action_set_id WHERE s.cycle_id = ?",
  mdep_conditions: "SELECT x.* FROM mdep_conditions x JOIN mdep_assessments m ON m.id = x.assessment_id JOIN strategic_action_sets s ON s.id = m.action_set_id WHERE s.cycle_id = ?",
  mdep_direction_briefs: "SELECT x.* FROM mdep_direction_briefs x JOIN mdep_assessments m ON m.id = x.assessment_id JOIN strategic_action_sets s ON s.id = m.action_set_id WHERE s.cycle_id = ?",
  mdep_votes: "SELECT x.* FROM mdep_votes x JOIN mdep_assessments m ON m.id = x.assessment_id JOIN strategic_action_sets s ON s.id = m.action_set_id WHERE s.cycle_id = ?",
  strategic_objectives: "SELECT * FROM strategic_objectives WHERE cycle_id = ?",
  strategic_initiatives: "SELECT * FROM strategic_initiatives WHERE cycle_id = ?",
  execution_plans: "SELECT * FROM execution_plans WHERE cycle_id = ?",
  kpi_specs: "SELECT * FROM kpi_specs WHERE cycle_id = ?",
  budget_entries: "SELECT * FROM budget_entries WHERE cycle_id = ?",
  area_scorecards: "SELECT * FROM area_scorecards WHERE cycle_id = ?",
  quarterly_followups: "SELECT * FROM quarterly_followups WHERE cycle_id = ?",
};

export async function loadSprint10Sources(organizationId: string, cycleId: string): Promise<SourceRows> {
  const db = getD1();
  // D1 batch runs the SELECTs in one transaction, so a baseline cannot mix
  // planning rows from before and after a concurrent edit.
  const tables = Object.keys(byCycle);
  const statements = [
    db.prepare("SELECT * FROM organizations WHERE id = ?").bind(organizationId),
    db.prepare("SELECT * FROM strategy_cycles WHERE id = ? AND organization_id = ?").bind(cycleId, organizationId),
    db.prepare("SELECT id, organization_id, auth_user_id, display_name, role, is_leader, is_director, status, created_at, updated_at FROM members WHERE organization_id = ?").bind(organizationId),
    ...tables.map((table) => db.prepare(byCycle[table]).bind(cycleId)),
  ];
  const results = await db.batch<SourceRow>(statements);
  const organization = results[0].results?.[0], cycle = results[1].results?.[0];
  if (!organization || !cycle) throw new Error("Organización o ciclo fuera de la instancia autorizada.");
  const rows: SourceRows = { organizations: [organization], strategy_cycles: [cycle],
    members: [...(results[2].results ?? [])].sort((a, b) => String(a.id ?? "").localeCompare(String(b.id ?? ""))) };
  for (const [index, table] of tables.entries()) rows[table] = [...(results[index + 3].results ?? [])]
    .sort((a, b) => String(a.id ?? "").localeCompare(String(b.id ?? "")));
  return rows;
}
