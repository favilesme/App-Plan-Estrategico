import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { captureExecutiveReport } from "@/app/sprint9-actions";
import { chatGPTSignInPath } from "@/app/chatgpt-auth";
import { AccessNotice } from "@/components/access-notice";
import { AppShell } from "@/components/app-shell";
import { executiveReportContext, loadExecutiveReport, reportFingerprint, reportHistory, savedReport } from "@/lib/sprint9";
import { presentGovernanceLine } from "@/lib/sprint9-presentation.mts";
import type { ExecutiveReport, ReportLine } from "@/lib/sprint9-policy.mts";

const labels: Record<ReportLine["kind"], string> = {
  dato: "Dato registrado", cálculo: "Cálculo", interpretación: "Interpretación", "decisión humana": "Decisión humana", pendiente: "[FALTA]",
};
const localDate = (value: string) => {
  const date = new Date(value.includes("T") ? value : `${value.replace(" ", "T")}Z`);
  return Number.isNaN(date.getTime()) ? value : new Intl.DateTimeFormat("es-EC", {
    dateStyle: "medium", timeStyle: "short", timeZone: "America/Guayaquil",
  }).format(date);
};

export async function ExecutiveReportPage({ searchParams }: { searchParams: Promise<{ snapshot?: string; error?: string }> }) {
  const params = await searchParams;
  const context = await executiveReportContext();
  if (!context.actor) redirect(chatGPTSignInPath("/modulos/informe"));
  if (!context.allowed) return <AccessNotice configured={context.actor.role !== "unconfigured"} />;
  if (!context.cycle || !context.organization) return <AccessNotice configured />;
  const current = await loadExecutiveReport(context.organization, context.cycle);
  const fingerprint = await reportFingerprint(current);
  const history = await reportHistory(context.cycle.id);
  let report: ExecutiveReport = current;
  let captureDate = "";
  if (params.snapshot) {
    const item = await savedReport(context.cycle.id, params.snapshot);
    if (!item) notFound();
    try {
      const payload = JSON.parse(item.payload_json) as { report: ExecutiveReport };
      if (payload.report.cycleId !== context.cycle.id || payload.report.organizationId !== context.organization.id) notFound();
      report = payload.report;
      captureDate = item.created_at;
    } catch { notFound(); }
  }
  const roleLabel = context.actor.role === "consultant" ? "Consultor · lectura metodológica" : "Dirección · lectura estratégica";
  const frozenOrganizationName = report.organizationName || report.sections.find((section) => section.id === "contexto")?.lines.find((item) => item.label === "Organización")?.value || "[FALTA]";
  const frozenCycleName = report.cycleName || report.sections.find((section) => section.id === "contexto")?.lines.find((item) => item.label === "Ciclo y período")?.value.split(" · ")[0] || "[FALTA]";
  const isSyntheticPilot = frozenOrganizationName.includes("[SIMULADO PARA PRUEBA]") || frozenCycleName.includes("[SIMULADO PARA PRUEBA]");
  return <AppShell active="informe"><div className="mx-auto w-full min-w-0 max-w-6xl [overflow-wrap:anywhere] space-y-6 px-5 py-8 lg:px-9 lg:py-10">
    <Link href="/" className="text-sm font-semibold underline">← Volver al plan</Link>
    <header className="rounded-2xl bg-[#192538] p-6 text-white lg:p-8">
      <p className="text-xs font-semibold uppercase tracking-[0.15em] text-[#E4C8A2]">Sprint 9 · Informe ejecutivo</p>
      <h1 className="mt-3 font-serif text-3xl lg:text-4xl">{frozenOrganizationName} · {frozenCycleName}</h1>
      <p className="mt-3 text-sm text-[#E6E8EB]">{roleLabel} · Metodología {report.methodologyVersion || "[FALTA]"} · {captureDate ? `Captura histórica del ${localDate(captureDate)} (Guayaquil)` : "Vista vigente calculada al abrir la página"}</p>
      <p className="mt-3 text-sm text-[#E6E8EB]">{isSyntheticPilot ? "[SIMULADO PARA PRUEBA] Piloto sintético. " : ""}Las metas y presupuestos registrados son definiciones del plan; no acreditan mediciones, gastos ni resultados reales.</p>
    </header>
    {params.error === "stale" && <p role="alert" className="rounded-xl bg-[#FBF0EA] p-4 text-sm text-[#7E3527]">Las fuentes cambiaron antes de capturar. Revisa la vista vigente y vuelve a guardar el corte.</p>}
    <section className="rounded-2xl border border-[#E6DFD6] bg-white p-5">
      <h2 className="font-semibold">Versiones del informe</h2>
      <p className="mt-1 text-sm text-[#5A626F]">La vista vigente lee el ciclo actual. Cada captura guarda exactamente las líneas y fuentes visibles en ese momento; no aprueba datos ni decisiones.</p>
      <p className="mt-2 text-sm"><Link className="font-semibold underline" href="/modulos/exportaciones">Revisar elegibilidad y fuentes de los informes Sprint 10</Link></p>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <Link className="rounded-lg border border-[#192538] px-3 py-2 text-sm font-semibold" href="/modulos/informe">Vista vigente</Link>
        {!captureDate && <form action={captureExecutiveReport}><input type="hidden" name="expected_fingerprint" value={fingerprint}/><button className="rounded-lg bg-[#192538] px-3 py-2 text-sm font-semibold text-white">Guardar corte histórico</button></form>}
      </div>
      {history.length > 0 && <ul className="mt-4 space-y-1 text-sm">{history.map((item) => <li key={item.id}><Link className="underline" href={`/modulos/informe?snapshot=${encodeURIComponent(item.id)}`}>{localDate(item.created_at)} · {item.id.slice(0, 8)}</Link></li>)}</ul>}
    </section>
    <nav aria-label="Secciones del informe" className="flex flex-wrap gap-2">{report.sections.map((section) => <a key={section.id} href={`#${section.id}`} className="rounded-full border border-[#D7C8B7] bg-[#FAF8F4] px-3 py-1.5 text-xs font-semibold text-[#192538]">{section.title}</a>)}</nav>
    {report.sections.map((section) => <section key={section.id} id={section.id} className="scroll-mt-5 rounded-2xl border border-[#E6DFD6] bg-white p-5 lg:p-7">
      <h2 className="font-serif text-2xl text-[#192538]">{section.title}</h2>
      {section.id === "gobierno" && <p className="mt-2 text-sm leading-6 text-[#5A626F]">Historial de decisiones por etapa. Una solicitud de cambios permanece visible después de una aprobación posterior. Cada decisión corresponde a su asunto y versión; no acredita mediciones ni resultados. Abre el detalle técnico para consultar los identificadores originales.</p>}
      <div className="mt-5 divide-y divide-[#E6DFD6]">{section.lines.map((item, index) => {
        const shown = section.id === "gobierno" ? presentGovernanceLine(item) : { label: item.label, value: item.value, technicalDetail: null };
        return <article key={`${section.id}-${index}`} className="py-4 first:pt-0 last:pb-0">
        <div className="flex flex-wrap items-center gap-2"><h3 className="font-semibold text-[#192538]">{shown.label}</h3><span className="rounded-full bg-[#F2EEE9] px-2 py-0.5 text-xs font-medium text-[#5A626F]">{labels[item.kind]}</span></div>
        <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-[#303B49]">{shown.value}</p>
        {shown.technicalDetail && <details className="mt-2 text-xs text-[#5A626F]"><summary className="cursor-pointer font-semibold underline">Detalle técnico de esta entrada</summary><p className="mt-2 break-all">{shown.technicalDetail}</p></details>}
        <details className="mt-2 text-xs text-[#5A626F]"><summary className="cursor-pointer font-semibold underline">Regla y procedencia ({item.sources.length})</summary>
          <p className="mt-2">Regla: {item.rule}</p>
          <ul className="mt-2 space-y-1">{item.sources.map((ref, refIndex) => <li key={`${ref.table}-${ref.id}-${refIndex}`} className="break-all">{ref.table} · {ref.id} · v{ref.version} · {ref.status} · autor {ref.author} · {ref.date}</li>)}</ul>
        </details>
      </article>})}</div>
    </section>)}
    <p className="text-xs text-[#5A626F]">[FALTA] Mediciones y resultados reales de cliente. La procedencia marcada [SIMULADO PARA PRUEBA] describe únicamente un ensayo. Las fechas técnicas de procedencia se muestran en UTC.</p>
  </div></AppShell>;
}
