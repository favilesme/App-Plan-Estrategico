import Link from "next/link";
import { redirect } from "next/navigation";
import { chatGPTSignInPath } from "@/app/chatgpt-auth";
import { approvePlanningBaseline } from "@/app/sprint10-actions";
import { AccessNotice } from "@/components/access-notice";
import { AppShell } from "@/components/app-shell";
import { getD1 } from "@/db";
import { canDecideAnnual } from "@/lib/sprint8-policy.mts";
import { executiveReportContext } from "@/lib/sprint9";
import { canonicalJson, planningApprovalIssues, planningManifest, planningSnapshotRows, quarterIssues,
  sha256 } from "@/lib/sprint10-policy.mts";
import { loadSprint10Sources } from "@/lib/sprint10-sources";

export default async function ExportacionesPage({ searchParams }: {
  searchParams: Promise<{ quarter?: string; approved?: string; error?: string }>;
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
  const currentBaseline = baselines[0]?.snapshot_sha256 === fingerprint ? baselines[0] : null;
  const member = context.actor.memberId ? await getD1().prepare("SELECT role, status, is_leader, is_director FROM members WHERE id = ? AND organization_id = ?")
    .bind(context.actor.memberId, context.organization.id).first<{ role: string; status: string;
      is_leader: number; is_director: number }>() : null;
  const mayApprove = Boolean(member && canDecideAnnual(member));
  const params = await searchParams;
  const quarter = params.quarter?.trim() ?? "";
  const quarterProblems = quarter ? quarterIssues(quarter, rows.strategy_cycles[0], rows) : [];
  const sourceCounts = Object.entries(rows).filter(([key]) => key !== "quarterly_followups")
    .map(([table, items]) => ({ table, count: items.length }));
  return <AppShell active="informe"><main className="mx-auto max-w-5xl space-y-6 px-5 py-8 lg:px-9 lg:py-10">
    <Link href="/modulos/informe" className="text-sm font-semibold underline">← Volver al informe ejecutivo</Link>
    <header className="rounded-2xl bg-[#192538] p-6 text-white lg:p-8">
      <p className="text-xs font-semibold uppercase tracking-[0.15em] text-[#E4C8A2]">Sprint 10 · Preparación de exportaciones</p>
      <h1 className="mt-3 font-serif text-3xl">Elegibilidad y fuentes del ciclo</h1>
      <p className="mt-3 text-sm text-[#E6E8EB]">{String(context.organization.name)} · {String(context.cycle.name)} · {String(context.cycle.methodology_version)}</p>
      <p className="mt-2 text-sm text-[#E6E8EB]">Esta vista comprueba cobertura de datos. No aprueba una línea base, no cierra períodos y no genera PDF. Los datos del piloto siguen siendo [SIMULADO PARA PRUEBA].</p>
    </header>
    <section className="rounded-2xl border border-[#E6DFD6] bg-white p-5 lg:p-7">
      <h2 className="font-serif text-2xl">Informe de Datos de Planificación</h2>
      <p className="mt-2 text-sm">{issues.length ? `${issues.length} condición(es) por resolver antes de solicitar la aprobación de dirección.` :
        currentBaseline ? "La planificación coincide con una línea base aprobada. La emisión y descarga del informe siguen pendientes de prueba en Sites." :
        "Cobertura mínima registrada. Dirección puede aprobar una línea base; la emisión y descarga siguen pendientes de prueba en Sites."}</p>
      {issues.length > 0 && <ul className="mt-4 list-disc space-y-1 pl-5 text-sm">{issues.map((issue) => <li key={issue}>{issue}</li>)}</ul>}
      {params.error && <p role="alert" className="mt-4 rounded-lg bg-[#FBF0EA] p-3 text-sm text-[#7E3527]">{({
        permission: "Tu cuenta no tiene facultad de dirección activa para aprobar la línea base.",
        incomplete: "La planificación cambió o aún tiene datos indispensables pendientes. Revisa las condiciones.",
        stale: "Las fuentes o la versión cambiaron. Recarga y revisa antes de decidir.",
        too_large: "La captura supera el tamaño admitido; requiere otro mecanismo de archivo antes de aprobar.",
        reason: "Explica el fundamento de la aprobación en al menos 20 caracteres.",
        source: "No se encontró el ciclo vigente autorizado.",
      } as Record<string, string>)[params.error] ?? "No se pudo registrar la decisión. Revisa la vista vigente."}</p>}
      {params.approved && baselines.some((item) => String(item.version) === params.approved) && <p role="status" className="mt-4 rounded-lg bg-[#E9F4EC] p-3 text-sm">Línea base v{params.approved} registrada. Su aprobación no genera todavía un PDF.</p>}
      {currentBaseline && <p className="mt-4 text-sm font-semibold">Línea base vigente aprobada: v{currentBaseline.version}. La huella de la planificación coincide con esa versión.</p>}
      {!currentBaseline && baselines.length > 0 && <p className="mt-4 text-sm">Existe una línea base anterior v{baselines[0].version}; la planificación vigente cambió y necesita una nueva revisión de dirección.</p>}
      {!issues.length && !currentBaseline && mayApprove && <form action={approvePlanningBaseline} className="mt-5 space-y-3 rounded-xl border border-[#D7C8B7] bg-[#FAF8F4] p-4">
        <input type="hidden" name="expected_fingerprint" value={fingerprint} />
        <label htmlFor="baseline-rationale" className="block text-sm font-semibold">Fundamento de la dirección</label>
        <textarea id="baseline-rationale" name="rationale" required minLength={20} maxLength={2000} rows={4} className="w-full rounded-lg border border-[#8A9099] bg-white p-3 text-sm" />
        <p className="text-xs text-[#5A626F]">Apruebas la versión exacta de los datos registrados. Se conservarán las versiones anteriores. Esta acción no habilita la descarga.</p>
        <button className="rounded-lg bg-[#192538] px-4 py-2 text-sm font-semibold text-white">Aprobar línea base de planificación</button>
      </form>}
      {baselines.length > 0 && <details className="mt-4 text-sm"><summary className="cursor-pointer font-semibold">Historial de líneas base ({baselines.length})</summary>
        <ul className="mt-2 list-disc space-y-1 pl-5">{baselines.map((item) => <li key={item.id}>v{item.version} · {item.created_at} UTC · huella {item.snapshot_sha256.slice(0, 12)}…</li>)}</ul>
      </details>}
      <p className="mt-4 text-xs text-[#5A626F]">Manifiesto preliminar: {manifest.length} filas identificadas en {sourceCounts.length} familias consultadas. Los archivos de evidencia requieren verificación de bytes R2 antes de una emisión.</p>
    </section>
    <section className="rounded-2xl border border-[#E6DFD6] bg-white p-5 lg:p-7">
      <h2 className="font-serif text-2xl">Informe de Corte de Seguimiento</h2>
      <p className="mt-2 text-sm">La emisión exige una línea base aprobada, un cierre expreso de dirección y fuentes trimestrales fijadas por ID y revisión. Esos eventos aún no están implementados.</p>
      <form method="get" className="mt-4 flex flex-wrap items-end gap-3">
        <label className="text-sm font-semibold" htmlFor="quarter">Trimestre (AAAA-Q1 a AAAA-Q4)<input id="quarter" name="quarter" pattern="[0-9]{4}-Q[1-4]" defaultValue={quarter} className="mt-1 block rounded-lg border border-[#8A9099] px-3 py-2" /></label>
        <button className="rounded-lg bg-[#192538] px-4 py-2 text-sm font-semibold text-white">Revisar cobertura</button>
      </form>
      {quarter && <div className="mt-4" aria-live="polite"><p className="text-sm font-semibold">{quarter}: {quarterProblems.length ? `${quarterProblems.length} condición(es) por resolver` : "Cobertura mínima registrada; cierre aún pendiente"}</p>
        {quarterProblems.length > 0 && <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">{quarterProblems.map((issue) => <li key={issue}>{issue}</li>)}</ul>}</div>}
    </section>
    <details className="rounded-2xl border border-[#E6DFD6] bg-white p-5"><summary className="cursor-pointer font-semibold">Cobertura de fuentes ({sourceCounts.length} tablas)</summary>
      <ul className="mt-3 grid gap-1 text-sm sm:grid-cols-2">{sourceCounts.map((item) => <li key={item.table}>{item.table}: {item.count}</li>)}</ul>
    </details>
    <p className="text-xs text-[#5A626F]">La cobertura es un control preliminar, no una validación de contenido ni una decisión humana. No se muestran mediciones dentro del informe de planificación.</p>
  </main></AppShell>;
}
