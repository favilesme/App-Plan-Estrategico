import Link from "next/link";
import { redirect } from "next/navigation";
import { chatGPTSignInPath } from "@/app/chatgpt-auth";
import { AccessNotice } from "@/components/access-notice";
import { AppShell } from "@/components/app-shell";
import { executiveReportContext } from "@/lib/sprint9";
import { planningIssues, planningManifest, quarterIssues } from "@/lib/sprint10-policy.mts";
import { loadSprint10Sources } from "@/lib/sprint10-sources";

export default async function ExportacionesPage({ searchParams }: {
  searchParams: Promise<{ quarter?: string }>;
}) {
  const context = await executiveReportContext();
  if (!context.actor) redirect(chatGPTSignInPath("/modulos/exportaciones"));
  if (!context.allowed) return <AccessNotice configured={context.actor.role !== "unconfigured"} />;
  if (!context.cycle || !context.organization) return <AccessNotice configured />;
  const rows = await loadSprint10Sources(context.organization.id as string, context.cycle.id);
  const issues = planningIssues(rows.organizations[0], rows.strategy_cycles[0], rows);
  const manifest = planningManifest(rows);
  const quarter = (await searchParams).quarter?.trim() ?? "";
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
      <p className="mt-2 text-sm">{issues.length ? `${issues.length} condición(es) por resolver antes de solicitar la aprobación de dirección.` : "Cobertura mínima registrada. Falta el evento nominal de aprobación y la prueba de fidelidad en Sites."}</p>
      {issues.length > 0 && <ul className="mt-4 list-disc space-y-1 pl-5 text-sm">{issues.map((issue) => <li key={issue}>{issue}</li>)}</ul>}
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
