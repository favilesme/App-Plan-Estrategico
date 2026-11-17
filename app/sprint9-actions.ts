"use server";

import { redirect } from "next/navigation";
import { getD1 } from "@/db";
import { executiveReportContext, loadExecutiveReport, reportFingerprint, savedReportByFingerprint } from "@/lib/sprint9";

export async function captureExecutiveReport(form: FormData) {
  const context = await executiveReportContext();
  if (!context.allowed || !context.actor || !context.cycle || !context.organization) throw new Error("Sin permiso para capturar el informe.");
  const report = await loadExecutiveReport(context.organization, context.cycle);
  const fingerprint = await reportFingerprint(report);
  if (form.get("expected_fingerprint") !== fingerprint) redirect("/modulos/informe?error=stale");
  const prior = await savedReportByFingerprint(context.cycle.id, fingerprint);
  if (prior) redirect(`/modulos/informe?snapshot=${encodeURIComponent(prior.id)}`);
  const id = crypto.randomUUID();
  const payload = JSON.stringify({ fingerprint, report });
  if (payload.length > 900_000) throw new Error("Informe demasiado extenso para una captura; revise el alcance del ciclo.");
  await getD1().prepare("INSERT INTO audit_events (id, organization_id, cycle_id, actor_user_id, actor_email, event_type, subject_type, subject_id, payload_json) VALUES (?, ?, ?, ?, ?, 'sprint9.report.captured', 'executive_report', ?, ?)")
    .bind(id, context.actor.organizationId, context.cycle.id, context.actor.user.userId, context.actor.user.email, fingerprint, payload).run();
  redirect(`/modulos/informe?snapshot=${encodeURIComponent(id)}`);
}
