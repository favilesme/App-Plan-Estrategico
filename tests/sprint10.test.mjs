import test from "node:test";
import assert from "node:assert/strict";
import { PLANNING_MODULES, REQUIRED_PLANNING_SOURCES, canonicalJson, planningIssues, planningManifest,
  planningApprovalIssues, planningBaselineApprovalRecorded, planningBaselineIntegrity, closedPeriodIntegrity, planningSnapshotRows,
  quarterIssues, sha256 } from "../lib/sprint10-policy.mts";
import { BUDGET_PERIODS } from "../lib/sprint7-policy.mts";
import { sprint7ReviewSubject, sprint7ReviewTokens } from "../lib/sprint7-review-policy.mts";
import { reviewSourceIds } from "../lib/sprint6-review-policy.mts";

const organization = { id: "org", name: "[SIMULADO PARA PRUEBA] Empresa", sector: "Servicios" };
const cycle = { id: "cycle", organization_id: "org", name: "[SIMULADO PARA PRUEBA] 2027",
  start_date: "2027-01-01", end_date: "2027-12-31", methodology_version: "AP-PE-2026.09-MDEP-1.1" };
function planningRows() {
  const rows = Object.fromEntries(REQUIRED_PLANNING_SOURCES.map((table) => [table,
    [{ id: `${table}-1`, status: "approved", version: 1 }]]));
  rows.project_profiles = [{ id: "profile", scope: "Estrategia", calendar_notes: "2027",
    primary_sources: "Actas", secondary_sources: "" }];
  rows.module_progress = PLANNING_MODULES.map((module_slug) => ({ id: module_slug, module_slug, status: "approved" }));
  rows.approvals = [{ id: "sprint7-final", gate_key: "sprint7.demo.final", status: "approved" }];
  rows.foda_matrix_versions = [{ id: "matrix", status: "approved", source_snapshot_id: "snapshot" }];
  rows.foda_set_snapshots = [{ id: "snapshot", version: 1 }];
  rows.mdep_assessments = [{ id: "mdep", status: "approved", choice_direction: "enfoque",
    choice_rationale: "[SIMULADO PARA PRUEBA] decisión" }];
  rows.organizations = [organization]; rows.strategy_cycles = [cycle];
  return rows;
}

test("la cobertura preliminar bloquea módulos, contexto y fuentes faltantes sin inventar datos", () => {
  const rows = planningRows();
  assert.deepEqual(planningIssues(organization, cycle, rows), []);
  rows.diagnostic_inputs = [];
  rows.module_progress = rows.module_progress.filter((row) => row.module_slug !== "kpis");
  rows.project_profiles[0].scope = "";
  const issues = planningIssues(organization, cycle, rows).join(" ");
  assert.match(issues, /diagnóstico con fuentes/);
  assert.match(issues, /módulo KPI/);
  assert.match(issues, /Alcance/);
  assert.match(planningIssues({ ...organization, sector: "" }, cycle, rows).join(" "), /sector/);
});

test("la aprobación de demostración es prerequisito, nunca aprobación de línea base", () => {
  const rows = planningRows();
  rows.approvals = [];
  assert.match(planningIssues(organization, cycle, rows).join(" "), /no equivale a línea base/);
  rows.approvals = [{ id: "sprint7-final", gate_key: "sprint7.demo.final", status: "approved" }];
  rows.kpi_specs[0].status = "draft";
  assert.match(planningIssues(organization, cycle, rows).join(" "), /definiciones KPI/);
});

test("el manifiesto es estable y excluye mediciones y revisión anual", () => {
  const rows = planningRows();
  rows.quarterly_followups = [{ id: "measurement", revision: 2 }];
  rows.annual_reviews = [{ id: "review", revision: 1 }];
  const entries = planningManifest(rows);
  assert.equal(entries.some((item) => item.id === "measurement" || item.id === "review"), false);
  assert.deepEqual(entries, [...entries].sort((a, b) => a.table.localeCompare(b.table) || a.id.localeCompare(b.id)));
});

test("la huella de planificación es estable, excluye seguimiento y membresía, y cambia con un dato planificado", async () => {
  const rows = planningRows();
  rows.members = [{ id: "member", status: "active" }];
  rows.quarterly_followups = [{ id: "measurement", measurement: "8" }];
  const before = await sha256(canonicalJson(planningSnapshotRows(rows)));
  rows.members[0].status = "inactive";
  rows.quarterly_followups[0].measurement = "9";
  assert.equal(await sha256(canonicalJson(planningSnapshotRows(rows))), before);
  rows.strategic_objectives[0].version = 2;
  assert.notEqual(await sha256(canonicalJson(planningSnapshotRows(rows))), before);
});

test("una línea base exige snapshot canónico, huella, manifiesto y ciclo coherentes", async () => {
  const rows = planningRows();
  const snapshot = planningSnapshotRows(rows), snapshot_json = canonicalJson(snapshot);
  const baseline = { id: "baseline", organization_id: "org", cycle_id: "cycle", version: 1,
    snapshot_json, snapshot_sha256: await sha256(snapshot_json),
    manifest_json: canonicalJson(planningManifest(snapshot)) };
  assert.equal(await planningBaselineIntegrity(baseline), true);
  assert.equal(await planningBaselineIntegrity({ ...baseline, snapshot_sha256: "0".repeat(64) }), false);
  assert.equal(await planningBaselineIntegrity({ ...baseline, manifest_json: "[]" }), false);
  assert.equal(await planningBaselineIntegrity({ ...baseline, organization_id: "other" }), false);
  assert.equal(await planningBaselineIntegrity({ ...baseline, snapshot_json: "{invalid" }), false);
  const withTracking = { ...snapshot, quarterly_followups: [{ id: "measurement" }] };
  const trackingJson = canonicalJson(withTracking);
  assert.equal(await planningBaselineIntegrity({ ...baseline, snapshot_json: trackingJson,
    snapshot_sha256: await sha256(trackingJson) }), false);
});

test("una captura íntegra no equivale a aprobación nominal de dirección", async () => {
  const baseline = { id: "lb-1", organization_id: "org", cycle_id: "cycle", version: 1,
    prior_id: null, approved_by_user_id: "director-1", snapshot_sha256: "a".repeat(64) };
  const audit = { organization_id: "org", cycle_id: "cycle", actor_user_id: "director-1",
    event_type: "sprint10.planning_baseline.approved", subject_type: "planning_baseline",
    subject_id: "lb-1", payload_json: JSON.stringify({ version: 1,
      snapshotSha256: "a".repeat(64), priorId: null }) };
  assert.equal(planningBaselineApprovalRecorded(baseline, audit), true);
  assert.equal(planningBaselineApprovalRecorded(baseline, null), false);
  assert.equal(planningBaselineApprovalRecorded(baseline, { ...audit, actor_user_id: "other" }), false);
  assert.equal(planningBaselineApprovalRecorded(baseline, { ...audit, subject_id: "other" }), false);
  assert.equal(planningBaselineApprovalRecorded(baseline, { ...audit, payload_json: JSON.stringify({ version: 1,
    snapshotSha256: "b".repeat(64), priorId: null }) }), false);
});

test("un corte histórico conserva su línea base y revisiones exactas tras una reapertura", async () => {
  const rows = planningRows();
  const plan = { id: "plan-1", cycle_id: "cycle", objective_id: "objective-1", status: "approved",
    version: 1, start_date: "2027-01-01", end_date: "2027-12-31",
    milestones_json: '[{"date":"2027-03-15","name":"Hito"}]' };
  const spec = { id: "kpi-1", cycle_id: "cycle", objective_id: "objective-1", status: "approved",
    version: 1, formula: "A / B * 100", denominator: "actividades", requires_denominator: 1,
    source: "Ficha", baseline: "50", target: "80", frequency: "trimestral",
    responsible_member_id: "leader", direction: "higher", tolerance: "60",
    tolerance_rationale: "Criterio de ensayo" };
  rows.execution_plans = [plan]; rows.kpi_specs = [spec];
  const snapshot_json = canonicalJson(planningSnapshotRows(rows));
  const baseline = { id: "baseline", organization_id: "org", cycle_id: "cycle", version: 1,
    snapshot_json, snapshot_sha256: await sha256(snapshot_json),
    manifest_json: canonicalJson(planningManifest(JSON.parse(snapshot_json))) };
  const followup = { id: "followup-1", plan_id: "plan-1", cycle_id: "cycle",
    quarter_key: "2027-Q1", revision: 1, measurement: "80", plan_version: 1,
    plan_snapshot_json: JSON.stringify({ end_date: plan.end_date, milestones_json: plan.milestones_json }),
    kpi_id: spec.id, kpi_version: 1, kpi_rule_json: JSON.stringify({ status: spec.status,
      formula: spec.formula, denominator: spec.denominator, requires_denominator: spec.requires_denominator,
      source: spec.source, baseline: spec.baseline, target: spec.target, frequency: spec.frequency,
      responsible_member_id: spec.responsible_member_id, direction: spec.direction,
      tolerance: spec.tolerance, tolerance_rationale: spec.tolerance_rationale }) };
  const cutJson = canonicalJson({ quarterKey: "2027-Q1", planningBaselineId: baseline.id,
    planningBaselineVersion: baseline.version, planningBaselineSha256: baseline.snapshot_sha256,
    followups: [followup] });
  const event = { id: "close-1", organization_id: "org", cycle_id: "cycle", quarter_key: "2027-Q1",
    status: "closed", revision: 1, planning_baseline_id: baseline.id, snapshot_json: cutJson,
    snapshot_sha256: await sha256(cutJson), source_followups_json: '["followup-1"]' };
  assert.equal(await closedPeriodIntegrity(event, baseline), true);
  assert.equal(await closedPeriodIntegrity({ ...event, snapshot_sha256: "0".repeat(64) }, baseline), false);
  assert.equal(await closedPeriodIntegrity({ ...event, source_followups_json: "[]" }, baseline), false);
  assert.equal(await closedPeriodIntegrity({ ...event, status: "reopened" }, baseline), false);
  assert.equal(await closedPeriodIntegrity({ ...event, planning_baseline_id: "other" }, baseline), false);
  assert.equal(await closedPeriodIntegrity(event, { ...baseline, snapshot_sha256: "0".repeat(64) }), false);
  const wrongRule = { ...followup, kpi_rule_json: JSON.stringify({ ...JSON.parse(followup.kpi_rule_json), target: "90" }) };
  const wrongCutJson = canonicalJson({ quarterKey: "2027-Q1", planningBaselineId: baseline.id,
    planningBaselineVersion: baseline.version, planningBaselineSha256: baseline.snapshot_sha256,
    followups: [wrongRule] });
  assert.equal(await closedPeriodIntegrity({ ...event, snapshot_json: wrongCutJson,
    snapshot_sha256: await sha256(wrongCutJson) }, baseline), false);
  const wrongPlan = { ...followup, plan_snapshot_json: JSON.stringify({ end_date: "2028-12-31",
    milestones_json: plan.milestones_json }) };
  const wrongPlanJson = canonicalJson({ quarterKey: "2027-Q1", planningBaselineId: baseline.id,
    planningBaselineVersion: baseline.version, planningBaselineSha256: baseline.snapshot_sha256,
    followups: [wrongPlan] });
  assert.equal(await closedPeriodIntegrity({ ...event, snapshot_json: wrongPlanJson,
    snapshot_sha256: await sha256(wrongPlanJson) }, baseline), false);
  const laterFollowup = { ...followup, id: "followup-2", revision: 2, measurement: "5" };
  assert.equal(await closedPeriodIntegrity(event, baseline), true, "una revisión posterior no cambia el corte anterior");
  const laterJson = canonicalJson({ quarterKey: "2027-Q1", planningBaselineId: baseline.id,
    planningBaselineVersion: baseline.version, planningBaselineSha256: baseline.snapshot_sha256,
    followups: [laterFollowup] });
  const later = { ...event, id: "close-3", revision: 3, snapshot_json: laterJson,
    snapshot_sha256: await sha256(laterJson), source_followups_json: '["followup-2"]' };
  assert.equal(await closedPeriodIntegrity(later, baseline), true);
  assert.notEqual(later.snapshot_sha256, event.snapshot_sha256);
});

test("la línea base exige la puerta final y la participación ligadas a las versiones exactas", async () => {
  const rows = planningRows();
  rows.members = [0, 1, 2].map((n) => ({ id: `leader-${n}`, auth_user_id: `user-${n}`,
    role: "leader", status: "active", is_leader: 1, is_director: n === 0 ? 1 : 0 }));
  rows.strategic_objectives = [{ id: "objective", version: 1, status: "approved" }];
  rows.strategic_initiatives = [{ id: "initiative", version: 1, status: "approved",
    objective_id: "objective", objective_version: 1 }];
  rows.execution_plans = [{ id: "plan", version: 1, status: "approved", initiative_id: "initiative",
    initiative_version: 1, objective_id: "objective", objective_version: 1,
    responsible_member_id: "leader-0", start_date: "2027-01-01", end_date: "2027-12-31",
    milestones_json: JSON.stringify([{ date: "2027-06-30", name: "[SIMULADO PARA PRUEBA] Hito" }]),
    resources: "[SIMULADO PARA PRUEBA] Equipo", risks: "[SIMULADO PARA PRUEBA] Riesgo" }];
  rows.kpi_specs = [{ id: "kpi", version: 1, status: "approved", objective_id: "objective",
    objective_version: 1, formula: "A / B", denominator: "B", requires_denominator: 1,
    source: "[SIMULADO PARA PRUEBA] Fuente", baseline: "2", target: "6", frequency: "trimestral",
    responsible_member_id: "leader-0", direction: "higher", tolerance: "4",
    tolerance_rationale: "[SIMULADO PARA PRUEBA] Umbral" }];
  rows.budget_entries = BUDGET_PERIODS.map((period_key, n) => ({ id: `budget-${n}`, version: 1,
    status: "approved", plan_id: "plan", period_key, amount: "0", currency: "USD",
    source_note: "[SIMULADO PARA PRUEBA] Previsión" }));
  rows.area_scorecards = [0, 1, 2].map((n) => ({ id: `area-${n}`, version: 1,
    status: "approved", name: `[SIMULADO PARA PRUEBA] Área ${n}`,
    objective_ids_json: '["objective"]' }));
  const packet = { cycle, objectives: rows.strategic_objectives, initiatives: rows.strategic_initiatives,
    plans: rows.execution_plans, kpis: rows.kpi_specs, budgets: rows.budget_entries,
    areas: rows.area_scorecards, members: rows.members };
  const tokens = sprint7ReviewTokens(packet), subject_id = await sprint7ReviewSubject(cycle.id, tokens);
  const votes = rows.members.map((member, n) => ({ id: `vote-${n}`, gate_key: "sprint7.demo.vote",
    subject_id, status: "validated", reviewer_user_id: member.auth_user_id }));
  const review = { id: "review", gate_key: "sprint7.demo.review", subject_id, status: "approved",
    source_ids_json: JSON.stringify(reviewSourceIds(tokens, votes.map((vote) => vote.id))) };
  const final = { id: "final", gate_key: "sprint7.demo.final", subject_id, status: "approved",
    methodology_version: cycle.methodology_version,
    source_ids_json: JSON.stringify(reviewSourceIds(tokens, [review.id])) };
  rows.approvals = [...votes, review, final];
  assert.deepEqual(await planningApprovalIssues(organization, cycle, rows), []);
  rows.budget_entries[0].version = 2;
  assert.match((await planningApprovalIssues(organization, cycle, rows)).join(" "), /versiones exactas/);
});

test("el corte requiere una revisión vigente por plan, medición, regla congelada y evidencia", () => {
  const rows = { execution_plans: [{ id: "plan", cycle_id: "cycle", objective_id: "objective", version: 2, status: "approved",
      start_date: "2027-01-01", end_date: "2027-12-31", milestones_json: "[]" }],
    kpi_specs: [{ id: "kpi", objective_id: "objective", version: 3, status: "approved" }], quarterly_followups: [] };
  assert.match(quarterIssues("2027-Q1", cycle, rows).join(" "), /Seguimiento/);
  rows.quarterly_followups = [{ id: "follow", cycle_id: "cycle", plan_id: "plan", quarter_key: "2027-Q1",
    revision: 1, plan_version: 2, kpi_id: "kpi", kpi_version: 3,
    kpi_rule_json: JSON.stringify({ formula: "Ventas / visitas", target: "10", requires_denominator: 1 }),
    measurement: "8", measured_denominator: "", progress_note: "[SIMULADO PARA PRUEBA] avance",
    evidence_json: '[{"type":"note","note":"[SIMULADO PARA PRUEBA]"}]', milestone_checks_json: "[]",
    provenance: "simulated" }];
  assert.match(quarterIssues("2027-Q1", cycle, rows).join(" "), /denominador/);
  rows.quarterly_followups[0].measured_denominator = "100";
  assert.deepEqual(quarterIssues("2027-Q1", cycle, rows), []);
  rows.quarterly_followups.push({ ...rows.quarterly_followups[0], id: "new", revision: 2,
    measurement: "", measured_denominator: "" });
  assert.match(quarterIssues("2027-Q1", cycle, rows).join(" "), /Medición/);
  assert.deepEqual(quarterIssues("2028-Q1", cycle, rows), ["[FALTA] Trimestre válido dentro del ciclo."]);
});

test("el corte bloquea medición no numérica, denominador cero y evidencia sintética sin marca", () => {
  const rows = { execution_plans: [{ id: "plan", cycle_id: "cycle", objective_id: "objective", version: 1,
    status: "approved", start_date: "2027-01-01", end_date: "2027-12-31", milestones_json: "[]" }],
    strategic_initiatives: [{ id: "initiative", statement: "[SIMULADO PARA PRUEBA] iniciativa" }],
    kpi_specs: [{ id: "kpi", objective_id: "objective", version: 1, status: "approved" }],
    quarterly_followups: [{ id: "follow", cycle_id: "cycle", plan_id: "plan", quarter_key: "2027-Q1",
      revision: 1, plan_version: 1, kpi_id: "kpi", kpi_version: 1,
      kpi_rule_json: JSON.stringify({ formula: "A / B", target: "10", requires_denominator: 1 }),
      measurement: "ocho", measured_denominator: "0", progress_note: "[SIMULADO PARA PRUEBA] avance",
      evidence_json: '[{"type":"note","note":"sin marca"}]', milestone_checks_json: "[]",
      provenance: "simulated" }] };
  const problems = quarterIssues("2027-Q1", cycle, rows).join(" ");
  assert.match(problems, /Medición numérica válida/);
  assert.match(problems, /denominador/);
  assert.match(problems, /Evidencia/);
  rows.quarterly_followups[0].measurement = "8";
  rows.quarterly_followups[0].measured_denominator = "100";
  rows.quarterly_followups[0].evidence_json = '[{"type":"note","note":"[SIMULADO PARA PRUEBA] observación"}]';
  assert.deepEqual(quarterIssues("2027-Q1", cycle, rows), []);
  rows.quarterly_followups[0].provenance = "real";
  assert.match(quarterIssues("2027-Q1", cycle, rows).join(" "), /Evidencia/);
});

test("el cierre exige una comprobación válida por cada hito exigible", () => {
  const milestones = [
    { date: "2027-01-31", name: "[SIMULADO PARA PRUEBA] Hito A" },
    { date: "2027-02-28", name: "[SIMULADO PARA PRUEBA] Hito B" },
  ];
  const rows = {
    execution_plans: [{ id: "plan", cycle_id: "cycle", objective_id: "objective", version: 1,
      status: "approved", start_date: "2027-01-01", end_date: "2027-12-31",
      milestones_json: JSON.stringify(milestones) }],
    kpi_specs: [{ id: "kpi", objective_id: "objective", version: 1, status: "approved" }],
    quarterly_followups: [{ id: "follow", cycle_id: "cycle", plan_id: "plan", quarter_key: "2027-Q1",
      revision: 1, plan_version: 1, kpi_id: "kpi", kpi_version: 1,
      kpi_rule_json: JSON.stringify({ formula: "Total", target: "10", requires_denominator: 0 }),
      measurement: "8", progress_note: "[SIMULADO PARA PRUEBA] avance",
      evidence_json: '[{"type":"note","note":"[SIMULADO PARA PRUEBA] observación"}]',
      milestone_checks_json: JSON.stringify(milestones.map((item) => ({ ...item, result: "pending", evidence: "" }))),
      provenance: "simulated" }],
  };
  assert.deepEqual(quarterIssues("2027-Q1", cycle, rows), []);
  const followup = rows.quarterly_followups[0];
  followup.milestone_checks_json = JSON.stringify([milestones[0], milestones[0]].map((item) =>
    ({ ...item, result: "pending", evidence: "" })));
  assert.match(quarterIssues("2027-Q1", cycle, rows).join(" "), /Estado o evidencia de hitos/);
  followup.milestone_checks_json = JSON.stringify(milestones.map((item) =>
    ({ ...item, result: "desconocido", evidence: "" })));
  assert.match(quarterIssues("2027-Q1", cycle, rows).join(" "), /Estado o evidencia de hitos/);
  followup.milestone_checks_json = JSON.stringify(milestones.map((item) =>
    ({ ...item, result: "completed", evidence: "" })));
  assert.match(quarterIssues("2027-Q1", cycle, rows).join(" "), /Estado o evidencia de hitos/);
});

test("el corte no arrastra planes fuera del período ni evidencias de otro ciclo", () => {
  const rows = { execution_plans: [{ id: "future", status: "approved", start_date: "2027-07-01",
    end_date: "2027-12-31" }], quarterly_followups: [] };
  assert.match(quarterIssues("2027-Q1", cycle, rows).join(" "), /Planes aprobados/);
  assert.doesNotMatch(quarterIssues("2027-Q1", cycle, rows).join(" "), /Seguimiento de plan sin iniciativa identificable/);
});

test("el problema de seguimiento identifica la iniciativa sin exponer su UUID", () => {
  const rows = { execution_plans: [{ id: "425e4108-f465-4bcf-bb7b-59edf92b80db", initiative_id: "i",
    status: "approved", start_date: "2027-01-01", end_date: "2027-12-31" }],
  strategic_initiatives: [{ id: "i", statement: "[SIMULADO PARA PRUEBA] abrir canal de servicio" }],
  quarterly_followups: [] };
  const message = quarterIssues("2027-Q1", cycle, rows).join(" ");
  assert.match(message, /abrir canal de servicio/);
  assert.doesNotMatch(message, /425e4108/);
});
