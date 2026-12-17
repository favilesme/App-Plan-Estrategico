import Link from "next/link";
import { redirect } from "next/navigation";
import { saveQuarterlyFollowup, saveAnnualReview, approveAnnualReview, reopenAnnualReview,
  addAnnualObservation } from "@/app/sprint8-actions";
import { chatGPTSignInPath } from "@/app/chatgpt-auth";
import { AccessNotice } from "@/components/access-notice";
import { AppShell } from "@/components/app-shell";
import { getD1 } from "@/db";
import { canRead, getActor } from "@/lib/authz";
import { getCurrentCycle, getMembers } from "@/lib/workspace";
import { getExecutionPlans, getKpiSpecs, type ExecutionPlan, type KpiSpec } from "@/lib/sprint7";
import { getInitiatives } from "@/lib/sprint6";
import { getAnnualReviews, getAnnualObservations, getQuarterlyFollowups,
  type QuarterlyFollowup } from "@/lib/sprint8";
import { canDecideAnnual, canObserveAnnual, canWriteSprint8, classifyKpi, defaultQuarter, executionState, quarterBounds,
  type MilestoneCheck } from "@/lib/sprint8-policy.mts";

const card = "rounded-2xl border border-[#E6DFD6] bg-white p-5";
const input = "mt-1 w-full rounded-lg border border-[#C9C5BF] bg-white px-3 py-2 text-sm text-[#192538]";
const button = "rounded-lg bg-[#192538] px-4 py-2 text-sm font-semibold text-white hover:bg-[#344052]";
type Query = Promise<{ error?: string; saved?: string; quarter?: string; period?: string }>;
type EvidenceFile = { id: string; filename: string };

const kpiLabels: Record<string, string> = { pendiente: "Pendiente", no_calculable: "No calculable",
  en_objetivo: "En objetivo", atencion: "Atención", desviacion: "Desviación" };
const actionLabels: Record<string, string> = { pendiente: "Pendiente", en_plazo: "En plazo",
  atencion: "Atención", retrasada: "Retrasada" };
const errors: Record<string, string> = {
  permission: "No tienes permiso para registrar o decidir en esta etapa.", source: "Se requieren plan y KPI aprobados del Sprint 7.",
  stale: "Otra persona guardó una revisión. Recarga, compara ambos aportes y registra la conciliación explícitamente.",
  observations_changed: "Se registró una observación nueva. Recarga y léela antes de tomar la decisión de dirección.",
  period: "El período debe pertenecer al ciclo y la revisión anual debe cubrir doce meses exactos.",
  reason: "Una corrección o reapertura necesita un motivo concreto.", evidence: "Vincula evidencia del mismo ciclo; los ejemplos deben llevar [SIMULADO PARA PRUEBA].",
  review: "Antes de guardar, revisa todos los campos conservados de la versión anterior y confirma que avance, KPI, hitos, desviaciones, bloqueos y evidencia concuerdan.",
  invalid: "Revisa el contenido, las mediciones, la decisión y los límites de los campos.",
  locked: "Esta versión está cerrada. Solo el director puede abrir otra revisión.",
};

async function pageData(slug: "seguimiento" | "revision") {
  const actor = await getActor();
  if (!actor) redirect(chatGPTSignInPath(`/modulos/${slug}`));
  if (!canRead(actor.role) || !actor.organizationId) return { actor, denied: true as const };
  const cycle = await getCurrentCycle(actor.organizationId);
  const [members, plans, kpis, followups, reviews, observations, initiatives, evidence, progress] = await Promise.all([
    getMembers(actor.organizationId),
    cycle ? getExecutionPlans(cycle.id) : Promise.resolve([]),
    cycle ? getKpiSpecs(cycle.id) : Promise.resolve([]),
    cycle ? getQuarterlyFollowups(cycle.id) : Promise.resolve([]),
    cycle ? getAnnualReviews(cycle.id) : Promise.resolve([]),
    cycle ? getAnnualObservations(cycle.id) : Promise.resolve([]),
    cycle ? getInitiatives(cycle.id) : Promise.resolve([]),
    cycle ? import("@/db").then(({ getD1 }) => getD1().prepare("SELECT id, filename FROM evidence_files WHERE cycle_id = ? ORDER BY created_at DESC LIMIT 100")
      .bind(cycle.id).all<EvidenceFile>()).then((r) => r.results ?? []) : Promise.resolve([]),
    cycle ? import("@/db").then(({ getD1 }) => getD1().prepare("SELECT module_slug, status FROM module_progress WHERE cycle_id = ? AND module_slug IN ('ejecucion', 'kpis')")
      .bind(cycle.id).all<{ module_slug: string; status: string }>()).then((r) => r.results ?? []) : Promise.resolve([]),
  ]);
  const member = members.find((m) => m.id === actor.memberId && m.status === "active");
  const approved = ["ejecucion", "kpis"].every((key) => progress.some((p) => p.module_slug === key && p.status === "approved"));
  const canEdit = Boolean(approved && member && canWriteSprint8(member));
  return { actor, denied: false as const, cycle, members, plans, kpis, followups, reviews, observations,
    initiatives, evidence, approved, canEdit,
    canObserve: Boolean(approved && member && canObserveAnnual(member)),
    isDirector: Boolean(approved && member && canDecideAnnual(member)) };
}

function quarters(start: string, end: string): string[] {
  const items: string[] = [];
  for (let year = Number(start.slice(0, 4)); year <= Number(end.slice(0, 4)); year++) {
    for (let q = 1; q <= 4; q++) {
      const key = `${year}-Q${q}`, bounds = quarterBounds(key);
      if (bounds && bounds.end >= start && bounds.start <= end) items.push(key);
    }
  }
  return items;
}

function annualPeriods(start: string, end: string): { start: string; end: string }[] {
  const items: { start: string; end: string }[] = [];
  let cursor = new Date(`${start}T00:00:00Z`);
  while (items.length < 20) {
    const next = new Date(cursor); next.setUTCFullYear(next.getUTCFullYear() + 1);
    const last = new Date(next.getTime() - 86400000).toISOString().slice(0, 10);
    if (last > end) break;
    items.push({ start: cursor.toISOString().slice(0, 10), end: last });
    cursor = next;
  }
  return items;
}

function jsonArray<T>(value: string): T[] {
  try { const parsed: unknown = JSON.parse(value); return Array.isArray(parsed) ? parsed as T[] : []; }
  catch { return []; }
}

function evidenceFields(files: EvidenceFile[], current?: string, provenance = "simulated") {
  const entries = jsonArray<{ type: string; id?: string; note?: string }>(current ?? "[]");
  return <>
    <label className="block text-sm">Procedencia<select name="provenance" defaultValue={provenance} className={input}>
      <option value="simulated">[SIMULADO PARA PRUEBA]</option><option value="real">Dato real con archivo del ciclo</option></select></label>
    <label className="block text-sm">Archivo de evidencia del ciclo<select name="evidence_id" defaultValue={entries.find((e) => e.type === "file")?.id ?? ""} className={input}>
      <option value="">Sin archivo</option>{files.map((f) => <option key={f.id} value={f.id}>{f.filename}</option>)}</select></label>
    <label className="block text-sm sm:col-span-2">Fuente o descripción de evidencia
      <textarea name="evidence_note" defaultValue={entries.find((e) => e.type === "note")?.note ?? (provenance === "simulated" ? "[SIMULADO PARA PRUEBA] Escenario de ensayo; sin medición de cliente." : "")}
        maxLength={1500} rows={2} className={input}/></label>
    <p className="text-xs text-[#5A626F] sm:col-span-2">Un dato real requiere un archivo ya incorporado al ciclo. Una nota simulada no acredita un resultado empresarial.</p>
  </>;
}

function followupState(item: QuarterlyFollowup) {
  const spec = JSON.parse(item.kpi_rule_json) as KpiSpec;
  const plan = JSON.parse(item.plan_snapshot_json) as Pick<ExecutionPlan, "end_date" | "milestones_json">;
  const checks = jsonArray<MilestoneCheck>(item.milestone_checks_json);
  const asOf = quarterBounds(item.quarter_key)?.end ?? "";
  return { kpi: item.kpi_id ? classifyKpi(spec, item.measurement, item.measured_denominator) : "pendiente",
    action: executionState(plan, asOf, checks, Boolean(item.blockers.trim())) };
}

export async function FollowupPage({ searchParams }: { searchParams: Query }) {
  const query = await searchParams, data = await pageData("seguimiento");
  if (data.denied) return <AccessNotice configured={data.actor.role !== "unconfigured"}/>;
  const { cycle, plans, kpis, followups, initiatives, members, evidence, approved, canEdit } = data;
  const available = cycle ? quarters(cycle.start_date, cycle.end_date) : [];
  const selected = available.includes(query.quarter ?? "") ? query.quarter! :
    defaultQuarter(available, new Date().toISOString().slice(0, 10));
  const periodEvent = cycle && selected ? await getD1().prepare("SELECT revision, status, created_at FROM followup_period_events WHERE cycle_id = ? AND quarter_key = ? ORDER BY revision DESC LIMIT 1")
    .bind(cycle.id, selected).first<{ revision: number; status: string; created_at: string }>() : null;
  const periodClosed = periodEvent?.status === "closed";
  return <AppShell active="seguimiento"><div className="mx-auto max-w-6xl space-y-5 px-5 py-8 lg:px-9">
    <Link href="/modulos/kpis" className="text-sm font-semibold underline">← KPI aprobados</Link>
    <header><p className="text-xs font-semibold uppercase tracking-widest text-[#5A626F]">Sprint 8 · Ensayo</p>
      <h1 className="mt-2 font-serif text-3xl text-[#192538]">Seguimiento trimestral</h1>
      <p className="mt-2 text-sm text-[#5A626F]">Registra observaciones, mediciones y correcciones por acción. Cada guardado crea una revisión nueva. Los KPI se clasifican por sus reglas aprobadas; la ejecución se evalúa por hitos y evidencia.</p></header>
    {query.error && <p role="alert" className="rounded-lg bg-[#FBF0EA] p-3 text-sm text-[#7E3527]">{errors[query.error] ?? errors.invalid}</p>}
    {query.saved && <p role="status" className="rounded-lg bg-[#EAF3EC] p-3 text-sm">Revisión guardada con autor y versión.</p>}
    {!approved && <section className={card}>[FALTA] Cierre aprobado de planes y KPI para este ciclo.</section>}
    {cycle && <form method="get" className={card}><label className="text-sm font-semibold">Trimestre<select name="quarter" defaultValue={selected} className={input}>
      {available.map((key) => <option key={key} value={key}>{key}</option>)}</select></label><button className={`${button} mt-3`}>Ver período</button></form>}
    {periodEvent && <p role="status" className="rounded-lg bg-[#FAF8F4] p-3 text-sm">Período {periodClosed ? "cerrado por dirección" : "reabierto para corrección"} · evento v{periodEvent.revision} · {periodEvent.created_at} UTC. {periodClosed ? "El histórico se conserva y no se admiten nuevas revisiones hasta la reapertura." : "El líder puede preparar la corrección."} {(data.actor.role === "owner" || data.actor.role === "consultant" || data.isDirector) && <Link href={`/modulos/exportaciones?quarter=${encodeURIComponent(selected)}`} className="font-semibold underline">Ver decisión</Link>}</p>}
    {approved && plans.filter((p) => p.status === "approved").map((plan) => {
      const history = followups.filter((f) => f.plan_id === plan.id && f.quarter_key === selected);
      const current = history[0], spec = kpis.find((k) => k.objective_id === plan.objective_id && k.status === "approved");
      const initiative = initiatives.find((i) => i.id === plan.initiative_id);
      const due = jsonArray<{ date: string; name: string }>(plan.milestones_json).filter((m) => m.date <= (quarterBounds(selected)?.end ?? ""));
      const state = current && followupState(current);
      return <section key={plan.id} id={`followup-${plan.id}`} className={card}>
        <h2 className="text-lg font-semibold">{initiative?.statement ?? `Acción ${plan.id}`}</h2>
        <p className="mt-1 text-xs text-[#5A626F]">Plan aprobado v{plan.version} · KPI {spec ? `v${spec.version}` : "[FALTA]"} · Responsable: {members.find((m) => m.id === plan.responsible_member_id)?.display_name ?? "[FALTA]"}</p>
        <p className="mt-3 text-sm"><strong>KPI:</strong> {state ? kpiLabels[state.kpi] : "Pendiente"} <span className="mx-2">·</span>
          <strong>Ejecución:</strong> {state ? actionLabels[state.action] : "Pendiente"}</p>
        {spec && <p className="mt-1 text-xs text-[#5A626F]">Meta: {spec.target} · Sentido: {spec.direction} · Límite de atención: {spec.tolerance}. La frecuencia {spec.frequency} no prorratea la meta.</p>}
        {current && <p className="mt-2 text-sm">Último registro v{current.revision} · {current.provenance === "simulated" ? "[SIMULADO PARA PRUEBA]" : "Dato real con archivo"} · {current.created_at}</p>}
        {canEdit && !periodClosed && <details className="mt-4 border-t border-[#E6DFD6] pt-4"><summary className="cursor-pointer font-semibold underline">{current ? "Corregir con nueva revisión" : "Registrar seguimiento"}</summary>
          <form action={saveQuarterlyFollowup} className="mt-4 grid gap-3 sm:grid-cols-2">
            <p className="rounded-lg bg-[#E9F4EC] p-3 text-sm font-semibold sm:col-span-2">Trimestre que vas a guardar: {selected}. Confirma este período antes de enviar.</p>
            {current && <p className="rounded-lg border border-[#D6A871] bg-[#FFF8EC] p-3 text-sm sm:col-span-2">La revisión v{current.revision} se cargó en <strong>todos</strong> los campos. Cambiar el motivo o la medición no actualiza el avance, los hitos, las desviaciones, los bloqueos ni la evidencia. Revisa cada uno antes de guardar: la nueva versión conservará cualquier texto que no edites.</p>}
            <input type="hidden" name="plan_id" value={plan.id}/><input type="hidden" name="quarter_key" value={selected}/>
            <input type="hidden" name="expected_revision" value={current?.revision ?? 0}/>
            <label className="text-sm sm:col-span-2">Avance observado<textarea name="progress_note" defaultValue={current?.progress_note ?? ""} minLength={10} maxLength={2000} rows={2} required className={input}/></label>
            <label className="text-sm">Valor final medido del KPI (resultado calculado si aplica fórmula)<input name="measurement" inputMode="decimal" defaultValue={current?.measurement ?? ""} className={input}/></label>
            <label className="text-sm">Denominador medido, si aplica<input name="measured_denominator" inputMode="decimal" defaultValue={current?.measured_denominator ?? ""} className={input}/></label>
            {spec && (spec.requires_denominator || /[/÷]/.test(spec.formula)) && <p className="text-xs text-[#5A626F] sm:col-span-2">Regla aprobada: {spec.formula}. Calcula el resultado final antes de ingresarlo; registra numerador, denominador y procedimiento en el avance o la evidencia. Esta pantalla no calcula la fórmula automáticamente.</p>}
            {due.map((m, index) => { const prior = jsonArray<MilestoneCheck>(current?.milestone_checks_json ?? "[]").find((c) => c.date === m.date && c.name === m.name);
              return <div key={`${m.date}:${m.name}`} className="rounded-lg bg-[#FAF8F4] p-3 sm:col-span-2"><p className="text-sm font-semibold">Hito {m.date}: {m.name}</p>
                <label className="text-sm">Resultado<select name={`milestone_result_${index}`} defaultValue={prior?.result ?? "pending"} className={input}>
                  <option value="pending">Pendiente</option><option value="completed">Cumplido con evidencia</option></select></label>
                <label className="text-sm">Evidencia del hito<input name={`milestone_evidence_${index}`} defaultValue={prior?.evidence ?? ""} maxLength={1000} className={input}/></label></div>; })}
            {([["deviations", "Desviaciones"], ["blockers", "Bloqueos"], ["external_changes", "Cambios externos"],
              ["proposed_decision", "Decisión propuesta (no aprobada)"], ["corrective_action", "Medida correctiva propuesta"],
              ["corrective_objective", "Objetivo de la corrección"]] as const).map(([key, label]) =>
              <label key={key} className="text-sm">{label}<textarea name={key} defaultValue={current?.[key] ?? ""} maxLength={2000} rows={2} className={input}/></label>)}
            {evidenceFields(evidence, current?.evidence_json, current?.provenance)}
            {current && <label className="text-sm sm:col-span-2">Motivo y conciliación de esta corrección<textarea name="correction_reason" minLength={10} maxLength={1000} required rows={2} className={input}/></label>}
            {current && <label className="flex items-start gap-2 rounded-lg border border-[#D6A871] p-3 text-sm sm:col-span-2"><input type="checkbox" name="reviewed_all_fields" value="yes" required className="mt-1"/><span>Comparé avance, valor KPI, denominador, resultado y evidencia de cada hito, desviaciones, bloqueos y fuente de evidencia. La revisión completa concuerda con el motivo de corrección.</span></label>}
            <button className={`${button} w-fit sm:col-span-2`}>Guardar seguimiento de {selected}</button>
          </form></details>}
        {history.length > 0 && <details className="mt-4"><summary className="cursor-pointer text-sm font-semibold underline">Historial · {history.length} revisión(es)</summary>
          <ol className="mt-2 space-y-2">{history.map((row) => { const s = followupState(row);
            return <li key={row.id} className="rounded-lg bg-[#FAF8F4] p-3 text-xs">v{row.revision} · {row.created_at} · {members.find((m) => m.auth_user_id === row.actor_user_id)?.display_name ?? "Autor identificado en auditoría"} · KPI {kpiLabels[s.kpi]} · acción {actionLabels[s.action]} · {row.provenance === "simulated" ? "[SIMULADO PARA PRUEBA]" : "real"}<br/>
              {row.progress_note}{row.correction_reason && <span className="block">Corrección: {row.correction_reason}</span>}</li>; })}</ol></details>}
      </section>;
    })}
    <Link href="/modulos/revision" className="inline-block text-sm font-semibold underline">Revisión estratégica integral →</Link>
  </div></AppShell>;
}

export async function AnnualReviewPage({ searchParams }: { searchParams: Query }) {
  const query = await searchParams, data = await pageData("revision");
  if (data.denied) return <AccessNotice configured={data.actor.role !== "unconfigured"}/>;
  const { cycle, reviews, observations, followups, members, evidence, approved, canEdit, canObserve, isDirector } = data;
  const periods = cycle ? annualPeriods(cycle.start_date, cycle.end_date) : [];
  const selected = periods.find((p) => p.start === query.period) ?? periods[0];
  const history = reviews.filter((r) => r.period_start === selected?.start), current = history[0];
  const currentObservations = observations.filter((o) => o.review_id === current?.id);
  const linked = jsonArray<string>(current?.source_followups_json ?? "[]");
  return <AppShell active="revision"><div className="mx-auto max-w-5xl space-y-5 px-5 py-8 lg:px-9">
    <Link href="/modulos/seguimiento" className="text-sm font-semibold underline">← Seguimiento trimestral</Link>
    <header><p className="text-xs font-semibold uppercase tracking-widest text-[#5A626F]">Sprint 8 · Ensayo</p>
      <h1 className="mt-2 font-serif text-3xl text-[#192538]">Revisión estratégica integral</h1>
      <p className="mt-2 text-sm text-[#5A626F]">Una revisión por cada ventana de doce meses. Las fuentes trimestrales se fijan por identificador y revisión. La decisión final requiere al director; una reapertura conserva la versión aprobada.</p></header>
    {query.error && <p role="alert" className="rounded-lg bg-[#FBF0EA] p-3 text-sm text-[#7E3527]">{errors[query.error] ?? errors.invalid}</p>}
    {query.saved && <p role="status" className="rounded-lg bg-[#EAF3EC] p-3 text-sm">Nueva revisión registrada.</p>}
    {!approved && <section className={card}>[FALTA] Plan y KPI aprobados para este ciclo.</section>}
    {cycle && periods.length === 0 && <section className={card}>[FALTA] El ciclo no contiene todavía una ventana anual completa.</section>}
    {selected && <form method="get" className={card}><label className="text-sm font-semibold">Ventana anual<select name="period" defaultValue={selected.start} className={input}>
      {periods.map((p) => <option key={p.start} value={p.start}>{p.start} → {p.end}</option>)}</select></label><button className={`${button} mt-3`}>Ver período</button></form>}
    {selected && approved && <section id="annual-review" className={card}>
      <h2 className="text-lg font-semibold">{selected.start} → {selected.end}</h2>
      <p className="mt-2 text-sm">Estado: <strong>{current?.status === "approved" ? "Aprobada por dirección" : current ? "Borrador" : "Pendiente"}</strong> · versión {current?.revision ?? 0} · fuentes trimestrales vinculadas: {linked.length}</p>
      <p className="mt-1 text-xs text-[#5A626F]">Existen {followups.filter((f) => { const q = quarterBounds(f.quarter_key); return q && q.end >= selected.start && q.end <= selected.end; }).length} registros trimestrales históricos en esta ventana. Un borrador nuevo captura las últimas revisiones disponibles.</p>
      {current && <div className="mt-4 space-y-2 rounded-lg bg-[#FAF8F4] p-3 text-sm"><p><strong>Resumen:</strong> {current.summary}</p><p><strong>Contexto:</strong> {current.context_changes || "[FALTA]"}</p>
        <p><strong>Decisión propuesta:</strong> {current.proposed_decision || "[FALTA]"}</p><p><strong>Medidas:</strong> {current.measures || "[FALTA]"}</p>
        <p className="text-xs">{current.provenance === "simulated" ? "[SIMULADO PARA PRUEBA]" : "Dato real con archivo"} · {current.created_at}</p></div>}
      {current && <section id="annual-observations" className="mt-4 rounded-lg border border-[#E6DFD6] p-4">
        <h3 className="font-semibold">Observaciones del equipo y consultor · {currentObservations.length}</h3>
        <p className="mt-1 text-xs text-[#5A626F]">Son aportes al borrador v{current.revision}; no equivalen a aprobación. Una observación nueva invalida un formulario de decisión abierto antes de recibirla.</p>
        {currentObservations.length === 0 && <p className="mt-2 text-sm">Aún no hay observaciones en esta versión. La decisión corresponde al director.</p>}
        <ol className="mt-2 space-y-2">{currentObservations.map((o) => <li key={o.id} className="rounded-lg bg-[#FAF8F4] p-3 text-sm">
          <strong>{o.actor_role === "consultant" ? "Consultor" : "Equipo"}</strong> · {members.find((m) => m.auth_user_id === o.actor_user_id)?.display_name ?? "Autor identificado en auditoría"} · {o.created_at}
          <p className="mt-1 whitespace-pre-wrap">{o.observation}</p><p className="mt-1 text-xs">{o.provenance === "simulated" ? "[SIMULADO PARA PRUEBA]" : "Dato real con archivo"}</p></li>)}</ol>
        {canObserve && current.status === "draft" && <form action={addAnnualObservation} className="mt-4 grid gap-3 sm:grid-cols-2">
          <input type="hidden" name="review_id" value={current.id}/><input type="hidden" name="expected_revision" value={current.revision}/>
          <label className="text-sm sm:col-span-2">Nueva observación<textarea name="observation" minLength={20} maxLength={2000} required rows={3} className={input}/></label>
          {evidenceFields(evidence, undefined, current.provenance)}
          <button className={`${button} w-fit sm:col-span-2`}>Registrar observación</button></form>}
      </section>}
      {canEdit && current?.status !== "approved" && <details className="mt-4"><summary className="cursor-pointer font-semibold underline">{current ? "Guardar nueva versión de borrador" : "Crear borrador anual"}</summary>
        <form action={saveAnnualReview} className="mt-4 grid gap-3 sm:grid-cols-2"><input type="hidden" name="period_start" value={selected.start}/><input type="hidden" name="period_end" value={selected.end}/>
          <input type="hidden" name="expected_revision" value={current?.revision ?? 0}/>
          {([["summary", "Balance de resultados"], ["context_changes", "Cambios del entorno"], ["proposed_decision", "Decisión estratégica propuesta"], ["measures", "Medidas y responsables propuestos"]] as const).map(([key, label]) =>
            <label key={key} className="text-sm sm:col-span-2">{label}<textarea name={key} defaultValue={current?.[key] ?? ""} maxLength={3000} minLength={key === "summary" ? 20 : undefined} rows={3} className={input}/></label>)}
          {evidenceFields(evidence, current?.evidence_json, current?.provenance)}
          {current && <label className="text-sm sm:col-span-2">Motivo de la nueva versión<textarea name="correction_reason" minLength={10} maxLength={1000} required className={input}/></label>}
          <button className={`${button} w-fit sm:col-span-2`}>Guardar borrador</button></form></details>}
      {isDirector && current?.status === "draft" && <form action={approveAnnualReview} className="mt-4 rounded-lg border border-[#D6A871] p-4">
        <input type="hidden" name="period_start" value={selected.start}/><input type="hidden" name="period_end" value={selected.end}/><input type="hidden" name="expected_revision" value={current.revision}/>
        <input type="hidden" name="expected_observation_count" value={currentObservations.length}/>
        <label className="text-sm font-semibold">Fundamento de decisión de dirección<textarea name="decision_rationale" minLength={20} maxLength={2000} required rows={2} className={input}/></label>
        <p className="mt-2 text-xs">Esta acción registra una decisión humana. Requiere una propuesta y al menos un seguimiento trimestral vinculado.</p>
        <button className={`${button} mt-3`}>Aprobar esta versión</button></form>}
      {isDirector && current?.status === "approved" && <form action={reopenAnnualReview} className="mt-4 rounded-lg border border-[#D6A871] p-4">
        <input type="hidden" name="period_start" value={selected.start}/><input type="hidden" name="period_end" value={selected.end}/><input type="hidden" name="expected_revision" value={current.revision}/>
        <label className="text-sm font-semibold">Motivo de reapertura<textarea name="reopen_reason" minLength={20} maxLength={2000} required rows={2} className={input}/></label>
        <button className={`${button} mt-3`}>Abrir nueva versión en borrador</button></form>}
      {history.length > 0 && <details className="mt-5"><summary className="cursor-pointer text-sm font-semibold underline">Historial inmutable · {history.length} versión(es)</summary>
        <ol className="mt-2 space-y-2">{history.map((row) => <li key={row.id} className="rounded-lg bg-[#FAF8F4] p-3 text-xs">v{row.revision} · {row.status} · {row.created_at} · {members.find((m) => m.auth_user_id === row.actor_user_id)?.display_name ?? "Autor identificado en auditoría"} · {row.provenance === "simulated" ? "[SIMULADO PARA PRUEBA]" : "real"} · {observations.filter((o) => o.review_id === row.id).length} observación(es)<br/>
          {row.summary}{row.correction_reason && <span className="block">Fundamento / reapertura: {row.correction_reason}</span>}</li>)}</ol></details>}
    </section>}
    <p className="text-xs text-[#5A626F]">Gobierno de este ensayo: el director decide y reabre; equipo y consultor pueden registrar observaciones sin voto ni quórum. La reapertura de registros de otros sprints conserva su regla propia. Este ensayo no altera aprobaciones del Sprint 7.</p>
  </div></AppShell>;
}
