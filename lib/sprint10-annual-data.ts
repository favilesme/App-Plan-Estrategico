import { annualQuarterKeys, type AnnualCutInput } from "./sprint10-annual-policy.mts";
import type { SourceRow } from "./sprint10-policy.mts";

const string = (value: unknown) => String(value ?? "");
const unique = (values: string[]) => [...new Set(values.filter(Boolean))];

async function byIds(db: D1Database, table: string, ids: string[], cycleId: string,
  organizationId?: string): Promise<SourceRow[]> {
  if (!["followup_period_events", "annual_reviews", "planning_baselines"].includes(table))
    throw new Error("Familia de fuente anual no admitida.");
  const selected = unique(ids);
  if (!selected.length) return [];
  const placeholders = selected.map(() => "?").join(",");
  const scoped = organizationId ? " AND organization_id = ?" : "";
  const values = [cycleId, ...selected, ...(organizationId ? [organizationId] : [])];
  return (await db.prepare(`SELECT * FROM ${table} WHERE cycle_id = ? AND id IN (${placeholders})${scoped}`)
    .bind(...values).all<SourceRow>()).results ?? [];
}

// `fixed` is the archived manifest snapshot. Omitting it selects the latest
// live closure/review for a new issue. Passing it reads only the exact old IDs.
export async function loadAnnualCutInput(db: D1Database, organizationId: string,
  cycleId: string, periodStart: string, periodEnd: string,
  fixed?: SourceRow): Promise<AnnualCutInput | null> {
  const keys = annualQuarterKeys(periodStart, periodEnd);
  if (!keys) return null;
  const cycle = await db.prepare("SELECT * FROM strategy_cycles WHERE id = ? AND organization_id = ?")
    .bind(cycleId, organizationId).first<SourceRow>();
  if (!cycle) return null;
  let periodEvents: SourceRow[];
  let review: SourceRow | null;
  if (fixed) {
    const items = fixed.quarters;
    if (!Array.isArray(items) || items.length !== 4 ||
      items.some((item) => !item || typeof item !== "object" || Array.isArray(item))) return null;
    periodEvents = await byIds(db, "followup_period_events",
      items.map((item) => string((item as SourceRow).eventId)), cycleId, organizationId);
    const reviewId = (fixed.approvedReview as SourceRow | null)?.id;
    review = reviewId ? (await byIds(db, "annual_reviews", [string(reviewId)], cycleId))[0] ?? null : null;
    if (reviewId && !review) return null;
  } else {
    periodEvents = (await db.prepare(`SELECT * FROM followup_period_events WHERE organization_id = ?
      AND cycle_id = ? AND quarter_key IN (?,?,?,?) ORDER BY quarter_key, revision DESC`)
      .bind(organizationId, cycleId, ...keys).all<SourceRow>()).results ?? [];
    review = await db.prepare(`SELECT * FROM annual_reviews WHERE cycle_id = ? AND period_start = ?
      AND period_end = ? ORDER BY revision DESC LIMIT 1`)
      .bind(cycleId, periodStart, periodEnd).first<SourceRow>();
  }
  const baselineIds = fixed && Array.isArray(fixed.quarters) ? fixed.quarters.map((item) =>
    string((item as SourceRow).baselineId)) : periodEvents.map((item) => string(item.planning_baseline_id));
  const baselines = await byIds(db, "planning_baselines", baselineIds, cycleId, organizationId);
  const observations = review && string(review.status) === "approved" ?
    (await db.prepare("SELECT * FROM annual_review_observations WHERE review_id = ? AND cycle_id = ? ORDER BY id")
      .bind(review.id, cycleId).all<SourceRow>()).results ?? [] : [];
  const auditIds = [...periodEvents.map((item) => string(item.id)),
    ...baselines.map((item) => string(item.id)), ...(review ? [string(review.id)] : [])];
  const ids = unique(auditIds);
  const audits = ids.length ? (await db.prepare(`SELECT * FROM audit_events WHERE organization_id = ?
    AND cycle_id = ? AND subject_id IN (${ids.map(() => "?").join(",")})`)
    .bind(organizationId, cycleId, ...ids).all<SourceRow>()).results ?? [] : [];
  return { organizationId, cycle, periodStart, periodEnd, periodEvents,
    baselines, audits, annualReviews: review ? [review] : [], observations };
}
