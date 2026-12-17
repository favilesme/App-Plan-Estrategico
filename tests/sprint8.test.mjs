import test from "node:test";
import assert from "node:assert/strict";
import { canDecideAnnual, canObserveAnnual, canWriteSprint8, classifyKpi, defaultQuarter, executionState, quarterBounds,
  validAnnualPeriod } from "../lib/sprint8-policy.mts";

const base = { status: "approved", formula: "Pedidos atendidos", denominator: "", requires_denominator: 0,
  source: "Registro validado", baseline: "10", target: "80", frequency: "trimestral",
  responsible_member_id: "member-1", direction: "higher", tolerance: "65", tolerance_rationale: "Criterio aprobado" };

test("el KPI usa meta y tolerancia propia en las tres direcciones", () => {
  assert.deepEqual([80, 70, 64].map((v) => classifyKpi(base, String(v), "")),
    ["en_objetivo", "atencion", "desviacion"]);
  const lower = { ...base, direction: "lower", target: "10", tolerance: "15" };
  assert.deepEqual([9, 13, 16].map((v) => classifyKpi(lower, String(v), "")),
    ["en_objetivo", "atencion", "desviacion"]);
  const ranged = { ...base, direction: "range", target: "40..60", tolerance: "30..70" };
  assert.deepEqual([50, 35, 75].map((v) => classifyKpi(ranged, String(v), "")),
    ["en_objetivo", "atencion", "desviacion"]);
});

test("sin medición, aprobación, criterio o denominador no inventa estado", () => {
  assert.equal(classifyKpi(base, "", ""), "pendiente");
  assert.equal(classifyKpi({ ...base, status: "draft" }, "80", ""), "pendiente");
  assert.equal(classifyKpi({ ...base, tolerance: "" }, "80", ""), "pendiente");
  const ratio = { ...base, formula: "Ventas / visitas", denominator: "visitas", requires_denominator: 1 };
  assert.equal(classifyKpi(ratio, "80", ""), "no_calculable");
  assert.equal(classifyKpi(ratio, "80", "0"), "no_calculable");
  assert.equal(classifyKpi(ratio, "80", "100"), "en_objetivo");
});

test("la clasificación usa el resultado final de una fórmula, no el numerador", () => {
  const ratio = { ...base, formula: "A / B * 100", denominator: "actividades previstas",
    requires_denominator: 1, target: "80", tolerance: "60" };
  assert.equal(classifyKpi(ratio, "80", "5"), "en_objetivo");
  assert.equal(classifyKpi(ratio, "60", "5"), "atencion");
  assert.equal(classifyKpi(ratio, "4", "5"), "desviacion");
});

test("la ejecución se evalúa por hitos, fecha y evidencia, independiente del KPI", () => {
  const plan = { end_date: "2027-12-31", milestones_json: JSON.stringify([{ date: "2027-03-31", name: "Piloto" }]) };
  assert.equal(executionState(plan, "2027-03-31", [], false), "pendiente");
  assert.equal(executionState(plan, "2027-03-31", [{ date: "2027-03-31", name: "Piloto", result: "completed", evidence: "" }], false), "pendiente");
  assert.equal(executionState(plan, "2027-03-31", [{ date: "2027-03-31", name: "Piloto", result: "completed", evidence: "Acta" }], false), "en_plazo");
  assert.equal(executionState(plan, "2027-03-31", [{ date: "2027-03-31", name: "Piloto", result: "pending", evidence: "" }], true), "atencion");
  assert.equal(executionState(plan, "2027-06-30", [{ date: "2027-03-31", name: "Piloto", result: "pending", evidence: "" }], false), "retrasada");
});

test("trimestres y ventana anual exactos", () => {
  assert.deepEqual(quarterBounds("2027-Q1"), { start: "2027-01-01", end: "2027-03-31" });
  assert.equal(quarterBounds("2027-Q5"), null);
  assert.equal(defaultQuarter(["2025-Q1", "2025-Q2", "2025-Q3", "2025-Q4"], "2026-12-17"), "2025-Q4");
  assert.equal(defaultQuarter(["2026-Q3", "2026-Q4", "2027-Q1"], "2026-12-17"), "2026-Q4");
  assert.equal(defaultQuarter(["2027-Q1", "2027-Q2"], "2026-12-17"), "2027-Q1");
  assert.equal(validAnnualPeriod("2027-01-01", "2027-12-31"), true);
  assert.equal(validAnnualPeriod("2027-01-01", "2027-09-30"), false);
});

test("solo líderes activos escriben; la decisión anual requiere director", () => {
  const leader = { role: "leader", status: "active", is_leader: 1, is_director: 0 };
  assert.equal(canWriteSprint8(leader), true);
  assert.equal(canDecideAnnual(leader), false);
  assert.equal(canDecideAnnual({ ...leader, is_director: 1 }), true);
  assert.equal(canWriteSprint8({ ...leader, role: "consultant" }), false);
  assert.equal(canObserveAnnual({ ...leader, role: "consultant" }), true);
  assert.equal(canObserveAnnual({ ...leader, role: "consultant", status: "inactive" }), false);
  assert.equal(canObserveAnnual({ ...leader, role: "observer" }), false);
  assert.equal(canWriteSprint8({ ...leader, role: "observer" }), false);
  assert.equal(canWriteSprint8({ ...leader, status: "inactive" }), false);
});
