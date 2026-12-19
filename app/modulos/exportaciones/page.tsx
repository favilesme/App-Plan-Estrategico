import Link from "next/link";
import { redirect } from "next/navigation";
import { env } from "cloudflare:workers";
import { chatGPTSignInPath } from "@/app/chatgpt-auth";
import { approvePlanningBaseline, closeQuarter, reopenQuarter } from "@/app/sprint10-actions";
import { AccessNotice } from "@/components/access-notice";
import { AppShell } from "@/components/app-shell";
import { getD1 } from "@/db";
import { canDecideAnnual, quarterBounds } from "@/lib/sprint8-policy.mts";
import { loadAnnualCutInput } from "@/lib/sprint10-annual-data";
import { selectAnnualCutSources } from "@/lib/sprint10-annual-policy.mts";
import { REPORT_RENDER_VERSION } from "@/lib/sprint10-pdf.mts";
import { canUseQaPdf } from "@/lib/sprint10-report-access.mts";
import { executiveReportContext } from "@/lib/sprint9";
import { canonicalJson, planningApprovalIssues, planningBaselineApprovalRecorded, planningBaselineIntegrity, planningManifest,
  planningSnapshotRows, quarterIssues, sha256, type PlanningBaselineRecord } from "@/lib/sprint10-policy.mts";
import { loadSprint10Sources } from "@/lib/sprint10-sources";

export default async function ExportacionesPage({ searchParams }: {
  searchParams: Promise<{ quarter?: string; approved?: string; error?: string;
    period_closed?: string; period_reopened?: string; pdf_issued?: string;
    annual_year?: string; annual_issued?: string }>;
}) {
  const context = await executiveReportContext();
  if (!context.actor) redirect(chatGPTSignInPath("/modulos/exportaciones"));
  if (!context.allowed) return <AccessNotice configured={context.actor.role !== "unconfigured"} />;
  if (!context.cycle || !context.organization) return <AccessNotice configured />;
  const rows = await loadSprint10Sources(context.organization.id as string, context.cycle.id);
  const issues = await planningApprovalIssues(rows.organizations[0], rows.strategy_cycles[0], rows);
  const manifest = planningManifest(rows);
  const snapshotJson = canonicalJson(planningSnapshotRows(rows));
  const snapshotTooLarge = new TextEncoder().encode(snapshotJson).byteLength > 900_000;
  if (snapshotTooLarge) issues.push("[FALTA] La captura supera el tamaño admitido para una línea base inmutable.");
  const fingerprint = await sha256(snapshotJson);
  const baselines = (await getD1().prepare("SELECT id, version, snapshot_sha256, approved_by_user_id, created_at FROM planning_baselines WHERE cycle_id = ? AND organization_id = ? ORDER BY version DESC LIMIT 20")
    .bind(context.cycle.id, context.organization.id).all<{ id: string; version: number; snapshot_sha256: string;
      approved_by_user_id: string; created_at: string }>()).results ?? [];
  const latestBaseline = baselines[0] ? await getD1().prepare("SELECT id, organization_id, cycle_id, version, prior_id, approved_by_user_id, snapshot_json, snapshot_sha256, manifest_json FROM planning_baselines WHERE id = ? AND cycle_id = ? AND organization_id = ?")
    .bind(baselines[0].id, context.cycle.id, context.organization.id).first<PlanningBaselineRecord>() : null;
  const baselineIntegrity = latestBaseline ? await planningBaselineIntegrity(latestBaseline) : false;
  const baselineAudit = latestBaseline ? await getD1().prepare("SELECT organization_id, cycle_id, actor_user_id, event_type, subject_type, subject_id, payload_json FROM audit_events WHERE organization_id = ? AND cycle_id = ? AND event_type = 'sprint10.planning_baseline.approved' AND subject_id = ? ORDER BY created_at DESC LIMIT 1")
    .bind(context.organization.id, context.cycle.id, latestBaseline.id).first<Record<string, unknown>>() : null;
  const baselineNominalApproval = Boolean(latestBaseline && planningBaselineApprovalRecorded(latestBaseline, baselineAudit));
  if (baselines.length && !baselineIntegrity)
    issues.push("[FALTA] La línea base guardada no supera la verificación de snapshot, huella y manifiesto.");
  const currentBaseline = baselineIntegrity && baselines[0]?.snapshot_sha256 === fingerprint ? baselines[0] : null;
  const member = context.actor.memberId ? await getD1().prepare("SELECT role, status, is_leader, is_director FROM members WHERE id = ? AND organization_id = ?")
    .bind(context.actor.memberId, context.organization.id).first<{ role: string; status: string;
      is_leader: number; is_director: number }>() : null;
  const mayApprove = Boolean(member && canDecideAnnual(member));
  const params = await searchParams;
  const pdfQaEnabled = env.SPRINT10_PDF_QA_ENABLED === "1" && Boolean(member && canUseQaPdf(context.actor.role, member));
  const archived = pdfQaEnabled ? (await getD1().prepare(`SELECT id, report_type, source_id, source_version, render_version,
    pdf_sha256, byte_size, created_at FROM export_documents WHERE organization_id = ? AND cycle_id = ?
    ORDER BY created_at DESC LIMIT 25`).bind(context.organization.id, context.cycle.id)
    .all<{ id: string; report_type: string; source_id: string; source_version: number; render_version: string;
      pdf_sha256: string; byte_size: number; created_at: string }>()).results ?? [] : [];
  const issued = params.pdf_issued && archived.some((item) => item.id === params.pdf_issued);
  const annualYear = /^\d{4}$/.test(params.annual_year ?? "") ? params.annual_year! :
    String(context.cycle.start_date).slice(0, 4);
  const annualStart = `${annualYear}-01-01`, annualEnd = `${annualYear}-12-31`;
  const annualInput = pdfQaEnabled ? await loadAnnualCutInput(getD1(),
    String(context.organization.id), String(context.cycle.id), annualStart, annualEnd) : null;
  const annualCheck = annualInput ? await selectAnnualCutSources(annualInput) : null;
  // Server-rendered hint only; the POST route checks the clock again.
  // eslint-disable-next-line react-hooks/purity
  const annualFinished = Date.now() >= Date.parse(`${annualEnd}T00:00:00Z`) + 36 * 60 * 60 * 1000;
  const annualArchived = pdfQaEnabled ? (await getD1().prepare(`SELECT id, period_start, period_end,
    revision, render_version, source_sha256, pdf_sha256, byte_size, created_at FROM annual_cut_documents
    WHERE organization_id = ? AND cycle_id = ? ORDER BY created_at DESC LIMIT 25`)
    .bind(context.organization.id, context.cycle.id).all<{ id: string; period_start: string;
      period_end: string; revision: number; render_version: string; source_sha256: string; pdf_sha256: string;
      byte_size: number; created_at: string }>()).results ?? [] : [];
  const quarter = params.quarter?.trim() ?? "";
  const quarterProblems = quarter ? quarterIssues(quarter, rows.strategy_cycles[0], rows) : [];
  const periodEvents = quarter ? (await getD1().prepare("SELECT id, revision, status, planning_baseline_id, snapshot_sha256, rationale, decided_by_user_id, created_at FROM followup_period_events WHERE cycle_id = ? AND organization_id = ? AND quarter_key = ? ORDER BY revision DESC LIMIT 20")
    .bind(context.cycle.id, context.organization.id, quarter).all<{ id: string; revision: number;
      status: string; planning_baseline_id: string | null; snapshot_sha256: string; rationale: string;
      decided_by_user_id: string; created_at: string }>()).results ?? [] : [];
  const currentPeriod = periodEvents[0];
  const synthetic = String(context.organization.name).includes("[SIMULADO PARA PRUEBA]");
  const bounds = quarterBounds(quarter);
  // Server-rendered hint only; the close action checks the clock again.
  // eslint-disable-next-line react-hooks/purity
  const periodFinished = Boolean(bounds && Date.now() >= Date.parse(`${bounds.end}T00:00:00Z`) + 36 * 60 * 60 * 1000);
  const sourceCounts = Object.entries(rows).filter(([key]) => key !== "quarterly_followups")
    .map(([table, items]) => ({ table, count: items.length }));
  const periodError = Boolean(params.error && params.quarter);
  const errors: Record<string, string> = {
    permission: "Tu cuenta no tiene facultad de dirección activa para esta decisión.",
    incomplete: "Hay datos indispensables pendientes o las fuentes cambiaron. Revisa las condiciones.",
    stale: "Las fuentes o la versión cambiaron. Recarga y revisa antes de decidir.",
    too_large: "La captura supera el tamaño admitido; requiere otro mecanismo de archivo antes de aprobar.",
    period_too_large: "El corte supera el tamaño admitido; requiere otro mecanismo de archivo antes de cerrar.",
    reason: "Explica el fundamento en al menos 20 caracteres; en el piloto añade [SIMULADO PARA PRUEBA] y una explicación concreta.",
    source: "No se encontró el ciclo vigente autorizado.",
    baseline: "El trimestre requiere una línea base aprobada que coincida con la planificación vigente.",
    integrity: "La línea base guardada no supera la verificación de integridad; no puede usarse para un corte.",
    period: "El trimestre debe pertenecer al ciclo vigente.",
    period_open: "El último día del trimestre aún no ha transcurrido por completo.",
    locked: "El trimestre ya está cerrado. Dirección debe reabrirlo con un motivo antes de registrar correcciones.",
    review: "Antes de cerrar, compara el avance, el valor KPI, los hitos, las desviaciones, los bloqueos y la evidencia de cada plan. La cobertura automática no comprueba contradicciones de texto.",
  };
  const errorText = params.error ? errors[params.error] ?? "No se pudo registrar la decisión. Revisa la vista vigente." : "";
  return <AppShell active="informe"><div className="mx-auto max-w-5xl space-y-6 px-5 py-8 lg:px-9 lg:py-10">
    <Link href="/modulos/informe" className="text-sm font-semibold underline">← Volver al informe ejecutivo</Link>
    <header className="rounded-2xl bg-[#192538] p-6 text-white lg:p-8">
      <p className="text-xs font-semibold uppercase tracking-[0.15em] text-[#E4C8A2]">Sprint 10 · Preparación de exportaciones</p>
      <h1 className="mt-3 font-serif text-3xl">Elegibilidad y fuentes del ciclo</h1>
      <p className="mt-3 text-sm text-[#E6E8EB]">{String(context.organization.name)} · {String(context.cycle.name)} · {String(context.cycle.methodology_version)}</p>
      <p className="mt-2 text-sm text-[#E6E8EB]">Esta vista comprueba cobertura y permite decisiones nominales de dirección cuando se cumplen las condiciones. {pdfQaEnabled ? "La emisión PDF está habilitada solo para el ensayo interno del propietario en este Site QA." : "La emisión PDF no está habilitada."} Los datos del piloto siguen siendo [SIMULADO PARA PRUEBA].</p>
    </header>
    <section className="rounded-2xl border border-[#E6DFD6] bg-white p-5 lg:p-7">
      <h2 className="font-serif text-2xl">Informe de Datos de Planificación</h2>
      <p className="mt-2 text-sm">{issues.length ? `${issues.length} condición(es) por resolver antes de solicitar la aprobación de dirección.` :
        currentBaseline ? baselineNominalApproval ? "La planificación coincide con una línea base aprobada nominalmente. La emisión PDF está disponible solo para el ensayo interno de QA; la disponibilidad comercial requiere validación integral." :
          "La planificación coincide con una captura técnica sin evento de aprobación nominal. No es elegible para el informe aprobado." :
        "Cobertura mínima registrada. Dirección puede aprobar una línea base; el PDF exige elegibilidad y verificación en QA."}</p>
      {issues.length > 0 && <ul className="mt-4 list-disc space-y-1 pl-5 text-sm">{issues.map((issue) => <li key={issue}>{issue}</li>)}</ul>}
      {params.error && !periodError && <p role="alert" className="mt-4 rounded-lg bg-[#FBF0EA] p-3 text-sm text-[#7E3527]">{errorText}</p>}
      {params.approved && baselines.some((item) => String(item.version) === params.approved) && <p role="status" className="mt-4 rounded-lg bg-[#E9F4EC] p-3 text-sm">Línea base v{params.approved} registrada. Su aprobación no genera todavía un PDF.</p>}
      {currentBaseline && <p className="mt-4 text-sm font-semibold">{baselineNominalApproval ? "Línea base vigente aprobada" : "Captura técnica sin aprobación nominal"}: v{currentBaseline.version}. Snapshot, huella y manifiesto verificados; la planificación actual coincide con esa versión.</p>}
      {!currentBaseline && baselines.length > 0 && <p className="mt-4 text-sm">Existe una línea base anterior v{baselines[0].version}; la planificación vigente cambió y necesita una nueva revisión de dirección.</p>}
      {!issues.length && !currentBaseline && mayApprove && <form action={approvePlanningBaseline} className="mt-5 space-y-3 rounded-xl border border-[#D7C8B7] bg-[#FAF8F4] p-4">
        <input type="hidden" name="expected_fingerprint" value={fingerprint} />
        <label htmlFor="baseline-rationale" className="block text-sm font-semibold">Fundamento de la dirección</label>
        <textarea id="baseline-rationale" name="rationale" required minLength={20} maxLength={2000} rows={4} defaultValue={synthetic ? "[SIMULADO PARA PRUEBA] " : ""} className="w-full rounded-lg border border-[#8A9099] bg-white p-3 text-sm" />
        <p className="text-xs text-[#5A626F]">Apruebas la versión exacta de los datos registrados. Se conservarán las versiones anteriores. Esta acción no habilita la descarga.</p>
        <button className="rounded-lg bg-[#192538] px-4 py-2 text-sm font-semibold text-white">Aprobar línea base de planificación</button>
      </form>}
      {baselines.length > 0 && <details className="mt-4 text-sm"><summary className="cursor-pointer font-semibold">Historial de líneas base ({baselines.length})</summary>
        <ul className="mt-2 list-disc space-y-1 pl-5">{baselines.map((item) => <li key={item.id}>v{item.version} · {item.created_at} UTC · huella {item.snapshot_sha256.slice(0, 12)}…</li>)}</ul>
      </details>}
      {pdfQaEnabled && baselineNominalApproval && latestBaseline && !issues.length && <form method="post" action="/api/sprint10/reports" className="mt-4 rounded-xl border border-[#D7C8B7] bg-[#FAF8F4] p-4">
        <input type="hidden" name="report_type" value="planning" /><input type="hidden" name="source_id" value={latestBaseline.id} />
        <input type="hidden" name="cycle_id" value={context.cycle.id} />
        <p className="mb-3 text-sm">Ensayo del propietario: generar y verificar en D1/R2 el PDF de LB-{latestBaseline.version} con {REPORT_RENDER_VERSION}. No equivale a habilitación comercial.</p>
        <button className="rounded-lg bg-[#192538] px-4 py-2 text-sm font-semibold text-white">Emitir PDF de planificación en QA</button>
      </form>}
      <p className="mt-4 text-xs text-[#5A626F]">Manifiesto preliminar: {manifest.length} filas identificadas en {sourceCounts.length} familias consultadas. Los archivos de evidencia requieren verificación de bytes R2 antes de una emisión.</p>
    </section>
    <section className="rounded-2xl border border-[#E6DFD6] bg-white p-5 lg:p-7">
      <h2 className="font-serif text-2xl">Informe de Corte de Seguimiento</h2>
      <p className="mt-2 text-sm">El cierre trimestral exige una línea base aprobada, confirmación de dirección y las últimas revisiones de cada plan fijadas por ID. El corte anual exige cuatro trimestres cerrados; añade la revisión de dirección solo si está aprobada y vinculada a esos cierres.</p>
      <form method="get" className="mt-4 flex flex-wrap items-end gap-3">
        <label className="text-sm font-semibold" htmlFor="quarter">Trimestre (AAAA-Q1 a AAAA-Q4)<input id="quarter" name="quarter" pattern="[0-9]{4}-Q[1-4]" defaultValue={quarter} className="mt-1 block rounded-lg border border-[#8A9099] px-3 py-2" /></label>
        <button className="rounded-lg bg-[#192538] px-4 py-2 text-sm font-semibold text-white">Revisar cobertura</button>
      </form>
      {params.error && periodError && <p role="alert" className="mt-4 rounded-lg bg-[#FBF0EA] p-3 text-sm text-[#7E3527]">{errorText}</p>}
      {quarter && <div className="mt-4" aria-live="polite"><p className="text-sm font-semibold">{quarter}: {quarterProblems.length ? `${quarterProblems.length} condición(es) por resolver` : currentPeriod?.status === "closed" ? "cierre confirmado por dirección" : "Cobertura mínima registrada; cierre aún pendiente"}</p>
        {quarterProblems.length > 0 && <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">{quarterProblems.map((issue) => <li key={issue}>{issue}</li>)}</ul>}</div>}
      {quarter && currentPeriod && <p className="mt-3 text-sm font-semibold">Estado del período: {currentPeriod.status === "closed" ? "cerrado por dirección" : "reabierto para corrección"} · evento v{currentPeriod.revision} · {currentPeriod.created_at} UTC.</p>}
      {quarter && !periodFinished && <p className="mt-3 text-sm">El cierre se habilita después de que transcurra completamente el último día del trimestre.</p>}
      {quarter && params.period_closed && currentPeriod?.status === "closed" && String(currentPeriod.revision) === params.period_closed && <p role="status" className="mt-3 rounded-lg bg-[#E9F4EC] p-3 text-sm">Cierre v{params.period_closed} registrado. El informe aún no se emite ni descarga.</p>}
      {quarter && params.period_reopened && currentPeriod?.status === "reopened" && String(currentPeriod.revision) === params.period_reopened && <p role="status" className="mt-3 rounded-lg bg-[#E9F4EC] p-3 text-sm">Reapertura v{params.period_reopened} registrada. El líder puede corregir la información.</p>}
      {quarter && mayApprove && currentPeriod?.status === "closed" && <form action={reopenQuarter} className="mt-4 space-y-3 rounded-xl border border-[#D7C8B7] bg-[#FAF8F4] p-4">
        <input type="hidden" name="quarter_key" value={quarter} /><input type="hidden" name="expected_period_revision" value={currentPeriod.revision} />
        <label htmlFor="reopen-quarter-reason" className="block text-sm font-semibold">Motivo de reapertura por dirección</label>
        <textarea id="reopen-quarter-reason" name="rationale" required minLength={20} maxLength={2000} rows={3} defaultValue={synthetic ? "[SIMULADO PARA PRUEBA] " : ""} className="w-full rounded-lg border border-[#8A9099] bg-white p-3 text-sm" />
        <p className="text-xs text-[#5A626F]">El cierre anterior conserva su snapshot y su huella. Una corrección exigirá un cierre nuevo.</p>
        <button className="rounded-lg bg-[#192538] px-4 py-2 text-sm font-semibold text-white">Reabrir trimestre</button>
      </form>}
      {quarter && mayApprove && currentPeriod?.status !== "closed" && periodFinished && currentBaseline && !quarterProblems.length && <form action={closeQuarter} className="mt-4 space-y-3 rounded-xl border border-[#D7C8B7] bg-[#FAF8F4] p-4">
        <input type="hidden" name="quarter_key" value={quarter} /><input type="hidden" name="expected_period_revision" value={currentPeriod?.revision ?? 0} />
        <label htmlFor="close-quarter-reason" className="block text-sm font-semibold">Confirmación de dirección y fundamento del cierre</label>
        <textarea id="close-quarter-reason" name="rationale" required minLength={20} maxLength={2000} rows={3} defaultValue={synthetic ? "[SIMULADO PARA PRUEBA] " : ""} className="w-full rounded-lg border border-[#8A9099] bg-white p-3 text-sm" />
        <p className="text-xs text-[#5A626F]">Se fijan la {baselineNominalApproval ? "línea base aprobada" : "captura técnica de QA"} v{currentBaseline.version} y las revisiones actuales de seguimiento. La cobertura automática no comprueba coherencia de texto libre. La descarga no se habilita con esta acción.</p>
        <label className="flex items-start gap-2 rounded-lg border border-[#D6A871] p-3 text-sm"><input type="checkbox" name="reviewed_followup_consistency" value="yes" required className="mt-1"/><span>Comparé en cada plan el avance, el cálculo y valor KPI, los hitos, las desviaciones, los bloqueos y la evidencia. El fundamento del cierre concuerda con las revisiones que se fijarán.</span></label>
        <button className="rounded-lg bg-[#192538] px-4 py-2 text-sm font-semibold text-white">Confirmar cierre del trimestre</button>
      </form>}
      {periodEvents.length > 0 && <details className="mt-4 text-sm"><summary className="cursor-pointer font-semibold">Historial de decisiones del período ({periodEvents.length})</summary>
        <ol className="mt-2 list-decimal space-y-2 pl-5">{periodEvents.map((item) => <li key={item.id}>v{item.revision} · {item.status === "closed" ? "cierre" : "reapertura"} · {item.created_at} UTC · {item.rationale}{item.status === "closed" && <> · huella {item.snapshot_sha256.slice(0, 12)}…</>}</li>)}</ol>
      </details>}
      {pdfQaEnabled && periodEvents.filter((item) => item.status === "closed").map((item) => <form key={item.id} method="post" action="/api/sprint10/reports" className="mt-4 rounded-xl border border-[#D7C8B7] bg-[#FAF8F4] p-4">
        <input type="hidden" name="report_type" value="followup" /><input type="hidden" name="source_id" value={item.id} />
        <input type="hidden" name="cycle_id" value={context.cycle.id} />
        <p className="mb-3 text-sm">Ensayo del propietario: corte trimestral histórico {quarter} · cierre v{item.revision} · {REPORT_RENDER_VERSION}. El servidor verificará línea base nominal, snapshot y auditoría antes de archivar.</p>
        <button className="rounded-lg bg-[#192538] px-4 py-2 text-sm font-semibold text-white" aria-label={`Emitir PDF del corte ${quarter}, cierre v${item.revision}, en QA`}>Emitir PDF del corte en QA</button>
      </form>)}
    </section>
    {pdfQaEnabled && <section className="rounded-2xl border border-[#E6DFD6] bg-white p-5 lg:p-7">
      <h2 className="font-serif text-2xl">Corte anual · ensayo QA</h2>
      <p className="mt-2 text-sm">La emisión fija cuatro cierres trimestrales, sus líneas base exactas y, si corresponde, la revisión anual aprobada. Una revisión en borrador queda fuera del informe.</p>
      <form method="get" className="mt-4 flex flex-wrap items-end gap-3">
        <label className="text-sm font-semibold" htmlFor="annual-year">Año calendario
          <input id="annual-year" name="annual_year" type="number" min="2000" max="2100" required defaultValue={annualYear} className="mt-1 block rounded-lg border border-[#8A9099] px-3 py-2" />
        </label>
        <button className="rounded-lg bg-[#192538] px-4 py-2 text-sm font-semibold text-white">Comprobar año</button>
      </form>
      <p className="mt-3 text-sm" aria-live="polite">{annualStart} a {annualEnd}: {annualCheck?.selection && annualFinished ?
        "fuentes elegibles para emisión QA" : "emisión pendiente"}.</p>
      {!annualFinished && <p className="mt-2 text-sm">[FALTA] El año aún no concluyó.</p>}
      {!annualInput && <p className="mt-2 text-sm">[FALTA] El ciclo no contiene un año calendario completo válido.</p>}
      {annualCheck?.issues.length ? <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">{annualCheck.issues.map((item) => <li key={item}>{item}</li>)}</ul> : null}
      {annualFinished && annualCheck?.selection && <form method="post" action="/api/sprint10/annual" className="mt-4 space-y-3 rounded-xl border border-[#D7C8B7] bg-[#FAF8F4] p-4">
        <input type="hidden" name="cycle_id" value={context.cycle.id} />
        <input type="hidden" name="period_start" value={annualStart} />
        <input type="hidden" name="period_end" value={annualEnd} />
        <p className="text-sm">Cuatro cierres verificados. Revisión anual: {annualCheck.selection.approvedReview ?
          `aprobada v${annualCheck.selection.approvedReview.revision}` : "sin aprobación vigente; se excluye"}.</p>
        <label htmlFor="annual-rationale" className="block text-sm font-semibold">Fundamento de emisión</label>
        <textarea id="annual-rationale" name="rationale" required minLength={20} maxLength={2000} rows={3} defaultValue={synthetic ? "[SIMULADO PARA PRUEBA] " : ""} className="w-full rounded-lg border border-[#8A9099] bg-white p-3 text-sm" />
        <label className="flex items-start gap-2 text-sm"><input type="checkbox" name="reviewed_annual_sources" value="yes" required className="mt-1" />Revisé los cuatro cierres, sus líneas base y el estado de la revisión anual.</label>
        <button className="rounded-lg bg-[#192538] px-4 py-2 text-sm font-semibold text-white">Emitir corte anual en QA</button>
      </form>}
      {params.annual_issued && annualArchived.some((item) => item.id === params.annual_issued) &&
        <p role="status" className="mt-3 rounded-lg bg-[#E9F4EC] p-3 text-sm">Corte anual archivado en D1 y R2. La descarga volverá a comprobar fuentes y bytes.</p>}
      {annualArchived.length > 0 && <ul className="mt-4 space-y-3">{annualArchived.map((item) => <li key={item.id} className="rounded-lg border border-[#E6DFD6] p-3 text-sm">
        <p>{item.period_start} a {item.period_end} · archivo v{item.revision} · {item.render_version} · {item.created_at} UTC</p>
        <p className="mt-1 break-all text-xs">Fuente SHA-256 {item.source_sha256} · PDF SHA-256 {item.pdf_sha256} · {item.byte_size} bytes</p>
        <a className="mt-2 inline-block rounded-lg bg-[#192538] px-4 py-2 text-sm font-semibold text-white" href={`/api/sprint10/annual/${item.id}`} aria-label={`Descargar corte anual ${item.period_start.slice(0, 4)}, archivo v${item.revision}, documento ${item.id}`}>Descargar y comprobar corte anual</a>
      </li>)}</ul>}
    </section>}
    {archived.length > 0 && <section className="rounded-2xl border border-[#E6DFD6] bg-white p-5" aria-label="PDF archivados en QA">
      <h2 className="font-serif text-xl">PDF archivados en QA</h2>
      {issued && <p role="status" className="mt-2 rounded-lg bg-[#E9F4EC] p-3 text-sm">Emisión registrada en D1 y R2. La descarga volverá a comprobar permisos, fuente y bytes.</p>}
      <ul className="mt-3 space-y-3">{archived.map((item) => <li key={item.id} className="rounded-lg border border-[#E6DFD6] p-3 text-sm">
        <p>{item.report_type === "planning" ? "Planificación" : "Corte de seguimiento"} · fuente v{item.source_version} · {item.render_version} · {item.source_id} · {item.created_at} UTC</p>
        <p className="mt-1 break-all text-xs">{item.byte_size} bytes · SHA-256 {item.pdf_sha256}</p>
        <a className="mt-2 inline-block rounded-lg bg-[#192538] px-4 py-2 text-sm font-semibold text-white" href={`/api/sprint10/reports/${item.id}`} aria-label={`Descargar ${item.report_type === "planning" ? "informe de planificación" : "corte de seguimiento"}, fuente v${item.source_version}, documento ${item.id}`}>Descargar y comprobar bytes</a>
      </li>)}</ul>
    </section>}
    <details className="rounded-2xl border border-[#E6DFD6] bg-white p-5"><summary className="cursor-pointer font-semibold">Cobertura de fuentes ({sourceCounts.length} tablas)</summary>
      <ul className="mt-3 grid gap-1 text-sm sm:grid-cols-2">{sourceCounts.map((item) => <li key={item.table}>{item.table}: {item.count}</li>)}</ul>
    </details>
    <p className="text-xs text-[#5A626F]">La cobertura es un control preliminar, no una validación de contenido ni una decisión humana. No se muestran mediciones dentro del informe de planificación.</p>
  </div></AppShell>;
}
