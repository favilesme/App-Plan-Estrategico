import test from "node:test";
import assert from "node:assert/strict";
import { buildExecutiveReport, canViewExecutiveReport } from "../lib/sprint9-policy.mts";

const organization = { id: "org-qa", name: "[SIMULADO PARA PRUEBA] Empresa", sector: "salud", updated_at: "2026-11-16" };
const cycle = { id: "cycle-qa", organization_id: "org-qa", name: "[SIMULADO PARA PRUEBA] Ciclo",
  start_date: "2027-01-01", end_date: "2029-12-31", methodology_version: "1.1", version: 1 };
const section = (report, id) => report.sections.find((item) => item.id === id).lines;

test("solo dirección activa y consultor activo ven el informe", () => {
  assert.equal(canViewExecutiveReport("owner", true, false), true);
  assert.equal(canViewExecutiveReport("leader", true, true), true);
  assert.equal(canViewExecutiveReport("consultant", true, false), true);
  assert.equal(canViewExecutiveReport("consultant", false, false), false);
  assert.equal(canViewExecutiveReport("leader", true, false), false);
  assert.equal(canViewExecutiveReport("observer", true, false), false);
});

test("sin registros de seguimiento no inventa una medición", () => {
  const report = buildExecutiveReport(organization, cycle, { kpi_specs: [{ id: "k1", status: "approved", target: "10", version: 1 }] });
  assert.ok(section(report, "ejecucion").some((item) => item.value === "[FALTA]"));
  assert.ok(section(report, "operacion").some((item) => item.label.startsWith("KPI") && item.rule.includes("no medición")));
});

test("KPI vigente cambia y el seguimiento conserva la regla de su revisión", () => {
  const oldKpi = { id: "k1", status: "approved", version: 1, target: "10", formula: "pedidos", baseline: "0", direction: "higher", tolerance: "8" };
  const plan = { id: "p1", status: "approved", version: 1, milestones_json: "[]" };
  const followup = { id: "f1", plan_id: "p1", quarter_key: "2027-Q1", revision: 1, kpi_id: "k1", kpi_version: 1,
    kpi_rule_json: JSON.stringify(oldKpi), plan_snapshot_json: JSON.stringify(plan), measurement: "9",
    measured_denominator: "", milestone_checks_json: "[]", blockers: "", provenance: "simulated" };
  const before = buildExecutiveReport(organization, cycle, { kpi_specs: [oldKpi], quarterly_followups: [followup] });
  const after = buildExecutiveReport(organization, cycle, { kpi_specs: [{ ...oldKpi, version: 2, target: "12" }], quarterly_followups: [followup] });
  assert.match(section(before, "operacion").find((item) => item.label.startsWith("KPI")).value, /meta 10/);
  assert.match(section(after, "operacion").find((item) => item.label.startsWith("KPI")).value, /meta 12/);
  assert.ok(section(after, "ejecucion").some((item) => item.label === "Cambio de regla KPI" && item.value.includes("v1") && item.value.includes("v2")));
  assert.match(JSON.parse(JSON.stringify(before)).sections.find((item) => item.id === "operacion").lines.find((item) => item.label.startsWith("KPI")).value, /meta 10/);
});

test("revisión anual reabierta muestra borrador vigente y aprobación anterior", () => {
  const annual_reviews = [
    { id: "r1", period_start: "2027-01-01", revision: 1, status: "approved", summary: "[SIMULADO PARA PRUEBA] Aprobación", measures: "Paso A", provenance: "simulated" },
    { id: "r2", period_start: "2027-01-01", revision: 2, status: "draft", summary: "[SIMULADO PARA PRUEBA] Reapertura", measures: "Paso B", provenance: "simulated" },
  ];
  const item = section(buildExecutiveReport(organization, cycle, { annual_reviews }), "ejecucion").find((entry) => entry.label.startsWith("Revisión anual"));
  assert.match(item.value, /draft v2/);
  assert.ok(item.sources.some((source) => source.id === "r1" && source.status === "approved"));
});

test("FODA exige cruces completos antes de publicar prioridad", () => {
  const factor = (id, axis, evidenceId) => ({ id, code: id, axis, sequence: 1, status: "approved",
    description: `[SIMULADO PARA PRUEBA] ${id}`, evidence: [{ id: evidenceId }] });
  const frozen = { setId: "set", version: 1, revision: 0,
    factors: [factor("F1", "F", "e1"), factor("O1", "O", "e2"), factor("D1", "D", "e3"), factor("A1", "A", "e4")] };
  const shared = { foda_matrix_versions: [{ id: "matrix", set_id: "set", set_version: 1, matrix_version: 1,
    source_snapshot_id: "snap", status: "approved" }],
  foda_set_snapshots: [{ id: "snap", set_id: "set", version: 1, snapshot_json: JSON.stringify(frozen) }] };
  const cross = (id, quadrant, internal, external, evidenceId, score) => ({ id, matrix_id: "matrix", quadrant,
    internal_factor_id: internal, external_factor_id: external, final_score: score,
    final_rationale: "[SIMULADO PARA PRUEBA] fundamento", final_evidence_ids_json: JSON.stringify([evidenceId]), version: 1 });
  const scores = [cross("fo", "FO", "F1", "O1", "e1", 9), cross("da", "DA", "D1", "A1", "e3", 3)];
  const complete = section(buildExecutiveReport(organization, cycle, { ...shared, foda_cross_scores: scores }), "foda");
  assert.ok(complete.some((item) => item.label.includes("F1 · P1") && item.value.includes("9.00")));
  const incomplete = section(buildExecutiveReport(organization, cycle, { ...shared, foda_cross_scores: scores.slice(1) }), "foda");
  assert.ok(incomplete.some((item) => item.label === "FO: cruces completos" && item.value === "[FALTA]"));
  assert.equal(incomplete.some((item) => item.label.includes("F1 · P1")), false);
});

test("cambio de elección humana actualiza la vista y no altera el corte anterior", () => {
  const assessment = { id: "mdep-1", action_set_id: "set-1", status: "approved", revision: 1,
    choice_direction: "enfoque", choice_rationale: "[SIMULADO PARA PRUEBA] decisión de dirección" };
  const data = { strategic_action_sets: [{ id: "set-1", status: "approved", revision: 1 }], mdep_assessments: [assessment] };
  const before = buildExecutiveReport(organization, cycle, data);
  const after = buildExecutiveReport(organization, cycle, { ...data, mdep_assessments: [{ ...assessment, revision: 2,
    choice_direction: "diferenciacion", choice_rationale: "[SIMULADO PARA PRUEBA] nueva decisión" }] });
  const choice = (report) => section(report, "mdep").find((item) => item.label === "Elección de dirección");
  assert.match(choice(before).value, /enfoque/);
  assert.match(choice(after).value, /diferenciacion/);
  assert.match(JSON.parse(JSON.stringify(before)).sections.find((item) => item.id === "mdep").lines.find((item) => item.label === "Elección de dirección").value, /enfoque/);
});

test("advierte vínculos de versiones y atribuye observaciones sin aprobarlas", () => {
  const objective = { id: "o1", version: 2, status: "approved", statement: "Objetivo vigente" };
  const initiative = { id: "i1", objective_id: "o1", objective_version: 1, version: 1, status: "approved" };
  const followup = { id: "f1", plan_id: "p1", quarter_key: "2027-Q1", revision: 2 };
  const review = { id: "r1", period_start: "2027-01-01", revision: 2, status: "draft",
    source_followups_json: '["f1"]', proposed_decision: "Propuesta en revisión", provenance: "simulated" };
  const report = buildExecutiveReport(organization, cycle, {
    strategic_objectives: [objective], strategic_initiatives: [initiative],
    execution_plans: [{ id: "p1", initiative_id: "i1", initiative_version: 1, objective_id: "o1", objective_version: 1, version: 1 }],
    kpi_specs: [{ id: "k1", objective_id: "o1", objective_version: 1, version: 1 }],
    quarterly_followups: [followup], annual_reviews: [review],
    annual_review_observations: [{ id: "a1", review_id: "r1", observation: "[SIMULADO PARA PRUEBA] Observación", actor_user_id: "u1" }],
  });
  assert.ok(section(report, "operacion").some((item) => item.label === "Vínculo del KPI k1" && item.value.includes("vigente v2")));
  assert.ok(section(report, "operacion").some((item) => item.label === "Vínculos del plan p1" && item.value.includes("vigente v2")));
  assert.ok(section(report, "operacion").some((item) => item.label === "Vínculo de iniciativa · i1"));
  assert.ok(section(report, "ejecucion").some((item) => item.label.startsWith("Fuentes de revisión anual") && item.sources.some((source) => source.id === "f1" && source.version === "2")));
  assert.ok(section(report, "ejecucion").some((item) => item.label.startsWith("Observación a revisión") && item.sources.some((source) => source.status === "aporte sin aprobación")));
});
