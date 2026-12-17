import { kpiIssues, validDate } from "./sprint7-policy.mts";

export type KpiState = "pendiente" | "no_calculable" | "en_objetivo" | "atencion" | "desviacion";
export type ExecutionState = "pendiente" | "en_plazo" | "atencion" | "retrasada";
export type MilestoneCheck = { date: string; name: string; result: "completed" | "pending"; evidence: string };

export function canWriteSprint8(member: { role: string; status: string; is_leader: number | boolean }): boolean {
  return member.status === "active" && Boolean(member.is_leader) &&
    ["owner", "admin", "leader"].includes(member.role);
}

export function canDecideAnnual(member: { role: string; status: string; is_leader: number | boolean;
  is_director: number | boolean }): boolean {
  return canWriteSprint8(member) && Boolean(member.is_director);
}

export function canObserveAnnual(member: { role: string; status: string; is_leader: number | boolean }): boolean {
  return canWriteSprint8(member) || member.role === "consultant" && member.status === "active";
}

function numeric(value: string): number | null {
  const clean = value.trim();
  if (!/^[+-]?(?:\d+(?:[.,]\d+)?|[.,]\d+)$/.test(clean)) return null;
  const n = Number(clean.replace(",", "."));
  return Number.isFinite(n) ? n : null;
}

export function validMeasurement(value: string): boolean { return numeric(value) !== null; }

function range(value: string): [number, number] | null {
  const parts = value.split("..");
  if (parts.length !== 2) return null;
  const lower = numeric(parts[0]), upper = numeric(parts[1]);
  return lower !== null && upper !== null && lower < upper ? [lower, upper] : null;
}

export function classifyKpi(spec: {
  status: string; formula: string; denominator: string; requires_denominator: number | boolean;
  source: string; baseline: string; target: string; frequency: string;
  responsible_member_id: string | null; direction: string; tolerance: string; tolerance_rationale: string;
}, measurement: string, measuredDenominator: string): KpiState {
  if (!measurement.trim()) return "pendiente";
  if ((spec.requires_denominator || /[/÷]/.test(spec.formula)) &&
    (numeric(measuredDenominator) === null || (numeric(measuredDenominator) ?? 0) <= 0)) return "no_calculable";
  const value = numeric(measurement);
  if (value === null || spec.status !== "approved") return "pendiente";
  if (kpiIssues({ formula: spec.formula, denominator: spec.denominator,
    requiresDenominator: Boolean(spec.requires_denominator), source: spec.source,
    baseline: spec.baseline, target: spec.target, frequency: spec.frequency,
    responsibleMemberId: spec.responsible_member_id ?? "", direction: spec.direction,
    tolerance: spec.tolerance, toleranceRationale: spec.tolerance_rationale }).length) return "pendiente";
  if (spec.direction === "range") {
    const goal = range(spec.target), band = range(spec.tolerance);
    if (!goal || !band) return "pendiente";
    return value >= goal[0] && value <= goal[1] ? "en_objetivo" :
      value >= band[0] && value <= band[1] ? "atencion" : "desviacion";
  }
  const goal = numeric(spec.target), threshold = numeric(spec.tolerance);
  if (goal === null || threshold === null) return "pendiente";
  if (spec.direction === "higher") return value >= goal ? "en_objetivo" : value >= threshold ? "atencion" : "desviacion";
  if (spec.direction === "lower") return value <= goal ? "en_objetivo" : value <= threshold ? "atencion" : "desviacion";
  return "pendiente";
}

export function quarterBounds(key: string): { start: string; end: string } | null {
  const match = /^(\d{4})-Q([1-4])$/.exec(key);
  if (!match) return null;
  const year = Number(match[1]), quarter = Number(match[2]);
  if (year < 2000 || year > 2100) return null;
  const start = `${year}-${String((quarter - 1) * 3 + 1).padStart(2, "0")}-01`;
  const end = new Date(Date.UTC(year, quarter * 3, 0)).toISOString().slice(0, 10);
  return { start, end };
}

export function defaultQuarter(keys: string[], today: string): string {
  return [...keys].reverse().find((key) => {
    const bounds = quarterBounds(key);
    return bounds && bounds.start <= today;
  }) ?? keys[0] ?? "";
}

export function executionState(plan: { end_date: string | null; milestones_json: string },
  asOf: string, checks: MilestoneCheck[], blocked: boolean): ExecutionState {
  if (!validDate(asOf)) return "pendiente";
  let milestones: { date: string; name: string }[];
  try {
    const parsed: unknown = JSON.parse(plan.milestones_json);
    if (!Array.isArray(parsed)) return "pendiente";
    milestones = parsed;
  } catch { return "pendiente"; }
  if (!milestones.length || milestones.some((m) => !validDate(m.date) || !m.name?.trim())) return "pendiente";
  const due = milestones.filter((m) => m.date <= asOf);
  if (!due.length) return "pendiente";
  if (checks.length !== due.length || due.some((m) => !checks.some((c) => c.date === m.date && c.name === m.name))) return "pendiente";
  if (checks.some((c) => c.result === "completed" && !c.evidence.trim())) return "pendiente";
  const incomplete = checks.some((c) => c.result !== "completed");
  if (incomplete && (plan.end_date && plan.end_date < asOf || due.some((m) => m.date < asOf && checks.some((c) => c.date === m.date && c.name === m.name && c.result === "pending")))) return "retrasada";
  if (incomplete || blocked) return "atencion";
  return "en_plazo";
}

export function validAnnualPeriod(start: string, end: string): boolean {
  if (!validDate(start) || !validDate(end) || end < start) return false;
  const next = new Date(`${start}T00:00:00Z`);
  next.setUTCFullYear(next.getUTCFullYear() + 1);
  return end < next.toISOString().slice(0, 10) &&
    // The period must cover an integral twelve-month review window.
    end === new Date(next.getTime() - 86400000).toISOString().slice(0, 10);
}
