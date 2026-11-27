import test from "node:test";
import assert from "node:assert/strict";
import { PLANNING_MODULES, REQUIRED_PLANNING_SOURCES, planningIssues, planningManifest,
  quarterIssues } from "../lib/sprint10-policy.mts";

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
