import { quarterBounds, validAnnualPeriod } from "./sprint8-policy.mts";
import { canonicalJson, closedPeriodIntegrity, followupPeriodCloseRecorded,
  planningBaselineApprovalRecorded, planningBaselineIntegrity, type SourceRow } from "./sprint10-policy.mts";

const string = (value: unknown) => String(value ?? "");
const number = (value: unknown) => Number(value ?? 0);

export type AnnualCutInput = {
  organizationId: string;
  cycle: SourceRow;
  periodStart: string;
  periodEnd: string;
  periodEvents: SourceRow[];
  baselines: SourceRow[];
  audits: SourceRow[];
  annualReviews: SourceRow[];
  observations: SourceRow[];
};

export type AnnualCutSource = {
  quarterKey: string;
  event: SourceRow;
  baseline: SourceRow;
};

export type AnnualCutSelection = {
  periodStart: string;
  periodEnd: string;
  quarters: AnnualCutSource[];
  approvedReview: SourceRow | null;
  observations: SourceRow[];
};

export type AnnualCutCheck = { issues: string[]; selection: AnnualCutSelection | null };

// This value is stored verbatim with an issued annual document. In particular,
// the approved review and its observations are frozen by content as well as ID.
export function annualSourceSnapshot(organizationId: string, cycleId: string,
  selection: AnnualCutSelection): SourceRow {
  return {
    organizationId, cycleId, periodStart: selection.periodStart, periodEnd: selection.periodEnd,
    quarters: selection.quarters.map(({ quarterKey, event, baseline }) => ({
      quarterKey, eventId: event.id, eventRevision: event.revision,
      eventSha256: event.snapshot_sha256, baselineId: baseline.id,
      baselineVersion: baseline.version, baselineSha256: baseline.snapshot_sha256,
    })),
    approvedReview: selection.approvedReview,
    observations: [...selection.observations].sort((a, b) => string(a.id).localeCompare(string(b.id))),
  };
}

export function annualSourceManifest(selection: AnnualCutSelection): SourceRow[] {
  return [
    ...selection.quarters.flatMap(({ quarterKey, event, baseline }) => [
      { table: "followup_period_events", id: event.id, version: event.revision,
        sha256: event.snapshot_sha256, period: quarterKey },
      { table: "planning_baselines", id: baseline.id, version: baseline.version,
        sha256: baseline.snapshot_sha256, period: quarterKey },
    ]),
    ...(selection.approvedReview ? [{ table: "annual_reviews", id: selection.approvedReview.id,
      version: selection.approvedReview.revision, status: "approved" }] : []),
    ...selection.observations.map((item) => ({ table: "annual_review_observations", id: item.id,
      reviewId: item.review_id })),
  ];
}

export function annualObjectKeyMatches(document: SourceRow): boolean {
  return document.r2_key === `reports/${document.organization_id}/${document.cycle_id}/annual/${document.period_start}/${document.id}.pdf`;
}

export function annualCutAuditRecorded(document: SourceRow, audit: SourceRow | null): boolean {
  if (!audit || string(audit.event_type) !== "sprint10.annual_cut.issued" ||
    string(audit.subject_type) !== "annual_cut_document" ||
    string(audit.subject_id) !== string(document.id) ||
    string(audit.organization_id) !== string(document.organization_id) ||
    string(audit.cycle_id) !== string(document.cycle_id) ||
    string(audit.actor_user_id) !== string(document.created_by_user_id)) return false;
  try {
    const payload = JSON.parse(string(audit.payload_json)) as SourceRow;
    const source = JSON.parse(string(document.source_snapshot_json)) as SourceRow;
    const quarters = source.quarters as SourceRow[];
    return string(payload.periodStart) === string(document.period_start) &&
      string(payload.periodEnd) === string(document.period_end) &&
      number(payload.revision) === number(document.revision) &&
      string(payload.priorId) === string(document.prior_id) &&
      string(payload.sourceSha256) === string(document.source_sha256) &&
      string(payload.pdfSha256) === string(document.pdf_sha256) &&
      (string(document.render_version) === "sprint10-pdf-v2" ||
        string(payload.renderVersion) === string(document.render_version)) &&
      Array.isArray(quarters) &&
      canonicalJson(payload.quarterEventIds) === canonicalJson(quarters.map((item) => item.eventId)) &&
      string(payload.reviewId) === string((source.approvedReview as SourceRow | null)?.id);
  } catch { return false; }
}

// A twelve-month annual cut must consist of four complete, consecutive
// calendar quarters. An annual review that starts inside a quarter is still
// valid in Sprint 8, but cannot be represented as four complete quarter cuts.
export function annualQuarterKeys(start: string, end: string): string[] | null {
  if (!validAnnualPeriod(start, end)) return null;
  const match = /^(\d{4})-(01|04|07|10)-01$/.exec(start);
  if (!match) return null;
  const first = Number(match[1]) * 4 + (Number(match[2]) - 1) / 3;
  const keys = Array.from({ length: 4 }, (_, index) => {
    const slot = first + index;
    return `${Math.floor(slot / 4)}-Q${slot % 4 + 1}`;
  });
  return quarterBounds(keys[0])?.start === start && quarterBounds(keys[3])?.end === end ? keys : null;
}

export function annualReviewApprovalRecorded(review: SourceRow, audit: SourceRow | null): boolean {
  if (!audit || string(review.status) !== "approved" ||
    string(audit.event_type) !== "sprint8.annual.approved" ||
    string(audit.subject_type) !== "annual_review" ||
    string(audit.subject_id) !== string(review.id) ||
    string(audit.cycle_id) !== string(review.cycle_id) ||
    string(audit.actor_user_id) !== string(review.actor_user_id)) return false;
  try {
    const payload = JSON.parse(string(audit.payload_json)) as SourceRow;
    return string(payload.periodStart) === string(review.period_start) &&
      string(payload.periodEnd) === string(review.period_end) &&
      number(payload.revision) === number(review.revision) &&
      string(payload.priorId) === string(review.prior_id) &&
      string(payload.status) === "approved" &&
      string(payload.provenance) === string(review.provenance);
  } catch { return false; }
}

export async function selectAnnualCutSources(input: AnnualCutInput): Promise<AnnualCutCheck> {
  const issues: string[] = [];
  const keys = annualQuarterKeys(input.periodStart, input.periodEnd);
  if (!keys) return { issues: ["[FALTA] Período anual de cuatro trimestres completos."], selection: null };
  if (string(input.cycle.organization_id) !== input.organizationId ||
    string(input.cycle.start_date) > input.periodStart ||
    string(input.cycle.end_date) < input.periodEnd)
    return { issues: ["[FALTA] El ciclo no cubre los doce meses del corte anual."], selection: null };

  const quarters: AnnualCutSource[] = [];
  for (const key of keys) {
    const revisions = input.periodEvents.filter((item) =>
      string(item.cycle_id) === string(input.cycle.id) &&
      string(item.organization_id) === input.organizationId &&
      string(item.quarter_key) === key).sort((a, b) => number(b.revision) - number(a.revision));
    const event = revisions[0];
    if (!event || string(event.status) !== "closed" ||
      revisions.length > 1 && number(revisions[0].revision) === number(revisions[1].revision)) {
      issues.push(`[FALTA] Cierre vigente y único de ${key}.`);
      continue;
    }
    const baseline = input.baselines.find((item) =>
      string(item.id) === string(event.planning_baseline_id) &&
      string(item.cycle_id) === string(input.cycle.id) &&
      string(item.organization_id) === input.organizationId);
    const baselineAudit = input.audits.find((item) => string(item.subject_id) === string(baseline?.id) &&
      string(item.event_type) === "sprint10.planning_baseline.approved");
    const closeAudit = input.audits.find((item) => string(item.subject_id) === string(event.id) &&
      string(item.event_type) === "sprint10.followup_period.closed");
    if (!baseline || !await planningBaselineIntegrity(baseline) ||
      !planningBaselineApprovalRecorded(baseline, baselineAudit ?? null) ||
      !await closedPeriodIntegrity(event, baseline) ||
      !followupPeriodCloseRecorded(event, closeAudit ?? null)) {
      issues.push(`[FALTA] Fuentes, línea base o auditoría íntegra de ${key}.`);
      continue;
    }
    quarters.push({ quarterKey: key, event, baseline });
  }

  const reviews = input.annualReviews.filter((item) =>
    string(item.cycle_id) === string(input.cycle.id) &&
    string(item.period_start) === input.periodStart &&
    string(item.period_end) === input.periodEnd)
    .sort((a, b) => number(b.revision) - number(a.revision));
  const currentReview = reviews[0];
  let approvedReview: SourceRow | null = null;
  let observations: SourceRow[] = [];
  if (currentReview && string(currentReview.status) === "approved") {
    const approvalAudit = input.audits.find((item) =>
      string(item.subject_id) === string(currentReview.id) &&
      string(item.event_type) === "sprint8.annual.approved");
    let linked: unknown;
    try { linked = JSON.parse(string(currentReview.source_followups_json)); } catch { /* rejected below */ }
    const fixedFollowups = quarters.flatMap(({ event }) => {
      try { return (JSON.parse(string(event.source_followups_json)) as string[]); }
      catch { return []; }
    });
    if (!annualReviewApprovalRecorded(currentReview, approvalAudit ?? null) ||
      !Array.isArray(linked) || linked.some((id) => typeof id !== "string") ||
      canonicalJson([...linked].sort()) !== canonicalJson([...fixedFollowups].sort()))
      issues.push("[FALTA] Revisión anual aprobada vinculada a los cuatro cierres vigentes.");
    else {
      approvedReview = currentReview;
      observations = input.observations.filter((item) =>
        string(item.review_id) === string(currentReview.id) &&
        string(item.cycle_id) === string(input.cycle.id));
    }
  }
  if (issues.length || quarters.length !== 4) return { issues, selection: null };
  return { issues: [], selection: { periodStart: input.periodStart, periodEnd: input.periodEnd,
    quarters, approvedReview, observations } };
}
