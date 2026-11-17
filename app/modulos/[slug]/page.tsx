import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, LockKeyhole } from "lucide-react";
import { chatGPTSignInPath } from "@/app/chatgpt-auth";
import { AccessNotice } from "@/components/access-notice";
import { AppShell } from "@/components/app-shell";
import { FodaAnalysisPage } from "@/components/foda-analysis-page";
import { FodaReviewPage } from "@/components/foda-review-page";
import { StrategicActionsPage } from "@/components/strategic-actions-page";
import { MdepPage } from "@/components/mdep-page";
import { ObjectivesPage, InitiativesPage } from "@/components/sprint6-pages";
import { ExecutionPage, KpisPage } from "@/components/sprint7-pages";
import { FollowupPage, AnnualReviewPage } from "@/components/sprint8-pages";
import { ExecutiveReportPage } from "@/components/sprint9-page";
import { canRead, getActor } from "@/lib/authz";
import { modules, type ModuleSlug } from "@/lib/modules";

export const dynamic = "force-dynamic";

export default async function ModulePage({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ axis?: string; edit?: string; factor?: string; evidence?: string; statusFactor?: string; error?: string; saved?: string; validated?: string; reviewed?: string; frozen?: string; reopened?: string }> }) {
  const { slug } = await params;
  const selectedModule = modules.find((item) => item.slug === slug && item.slug !== "organizacion" && item.slug !== "diagnostico");
  if (!selectedModule) notFound();
  if (slug === "analisis-interno" || slug === "analisis-externo") return <FodaAnalysisPage side={slug === "analisis-interno" ? "internal" : "external"} searchParams={searchParams} />;
  if (slug === "foda") return <FodaReviewPage searchParams={searchParams} />;
  if (slug === "formulacion") return <StrategicActionsPage searchParams={searchParams} />;
  if (slug === "porter") return <MdepPage searchParams={searchParams} />;
  if (slug === "objetivos") return <ObjectivesPage searchParams={searchParams} />;
  if (slug === "iniciativas") return <InitiativesPage searchParams={searchParams} />;
  if (slug === "ejecucion") return <ExecutionPage searchParams={searchParams} />;
  if (slug === "kpis") return <KpisPage searchParams={searchParams} />;
  if (slug === "seguimiento") return <FollowupPage searchParams={searchParams} />;
  if (slug === "revision") return <AnnualReviewPage searchParams={searchParams} />;
  if (slug === "informe") return <ExecutiveReportPage searchParams={searchParams} />;
  const actor = await getActor();
  if (!actor) redirect(chatGPTSignInPath(`/modulos/${slug}`));
  if (actor.role === "unconfigured" || !canRead(actor.role)) return <AccessNotice configured={actor.role !== "unconfigured"} />;

  return <AppShell active={selectedModule.slug as ModuleSlug}><div className="mx-auto w-full max-w-4xl px-5 py-8 lg:px-9 lg:py-10"><Link href="/" className="inline-flex items-center gap-2 text-[14px] font-medium text-[#192538] hover:text-[#192538]"><ArrowLeft className="size-4" /> Volver al plan</Link><div className="mt-8 rounded-2xl border border-[#E6DFD6] bg-white p-8"><p className="text-[13px] font-semibold uppercase tracking-[0.14em] text-[#192538]">Módulo {selectedModule.number} · {selectedModule.phase}</p><h1 className="mt-3 text-3xl font-semibold tracking-tight text-[#192538]">{selectedModule.title}</h1><div className="mt-8 flex items-start gap-4 rounded-xl border border-[#E6DFD6] bg-[#FAF8F4] p-5"><LockKeyhole className="mt-0.5 size-5 shrink-0 text-[#192538]" /><div><h2 className="text-[16px] font-semibold text-[#192538]">Etapa pendiente</h2><p className="mt-2 text-[15px] leading-6 text-[#5A626F]">Este módulo aún no recibe ni calcula información en el piloto actual. Su estado permanecerá pendiente hasta que se implemente y valide su flujo metodológico.</p></div></div></div></div></AppShell>;
}
