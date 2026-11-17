import { quadrantResults, vulnerabilityResult, type CrossScore, type FrozenFoda, type Vulnerability } from "./foda-matrix.ts";
import { DIRECTIONS, directionResult, mdepRecommendation, type Direction } from "./mdep.ts";
import { classifyKpi, executionState, quarterBounds, type MilestoneCheck } from "./sprint8-policy.mts";

export type Row = Record<string, unknown>;
export type SourceRef = { table: string; id: string; version: string; status: string; author: string; date: string };
export type ReportLine = { label: string; value: string; kind: "dato" | "cálculo" | "interpretación" | "decisión humana" | "pendiente"; rule: string; sources: SourceRef[] };
export type ReportSection = { id: string; title: string; lines: ReportLine[] };
export type ExecutiveReport = { cycleId: string; organizationId: string; organizationName: string; cycleName: string; methodologyVersion: string; sections: ReportSection[] };

export type ReportRows = Record<string, Row[]>;
const str = (row: Row | undefined, key: string) => String(row?.[key] ?? "").trim();
const num = (row: Row | undefined, key: string) => Number(row?.[key] ?? 0);
const missing = (value: string) => value || "[FALTA]";
const list = <T,>(value: unknown): T[] => { try { const parsed: unknown = JSON.parse(String(value ?? "[]")); return Array.isArray(parsed) ? parsed as T[] : []; } catch { return []; } };
const object = <T,>(value: unknown): T | null => { try { const parsed: unknown = JSON.parse(String(value ?? "")); return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed as T : null; } catch { return null; } };
const latest = (rows: Row[], version = "version") => [...rows].sort((a, b) => num(b, version) - num(a, version))[0];
const source = (table: string, row: Row | undefined, version = "version", status?: string): SourceRef => ({
  table, id: str(row, "id") || "[FALTA]", version: row && row[version] != null ? String(row[version]) : "[FALTA]",
  status: status ?? (str(row, "status") || "sin estado formal"), author: str(row, "updated_by_user_id") || str(row, "actor_user_id") || str(row, "approved_by_user_id") || str(row, "created_by_user_id") || str(row, "frozen_by_user_id") || str(row, "reviewer_user_id") || "[FALTA]",
  date: str(row, "updated_at") || str(row, "created_at") || str(row, "approved_at") || str(row, "frozen_at") || "[FALTA]",
});
const line = (label: string, value: string, kind: ReportLine["kind"], rule: string, sources: SourceRef[]): ReportLine => ({ label, value: missing(value), kind: value ? kind : "pendiente", rule, sources });
const refs = (table: string, rows: Row[], version = "version") => rows.map((row) => source(table, row, version));

export function canViewExecutiveReport(role: string, active: boolean, isDirector: boolean): boolean {
  return active && (role === "consultant" || role === "owner" || isDirector && ["admin", "leader"].includes(role));
}

export function buildExecutiveReport(organization: Row, cycle: Row, rows: ReportRows): ExecutiveReport {
  const get = (table: string) => rows[table] ?? [];
  const sections: ReportSection[] = [];
  const add = (id: string, title: string, lines: ReportLine[]) => sections.push({ id, title, lines });
  const orgRef = source("organizations", organization, "version", "dato del ciclo");
  const cycleRef = source("strategy_cycles", cycle, "version");
  const profile = latest(get("project_profiles"));
  const context = [
    line("Organización", str(organization, "name"), "dato", "Nombre registrado; no acredita identidad de cliente real.", [orgRef]),
    line("Sector", str(organization, "sector"), "dato", "Sector registrado.", [orgRef]),
    line("Ciclo y período", `${missing(str(cycle, "name"))} · ${missing(str(cycle, "start_date"))} a ${missing(str(cycle, "end_date"))}`, "dato", "Fechas del ciclo; versión metodológica indicada al pie.", [cycleRef]),
    line("Alcance", str(profile, "scope"), "dato", "Perfil de proyecto vigente; sin aprobación implícita.", [source("project_profiles", profile)]),
    line("Fuentes declaradas", [str(profile, "primary_sources"), str(profile, "secondary_sources")].filter(Boolean).join(" · "), "dato", "Fuentes declaradas, no verificadas por el informe.", [source("project_profiles", profile)]),
  ];
  for (const statement of get("philosophy_statements")) context.push(line(`Filosofía: ${str(statement, "kind")}`, str(statement, "statement"), "dato", "Texto guardado; consultar aprobación específica en el módulo de origen.", [source("philosophy_statements", statement)]));
  add("contexto", "Contexto y filosofía", context);

  const diagnostic = get("diagnostic_inputs");
  add("diagnostico", "Diagnóstico", diagnostic.length ? diagnostic.map((item) => line(`${str(item, "area")} · ${str(item, "classification")}`,
    `${missing(str(item, "statement"))} · Fuente: ${missing(str(item, "source_type"))} / ${missing(str(item, "source_detail"))} · Período: ${missing(str(item, "period"))}`,
    "dato", "Aporte narrativo; no existe puntuación diagnóstica global.", [source("diagnostic_inputs", item)])) :
    [line("Evidencia diagnóstica", "", "pendiente", "Se requiere al menos un aporte con fuente y período.", [cycleRef])]);

  const matrix = [...get("foda_matrix_versions")].sort((a, b) => num(b, "set_version") - num(a, "set_version") || num(b, "matrix_version") - num(a, "matrix_version"))[0];
  const snapshotRow = get("foda_set_snapshots").find((item) => str(item, "id") === str(matrix, "source_snapshot_id"));
  const snapshot = object<FrozenFoda>(snapshotRow?.snapshot_json);
  const matrixScores = get("foda_cross_scores").filter((item) => str(item, "matrix_id") === str(matrix, "id")) as CrossScore[];
  const foda: ReportLine[] = [line("Matriz vigente", matrix ? `Lista v${str(matrix, "set_version")} · matriz v${str(matrix, "matrix_version")} · ${str(matrix, "status")}` : "", "dato", "Solo una matriz aprobada y completa permite prioridad final.", [source("foda_matrix_versions", matrix, "matrix_version"), source("foda_set_snapshots", snapshotRow)])];
  const priorMatrix = get("foda_matrix_versions").filter((item) => item.status === "approved" && item.id !== matrix?.id)
    .sort((a, b) => num(b, "set_version") - num(a, "set_version") || num(b, "matrix_version") - num(a, "matrix_version"))[0];
  if (priorMatrix) foda.push(line("Matriz aprobada anterior", `Lista v${str(priorMatrix, "set_version")} · matriz v${str(priorMatrix, "matrix_version")}`, "dato", "Antecedente aprobado; no sustituye la matriz vigente en elaboración.", [source("foda_matrix_versions", priorMatrix, "matrix_version")]));
  if (matrix?.status === "approved" && snapshot && snapshot.setId === str(matrix, "set_id") && snapshot.version === num(matrix, "set_version")) {
    for (const quadrant of ["FO", "DA"] as const) {
      const result = quadrantResults(snapshot, quadrant, matrixScores);
      foda.push(line(`${quadrant}: cruces completos`, result.complete ? `${result.completed}/${result.expected}; total ${result.total}` : "", "cálculo", "Escala 0, 1, 3, 9; solo cruces finales con fundamento y evidencia. Matriz incompleta no da prioridad.", [source("foda_matrix_versions", matrix, "matrix_version"), source("foda_set_snapshots", snapshotRow), ...refs("foda_cross_scores", matrixScores.filter((s) => s.quadrant === quadrant))]));
      if (result.complete) for (const item of [...result.internal, ...result.external]) foda.push(line(`${quadrant} · ${item.factor.code} · ${item.priority}`,
        `${item.factor.description} · promedio ${item.average?.toFixed(2)} (${item.total}/${item.denominator})`, "cálculo",
        "Promedio de cruces del factor; prioridad 1 desde 4,5.", [source("foda_set_snapshots", snapshotRow), source("foda_matrix_versions", matrix, "matrix_version"), ...refs("foda_cross_scores", matrixScores.filter((s) => s.quadrant === quadrant && (s.internal_factor_id === item.factor.id || s.external_factor_id === item.factor.id)))]));
    }
    for (const note of get("foda_qualitative_notes").filter((x) => str(x, "matrix_id") === str(matrix, "id"))) foda.push(line(`${str(note, "quadrant")} cualitativo`, str(note, "narrative"), "interpretación", "FA y DO son cualitativos; no se les atribuye puntaje.", [source("foda_qualitative_notes", note)]));
    for (const item of get("foda_vulnerabilities").filter((x) => str(x, "matrix_id") === str(matrix, "id"))) {
      const result = vulnerabilityResult(item as Vulnerability);
      foda.push(line(`Vulnerabilidad ${str(item, "weakness_factor_id")}`, result ? `${result.zone} · grado ${result.degree.toFixed(2)} · capacidad ${result.actionCapacity}` : "", "cálculo", "Impacto × probabilidad / 100; zona según capacidad de acción. Orden: Muy críticas, Críticas, Alerta, Preparado.", [source("foda_vulnerabilities", item), source("foda_matrix_versions", matrix, "matrix_version")]));
    }
  } else foda.push(line("Resultados FODA", "", "pendiente", "[FALTA] Matriz aprobada y snapshot congelado compatible.", [source("foda_matrix_versions", matrix, "matrix_version"), source("foda_set_snapshots", snapshotRow)]));
  add("foda", "FODA, cálculos y factores prioritarios", foda);

  const assessment = latest(get("mdep_assessments"), "revision");
  const actionSet = get("strategic_action_sets").find((x) => str(x, "id") === str(assessment, "action_set_id"));
  const actions = get("strategic_actions").filter((x) => str(x, "action_set_id") === str(actionSet, "id"));
  const affinities = get("mdep_affinities").filter((x) => str(x, "assessment_id") === str(assessment, "id"));
  const criteria = get("mdep_criteria").filter((x) => str(x, "assessment_id") === str(assessment, "id"));
  const conditions = get("mdep_conditions").filter((x) => str(x, "assessment_id") === str(assessment, "id"));
  const directionBriefs = get("mdep_direction_briefs").filter((x) => str(x, "assessment_id") === str(assessment, "id"));
  const mdep: ReportLine[] = actions.map((item) => line(`Acción ${str(item, "quadrant")} · Pᵢ ${missing(str(item, "priority"))}`, str(item, "statement"), "dato", "Prioridad humana 1–5; fuente de afinidad, no nota FODA.", [source("strategic_actions", item), source("strategic_action_sets", actionSet, "revision")]));
  if (assessment) {
    const results = DIRECTIONS.map((direction) => directionResult(actions.map((x) => ({ id: str(x, "id"), priority: x.priority == null ? null : num(x, "priority") })),
      affinities.map((x) => ({ action_id: str(x, "action_id"), direction: str(x, "direction") as Direction, score: num(x, "score") })),
      criteria.map((x) => ({ direction: str(x, "direction") as Direction, criterion_key: str(x, "criterion_key"), score: num(x, "score") })),
      conditions.map((x) => ({ direction: str(x, "direction") as Direction, status: str(x, "status") as "met" | "pending" | "unmet" })), direction));
    for (const result of results) mdep.push(line(`MDEP · ${result.direction}`, result.score === null ? "" : `Afinidad ${result.affinity?.toFixed(1)} · viabilidad ${result.viability?.toFixed(1)} · 60/40 ${result.score.toFixed(1)} · ${result.status}`, "cálculo", "Afinidad ponderada por Pᵢ; viabilidad 4 criterios; 60 % / 40 %. Condición de bloqueo prevalece.", [source("mdep_assessments", assessment, "revision"), ...refs("strategic_actions", actions), ...refs("mdep_affinities", affinities.filter((x) => str(x, "direction") === result.direction)), ...refs("mdep_criteria", criteria.filter((x) => str(x, "direction") === result.direction)), ...refs("mdep_conditions", conditions.filter((x) => str(x, "direction") === result.direction))]));
    const recommendation = mdepRecommendation(results);
    mdep.push(line("Recomendación calculada", recommendation.label, "cálculo", "Umbrales 70/60 y diferencia 10; no toma decisión por dirección.", [source("mdep_assessments", assessment, "revision"), ...refs("strategic_actions", actions), ...refs("mdep_affinities", affinities), ...refs("mdep_criteria", criteria), ...refs("mdep_conditions", conditions)]));
    if (assessment.status === "approved" && results.some((result) => result.score === null)) mdep.push(line("Límite de verificación MDEP",
      "[FALTA] Valoraciones para reproducir la evaluación en esta instancia; la elección registrada no valida por sí sola el cálculo.", "pendiente",
      "No inferir afinidad o viabilidad de una decisión humana sin los insumos puntuados.", [source("mdep_assessments", assessment, "revision")]));
    mdep.push(line("Elección de dirección", assessment.status === "approved" && str(assessment, "choice_direction") && str(assessment, "choice_rationale") ? `${str(assessment, "choice_direction")} · ${str(assessment, "choice_rationale")}` : "", "decisión humana", "Solo la evaluación aprobada por dirección constituye elección; la recomendación calculada es distinta.", [source("mdep_assessments", assessment, "revision"), source("strategic_action_sets", actionSet, "revision"), source("foda_matrix_versions", get("foda_matrix_versions").find((x) => str(x, "id") === str(actionSet, "matrix_id")), "matrix_version")]));
    const chosenBrief = directionBriefs.find((x) => str(x, "direction") === str(assessment, "choice_direction"));
    if (chosenBrief) mdep.push(line("Riesgos de la dirección elegida", str(chosenBrief, "risks"), "interpretación",
      "Evaluación cualitativa registrada para la dirección; no acredita incidentes ocurridos.", [source("mdep_direction_briefs", chosenBrief), source("mdep_assessments", assessment, "revision")]));
  } else mdep.push(line("Evaluación MDEP", "", "pendiente", "[FALTA] Evaluación y decisión humana.", [cycleRef]));
  add("mdep", "Acciones, MDEP y elección humana", mdep);

  const objectives = get("strategic_objectives"), initiatives = get("strategic_initiatives");
  add("objetivos", "Objetivos e iniciativas", [
    ...(objectives.length ? objectives.map((item) => line(`${str(item, "perspective")} · objetivo v${str(item, "version")}`, `${missing(str(item, "statement"))} · Resultado deseado: ${missing(str(item, "desired_result"))}`, "dato", "Propuesta/objetivo con estado propio; no es resultado medido.", [source("strategic_objectives", item), source("mdep_assessments", assessment, "revision")])) : [line("Objetivos", "", "pendiente", "[FALTA] Objetivos estratégicos.", [cycleRef])]),
    ...(initiatives.length ? initiatives.map((item) => line(`Iniciativa · objetivo v${str(item, "objective_version")}`, `${missing(str(item, "statement"))} · Resultado esperado: ${missing(str(item, "expected_result"))}`, "dato", "Vínculo con objetivo y acción de origen; resultado esperado no implica ejecución.", [source("strategic_initiatives", item), source("strategic_objectives", objectives.find((x) => str(x, "id") === str(item, "objective_id"))), source("strategic_actions", actions.find((x) => str(x, "id") === str(item, "source_action_id")))])) : [line("Iniciativas", "", "pendiente", "[FALTA] Iniciativas vinculadas.", [cycleRef])]),
  ]);

  const objectiveVersionWarnings: ReportLine[] = [];
  for (const item of initiatives) {
    const objective = objectives.find((x) => str(x, "id") === str(item, "objective_id"));
    if (objective && num(item, "objective_version") !== num(objective, "version")) objectiveVersionWarnings.push(line(
      `Vínculo de iniciativa · ${str(item, "id")}`, `Objetivo citado v${str(item, "objective_version")}; objetivo vigente v${str(objective, "version")}`,
      "interpretación", "La iniciativa conserva la versión de objetivo usada al guardarse; requiere revisión humana si cambia la fuente.",
      [source("strategic_initiatives", item), source("strategic_objectives", objective)]));
  }

  const plans = get("execution_plans"), kpis = get("kpi_specs"), budgets = get("budget_entries"), followups = get("quarterly_followups");
  const operating: ReportLine[] = [];
  for (const plan of plans) {
    const initiative = initiatives.find((x) => str(x, "id") === str(plan, "initiative_id"));
    const objective = objectives.find((x) => str(x, "id") === str(plan, "objective_id"));
    operating.push(line(`Plan · ${str(initiative, "statement") || str(plan, "id")}`, `Estado ${str(plan, "status")} · ${missing(str(plan, "start_date"))} a ${missing(str(plan, "end_date"))} · Recursos: ${missing(str(plan, "resources"))}`, "dato", "Plan aprobado o borrador; fechas y recursos previstos no acreditan ejecución.", [source("execution_plans", plan), source("strategic_initiatives", initiative)]));
    operating.push(line(`Riesgos del plan ${str(plan, "id")}`, str(plan, "risks"), "dato", "Riesgo previsto; no se presenta como incidente ocurrido.", [source("execution_plans", plan)]));
    if (initiative && num(plan, "initiative_version") !== num(initiative, "version") || objective && num(plan, "objective_version") !== num(objective, "version")) operating.push(line(
      `Vínculos del plan ${str(plan, "id")}`, `Iniciativa citada v${missing(str(plan, "initiative_version"))} / vigente v${missing(str(initiative, "version"))}; objetivo citado v${missing(str(plan, "objective_version"))} / vigente v${missing(str(objective, "version"))}`,
      "interpretación", "La ficha del plan conserva versiones de origen; una divergencia requiere revisión antes de atribuir vigencia metodológica.",
      [source("execution_plans", plan), source("strategic_initiatives", initiative), source("strategic_objectives", objective)]));
  }
  if (!plans.length) operating.push(line("Plan de ejecución", "", "pendiente", "[FALTA] Planes vinculados.", [cycleRef]));
  for (const spec of kpis) {
    const objective = objectives.find((x) => str(x, "id") === str(spec, "objective_id"));
    operating.push(line(`KPI · ${str(objective, "kpi_name") || str(spec, "id")}`, `Definición ${str(spec, "status")} · fórmula ${missing(str(spec, "formula"))} · base ${missing(str(spec, "baseline"))} · meta ${missing(str(spec, "target"))} · sentido ${missing(str(spec, "direction"))} · tolerancia ${missing(str(spec, "tolerance"))}`, "dato", "Ficha KPI: regla y meta, no medición. Su aprobación no aprueba resultados.", [source("kpi_specs", spec), source("strategic_objectives", objective)]));
    if (objective && num(spec, "objective_version") !== num(objective, "version")) operating.push(line(
      `Vínculo del KPI ${str(spec, "id")}`, `Objetivo citado v${str(spec, "objective_version")}; objetivo vigente v${str(objective, "version")}`,
      "interpretación", "La ficha KPI conserva la versión de objetivo usada al guardarse; no se actualiza su aprobación de forma automática.",
      [source("kpi_specs", spec), source("strategic_objectives", objective)]));
  }
  operating.push(...objectiveVersionWarnings);
  if (!kpis.length) operating.push(line("KPI", "", "pendiente", "[FALTA] Fichas KPI.", [cycleRef]));
  const byCurrencyAndState = new Map<string, Row[]>();
  for (const item of budgets) { const key = `${str(item, "currency")}:${str(item, "status")}`; byCurrencyAndState.set(key, [...(byCurrencyAndState.get(key) ?? []), item]); }
  for (const [key, items] of byCurrencyAndState) {
    const [currency, status] = key.split(":");
    const cents = items.map((item) => { const amount = str(item, "amount"); return /^\d+(?:\.\d{1,2})?$/.test(amount) ? Math.round(Number(amount) * 100) : null; });
    operating.push(line(`Presupuesto previsto · ${currency || "[FALTA]"} · ${status || "[FALTA]"}`, cents.every((n) => n !== null) && currency ? `${(cents.reduce<number>((sum, n) => sum + (n ?? 0), 0) / 100).toFixed(2)} ${currency}` : "", "cálculo", "Suma de importes planificados del mismo estado y moneda; no representa gasto ejecutado.", refs("budget_entries", items)));
  }
  for (const scorecard of get("area_scorecards")) operating.push(line(`CMI de área · ${missing(str(scorecard, "name"))}`,
    `${str(scorecard, "status")} · objetivos: ${list<string>(scorecard.objective_ids_json).join(", ") || "[FALTA]"}`, "dato",
    "Selección de objetivos para seguimiento; no crea mediciones adicionales.", [source("area_scorecards", scorecard), ...refs("strategic_objectives", objectives.filter((item) => list<string>(scorecard.objective_ids_json).includes(str(item, "id"))))]));
  add("operacion", "Plan, KPI, presupuesto y riesgos", operating);

  const execution: ReportLine[] = [];
  const latestFollowups = new Map<string, Row>();
  for (const item of [...followups].sort((a, b) => num(b, "revision") - num(a, "revision"))) {
    const key = `${str(item, "plan_id")}:${str(item, "quarter_key")}`;
    if (!latestFollowups.has(key)) latestFollowups.set(key, item);
  }
  for (const item of latestFollowups.values()) {
    const savedSpec = object<Row>(item.kpi_rule_json), savedPlan = object<Row>(item.plan_snapshot_json);
    const currentSpec = kpis.find((x) => str(x, "id") === str(item, "kpi_id"));
    const state = savedSpec && savedPlan ? {
      kpi: classifyKpi({ status: str(savedSpec, "status"), formula: str(savedSpec, "formula"), denominator: str(savedSpec, "denominator"),
        requires_denominator: Number(savedSpec.requires_denominator) === 1, source: str(savedSpec, "source"),
        baseline: str(savedSpec, "baseline"), target: str(savedSpec, "target"), frequency: str(savedSpec, "frequency"),
        responsible_member_id: str(savedSpec, "responsible_member_id") || null, direction: str(savedSpec, "direction"),
        tolerance: str(savedSpec, "tolerance"), tolerance_rationale: str(savedSpec, "tolerance_rationale") },
      str(item, "measurement"), str(item, "measured_denominator")),
      action: executionState({ end_date: str(savedPlan, "end_date") || null, milestones_json: str(savedPlan, "milestones_json") || "[]" },
        quarterBounds(str(item, "quarter_key"))?.end ?? "", list<MilestoneCheck>(item.milestone_checks_json).filter((check) =>
          check && typeof check.date === "string" && typeof check.name === "string" &&
          (check.result === "completed" || check.result === "pending") && typeof check.evidence === "string"), Boolean(str(item, "blockers"))),
    } : null;
    execution.push(line(`Seguimiento ${str(item, "quarter_key")} · plan ${str(item, "plan_id")}`, state ? `KPI ${state.kpi} · ejecución ${state.action} · medición ${missing(str(item, "measurement"))} · ${str(item, "provenance") === "simulated" ? "[SIMULADO PARA PRUEBA]" : "procedencia declarada: " + missing(str(item, "provenance"))}` : "", "cálculo", "Clasificación con regla KPI y plan congelados en esta revisión; medición declarada no equivale a validación real.", [source("quarterly_followups", item, "revision", "registro"), source("kpi_specs", currentSpec)]));
    execution.push(line(`Observaciones y medida propuesta · ${str(item, "quarter_key")}`, `Avance: ${missing(str(item, "progress_note"))} · desviaciones: ${missing(str(item, "deviations"))} · bloqueos: ${missing(str(item, "blockers"))} · cambio externo: ${missing(str(item, "external_changes"))} · decisión propuesta: ${missing(str(item, "proposed_decision"))} · corrección propuesta: ${missing(str(item, "corrective_action"))} · objetivo: ${missing(str(item, "corrective_objective"))}`,
      "dato", "Observaciones y propuestas del registro trimestral; no son una decisión anual aprobada.", [source("quarterly_followups", item, "revision", "registro")]));
    if (currentSpec && num(currentSpec, "version") !== num(item, "kpi_version")) execution.push(line("Cambio de regla KPI", `Seguimiento usa v${str(item, "kpi_version")}; ficha vigente v${str(currentSpec, "version")}`, "interpretación", "La revisión histórica conserva la regla usada; la vista vigente identifica divergencia.", [source("quarterly_followups", item, "revision"), source("kpi_specs", currentSpec)]));
  }
  if (!followups.length) execution.push(line("Mediciones y avance", "", "pendiente", "[FALTA] Seguimiento trimestral; no inferir desempeño desde metas KPI.", [cycleRef]));
  const reviews = get("annual_reviews");
  const byPeriod = new Map<string, Row[]>();
  for (const item of reviews) { const key = str(item, "period_start"); byPeriod.set(key, [...(byPeriod.get(key) ?? []), item]); }
  for (const [period, history] of byPeriod) {
    const current = latest(history, "revision");
    const priorApproved = history.filter((x) => x.status === "approved").sort((a, b) => num(b, "revision") - num(a, "revision"))[0];
    execution.push(line(`Revisión anual ${period}`, `${str(current, "status")} v${str(current, "revision")} · ${missing(str(current, "summary"))} · Próximas medidas: ${missing(str(current, "measures"))} · ${priorApproved && priorApproved.id !== current?.id ? `aprobación previa v${str(priorApproved, "revision")} conservada · ` : ""}${str(current, "provenance") === "simulated" ? "[SIMULADO PARA PRUEBA]" : "procedencia declarada: " + missing(str(current, "provenance"))}`, current?.status === "approved" ? "decisión humana" : "dato", "La revisión vigente puede ser borrador; aprobación previa se conserva por revisión.", [source("annual_reviews", current, "revision"), ...(priorApproved && priorApproved.id !== current?.id ? [source("annual_reviews", priorApproved, "revision")] : [])]));
    const linkedFollowups = list<string>(current?.source_followups_json).map((id) => followups.find((item) => str(item, "id") === id)).filter((item): item is Row => Boolean(item));
    execution.push(line(`Fuentes de revisión anual ${period}`, linkedFollowups.length ? `${linkedFollowups.length} seguimiento(s) fijados por ID y revisión` : "", "dato",
      "Solo los seguimientos citados por la revisión sustentan su balance; un vínculo ausente queda pendiente.", [source("annual_reviews", current, "revision"), ...refs("quarterly_followups", linkedFollowups, "revision")]));
    if (str(current, "context_changes")) execution.push(line(`Cambios del entorno anual ${period}`, str(current, "context_changes"), "dato",
      "Contexto declarado en la revisión; no equivale a medición ni aprobación de una nueva dirección.", [source("annual_reviews", current, "revision")]));
    execution.push(line(`Decisión anual ${period}`, str(current, "proposed_decision"), current?.status === "approved" ? "decisión humana" : "dato",
      current?.status === "approved" ? "Contenido de revisión aprobado por dirección." : "Propuesta en borrador; requiere decisión expresa de dirección.", [source("annual_reviews", current, "revision")]));
    for (const observation of get("annual_review_observations").filter((item) => str(item, "review_id") === str(current, "id"))) execution.push(line(
      `Observación a revisión ${period}`, str(observation, "observation"), "dato",
      "Aporte del equipo o consultor al borrador citado; no constituye voto ni aprobación.",
      [source("annual_review_observations", observation, "version", "aporte sin aprobación"), source("annual_reviews", current, "revision")]));
  }
  if (!reviews.length) execution.push(line("Revisión anual y medidas", "", "pendiente", "[FALTA] Revisión anual; la dirección debe decidir su uso.", [cycleRef]));
  add("ejecucion", "Ejecución, revisión y próximos pasos", execution);
  const approvalLines = get("approvals").map((item) => line(`Puerta ${str(item, "gate_key")} · ${str(item, "status")}`,
    `Asunto ${missing(str(item, "subject_id"))} · fundamento: ${missing(str(item, "rationale"))} · fuentes declaradas: ${missing(str(item, "source_ids_json"))}`,
    str(item, "status") === "approved" ? "decisión humana" : "dato", "Evento inmutable; su aprobación solo corresponde al asunto y las fuentes citadas, no a mediciones futuras.", [source("approvals", item)]));
  for (const progress of get("module_progress")) approvalLines.push(line(`Módulo ${str(progress, "module_slug")} · ${str(progress, "status")}`,
    str(progress, "summary"), "dato", "Estado de módulo; no sustituye la aprobación específica de un registro ni acredita resultados reales.", [source("module_progress", progress)]));
  add("gobierno", "Aprobaciones y estados del ciclo", approvalLines.length ? approvalLines : [line("Aprobaciones", "", "pendiente", "[FALTA] Eventos de aprobación del ciclo.", [cycleRef])]);
  return { cycleId: str(cycle, "id"), organizationId: str(organization, "id"), organizationName: str(organization, "name"), cycleName: str(cycle, "name"), methodologyVersion: str(cycle, "methodology_version"), sections };
}
