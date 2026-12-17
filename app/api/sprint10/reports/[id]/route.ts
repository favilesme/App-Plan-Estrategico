import { env } from "cloudflare:workers";
import { reportDirector } from "@/lib/sprint10-report-auth";
import { closedPeriodIntegrity, exportObjectKeyMatches, followupPeriodCloseRecorded, planningBaselineApprovalRecorded,
  planningBaselineIntegrity, sha256Bytes, type SourceRow } from "@/lib/sprint10-policy.mts";

export const dynamic = "force-dynamic";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (env.SPRINT10_PDF_QA_ENABLED !== "1") return new Response(null, { status: 404 });
  const scope = await reportDirector();
  if (!scope) return new Response(null, { status: 403 });
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return new Response(null, { status: 404 });
  const { db, actor } = scope;
  const report = await db.prepare("SELECT * FROM export_documents WHERE id = ? AND organization_id = ?")
    .bind(id, actor.organizationId).first<SourceRow>();
  if (!report) return new Response(null, { status: 404 });
  const baseline = await db.prepare("SELECT * FROM planning_baselines WHERE id = ? AND organization_id = ? AND cycle_id = ?")
    .bind(report.baseline_id, actor.organizationId, report.cycle_id).first<SourceRow>();
  if (!baseline || !await planningBaselineIntegrity(baseline) ||
    report.baseline_sha256 !== baseline.snapshot_sha256) return new Response(null, { status: 409 });
  const baselineAudit = await db.prepare(`SELECT * FROM audit_events WHERE organization_id = ? AND cycle_id = ?
    AND subject_id = ? AND event_type = 'sprint10.planning_baseline.approved'
    ORDER BY created_at DESC LIMIT 1`)
    .bind(actor.organizationId, report.cycle_id, baseline.id).first<SourceRow>();
  if (!planningBaselineApprovalRecorded(baseline, baselineAudit)) return new Response(null, { status: 409 });
  if (report.report_type === "planning") {
    if (report.source_id !== baseline.id || report.source_sha256 !== baseline.snapshot_sha256 ||
      Number(report.source_version) !== Number(baseline.version)) return new Response(null, { status: 409 });
  } else if (report.report_type === "followup") {
    const event = await db.prepare(`SELECT * FROM followup_period_events WHERE id = ?
      AND organization_id = ? AND cycle_id = ? AND status = 'closed'`)
      .bind(report.source_id, actor.organizationId, report.cycle_id).first<SourceRow>();
    if (!event || event.snapshot_sha256 !== report.source_sha256 ||
      Number(event.revision) !== Number(report.source_version) ||
      !await closedPeriodIntegrity(event, baseline)) return new Response(null, { status: 409 });
    const closeAudit = await db.prepare(`SELECT * FROM audit_events WHERE organization_id = ? AND cycle_id = ?
      AND subject_id = ? AND event_type = 'sprint10.followup_period.closed'
      ORDER BY created_at DESC LIMIT 1`)
      .bind(actor.organizationId, report.cycle_id, event.id).first<SourceRow>();
    if (!followupPeriodCloseRecorded(event, closeAudit)) return new Response(null, { status: 409 });
  } else return new Response(null, { status: 409 });
  if (!exportObjectKeyMatches(report)) return new Response(null, { status: 409 });
  const bucket = env.BUCKET;
  if (!bucket) return new Response(null, { status: 503 });
  const object = await bucket.get(String(report.r2_key));
  if (!object || object.size !== Number(report.byte_size)) return new Response(null, { status: 409 });
  const bytes = new Uint8Array(await object.arrayBuffer());
  if (await sha256Bytes(bytes) !== report.pdf_sha256) return new Response(null, { status: 409 });
  try {
    await db.prepare(`INSERT INTO audit_events (id, organization_id, cycle_id, actor_user_id,
      actor_email, event_type, subject_type, subject_id, payload_json)
      VALUES (?, ?, ?, ?, ?, 'sprint10.export.downloaded', 'export_document', ?, ?)`)
      .bind(crypto.randomUUID(), actor.organizationId, report.cycle_id, actor.user.userId,
        actor.user.email.toLowerCase(), id,
        JSON.stringify({ pdfSha256: report.pdf_sha256, reportType: report.report_type })).run();
  } catch (cause) {
    console.error("Sprint 10 PDF download audit failed", cause);
    return new Response(null, { status: 503 });
  }
  const filename = `anima-praxis-${report.report_type}-${id}.pdf`;
  return new Response(bytes, { status: 200, headers: {
    "Content-Type": "application/pdf",
    "Content-Disposition": `attachment; filename="${filename}"`,
    "Content-Length": String(bytes.byteLength),
    "Cache-Control": "private, no-store",
    "X-Content-Type-Options": "nosniff",
  } });
}
