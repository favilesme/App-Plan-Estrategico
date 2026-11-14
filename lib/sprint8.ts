import { getD1 } from "@/db";

export type QuarterlyFollowup = {
  id: string; cycle_id: string; plan_id: string; quarter_key: string; revision: number; prior_id: string | null;
  plan_version: number; plan_snapshot_json: string; kpi_id: string | null; kpi_version: number | null;
  kpi_rule_json: string; measurement: string; measured_denominator: string; progress_note: string;
  milestone_checks_json: string; deviations: string; blockers: string; external_changes: string;
  proposed_decision: string; corrective_action: string; corrective_objective: string; evidence_json: string;
  provenance: string; correction_reason: string; actor_user_id: string; created_at: string;
};

export type AnnualReview = {
  id: string; cycle_id: string; period_start: string; period_end: string; revision: number;
  prior_id: string | null; status: string; summary: string; context_changes: string;
  proposed_decision: string; measures: string; evidence_json: string; source_followups_json: string;
  provenance: string; correction_reason: string; actor_user_id: string; created_at: string;
};

export type AnnualObservation = {
  id: string; cycle_id: string; review_id: string; actor_user_id: string; actor_role: string;
  observation: string; evidence_json: string; provenance: string; created_at: string;
};

export async function getQuarterlyFollowups(cycleId: string): Promise<QuarterlyFollowup[]> {
  return (await getD1().prepare("SELECT * FROM quarterly_followups WHERE cycle_id = ? ORDER BY quarter_key DESC, plan_id, revision DESC")
    .bind(cycleId).all<QuarterlyFollowup>()).results ?? [];
}

export async function getAnnualReviews(cycleId: string): Promise<AnnualReview[]> {
  return (await getD1().prepare("SELECT * FROM annual_reviews WHERE cycle_id = ? ORDER BY period_start DESC, revision DESC")
    .bind(cycleId).all<AnnualReview>()).results ?? [];
}

export async function getAnnualObservations(cycleId: string): Promise<AnnualObservation[]> {
  return (await getD1().prepare("SELECT * FROM annual_review_observations WHERE cycle_id = ? ORDER BY created_at, rowid")
    .bind(cycleId).all<AnnualObservation>()).results ?? [];
}
