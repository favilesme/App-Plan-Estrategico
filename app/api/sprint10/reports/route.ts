import { env } from "cloudflare:workers";
import { getD1 } from "@/db";
import { reportDirector } from "@/lib/sprint10-report-auth";
import { reportFontBytes } from "@/lib/sprint10-font";
import { followupReportContents, planningReportContents, renderReportPdf } from "@/lib/sprint10-pdf.mts";
import { canonicalJson, closedPeriodIntegrity, followupPeriodCloseRecorded, planningBaselineApprovalRecorded,
  planningBaselineIntegrity, planningIssues, quarterIssues, sha256Bytes, type SourceRow,
  type SourceRows } from "@/lib/sprint10-policy.mts";

export const dynamic = "force-dynamic";

const reportTypes = new Set(["planning", "followup"]);
const idPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const error = (message: string, status: number) => Response.json({ error: message },
  { status, headers: { "Cache-Control": "no-store" } });

async function auditFor(subjectId: string, organizationId: string, cycleId: string,
  eventType: string): Promise<SourceRow | null> {
  return getD1().prepare(`SELECT * FROM audit_events WHERE subject_id = ? AND organization_id = ?
    AND cycle_id = ? AND event_type = ? ORDER BY created_at DESC LIMIT 1`)
    .bind(subjectId, organizationId, cycleId, eventType).first<SourceRow>();
}

export async function POST(request: Request) {
  if (env.SPRINT10_PDF_QA_ENABLED !== "1") return error("Exportación no habilitada.", 404);
  const origin = request.headers.get("origin");
  if (!origin || origin !== new URL(request.url).origin) return error("Origen no autorizado.", 403);
  const scope = await reportDirector();
  if (!scope) return error("No autorizado.", 403);
  const bucket = env.BUCKET;
  if (!bucket) return error("Archivo no disponible.", 503);
  const form = await request.formData();
  const type = String(form.get("report_type") ?? "");
  const sourceId = String(form.get("source_id") ?? "");
  const cycleId = String(form.get("cycle_id") ?? "");
  if (!reportTypes.has(type) || !idPattern.test(sourceId) || !idPattern.test(cycleId))
    return error("Solicitud inválida.", 400);
  const { actor, db } = scope;
  const organizationId = actor.organizationId!;
  const cycle = await db.prepare("SELECT * FROM strategy_cycles WHERE id = ? AND organization_id = ?")
    .bind(cycleId, organizationId).first<SourceRow>();
  if (!cycle) return error("Ciclo no autorizado.", 404);
  const existing = await db.prepare(`SELECT id, source_sha256 FROM export_documents WHERE organization_id = ?
    AND cycle_id = ? AND report_type = ? AND source_id = ?`)
    .bind(organizationId, cycleId, type, sourceId).first<{ id: string; source_sha256: string }>();
  if (existing) return Response.redirect(new URL(`/modulos/exportaciones?pdf_issued=${existing.id}`, request.url), 303);

  let source: SourceRow | null = null;
  let baseline: SourceRow | null = null;
  let contents: ReturnType<typeof planningReportContents>;
  let manifestJson: string;
  if (type === "planning") {
    baseline = await db.prepare("SELECT * FROM planning_baselines WHERE id = ? AND organization_id = ? AND cycle_id = ?")
      .bind(sourceId, organizationId, cycleId).first<SourceRow>();
    source = baseline;
  } else {
    source = await db.prepare("SELECT * FROM followup_period_events WHERE id = ? AND organization_id = ? AND cycle_id = ? AND status = 'closed'")
      .bind(sourceId, organizationId, cycleId).first<SourceRow>();
    if (source) baseline = await db.prepare("SELECT * FROM planning_baselines WHERE id = ? AND organization_id = ? AND cycle_id = ?")
      .bind(source.planning_baseline_id, organizationId, cycleId).first<SourceRow>();
  }
  if (!source || !baseline || !await planningBaselineIntegrity(baseline))
    return error("Fuente o integridad no verificable.", 409);
  const baselineAudit = await auditFor(String(baseline.id), organizationId, cycleId,
    "sprint10.planning_baseline.approved");
  if (!planningBaselineApprovalRecorded(baseline, baselineAudit))
    return error("La línea base carece de aprobación nominal.", 409);
  const baselineRows = JSON.parse(String(baseline.snapshot_json)) as SourceRows;
  if (planningIssues(baselineRows.organizations[0], baselineRows.strategy_cycles[0], baselineRows).length)
    return error("La línea base contiene datos indispensables pendientes.", 409);
  if (type === "planning") {
    contents = planningReportContents(baseline, baselineAudit!);
    manifestJson = String(baseline.manifest_json);
  } else {
    if (!await closedPeriodIntegrity(source, baseline)) return error("Corte histórico no íntegro.", 409);
    const closeAudit = await auditFor(String(source.id), organizationId, cycleId,
      "sprint10.followup_period.closed");
    if (!followupPeriodCloseRecorded(source, closeAudit))
      return error("El cierre carece de decisión nominal.", 409);
    const snapshot = JSON.parse(String(source.snapshot_json)) as SourceRow;
    const rows = { ...baselineRows, quarterly_followups: snapshot.followups as SourceRow[] };
    if (quarterIssues(String(source.quarter_key), baselineRows.strategy_cycles[0], rows).length)
      return error("El corte conserva datos indispensables pendientes.", 409);
    contents = followupReportContents(source, baseline, closeAudit!);
    manifestJson = canonicalJson({ baselineId: baseline.id, baselineSha256: baseline.snapshot_sha256,
      followupIds: contents.expectedSources });
  }

  let bytes: Uint8Array;
  try { bytes = await renderReportPdf(contents, reportFontBytes(), String(source.created_at)); }
  catch (cause) {
    console.error("Sprint 10 PDF renderer rejected source", cause);
    return error("El PDF no puede representar fielmente esta fuente.", 422);
  }
  const pdfSha256 = await sha256Bytes(bytes);
  const id = crypto.randomUUID();
  const r2Key = `reports/${organizationId}/${cycleId}/${type}/${sourceId}/${id}.pdf`;
  let archiveStage = "r2_write";
  try {
    await bucket.put(r2Key, bytes, { httpMetadata: { contentType: "application/pdf" },
      customMetadata: { sha256: pdfSha256, sourceId, sourceHash: contents.sourceHash } });
    archiveStage = "r2_readback";
    const saved = await bucket.get(r2Key);
    if (!saved || saved.size !== bytes.byteLength ||
      await sha256Bytes(new Uint8Array(await saved.arrayBuffer())) !== pdfSha256)
      throw new Error("No coinciden los bytes del archivo R2.");
    archiveStage = "d1_register";
    const results = await db.batch([
      db.prepare(`INSERT INTO export_documents
        (id, organization_id, cycle_id, report_type, source_id, source_version, source_sha256,
         baseline_id, baseline_sha256, source_manifest_json, render_version, r2_key, pdf_sha256,
         byte_size, created_by_member_id, created_by_user_id)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'sprint10-pdf-v1', ?, ?, ?, ?, ?)`)
        .bind(id, organizationId, cycleId, type, sourceId,
          Number(type === "planning" ? baseline.version : source.revision), contents.sourceHash,
          baseline.id, baseline.snapshot_sha256, manifestJson, r2Key, pdfSha256, bytes.byteLength,
          actor.memberId, actor.user.userId),
      db.prepare(`INSERT INTO audit_events (id, organization_id, cycle_id, actor_user_id,
        actor_email, event_type, subject_type, subject_id, payload_json)
        VALUES (?, ?, ?, ?, ?, 'sprint10.export.issued', 'export_document', ?, ?)`)
        .bind(crypto.randomUUID(), organizationId, cycleId, actor.user.userId,
          actor.user.email.toLowerCase(), id, JSON.stringify({ reportType: type, sourceId,
            sourceSha256: contents.sourceHash, pdfSha256, byteSize: bytes.byteLength })),
    ]);
    if (results[0].meta.changes !== 1 || results[1].meta.changes !== 1)
      throw new Error("La emisión no quedó registrada.");
  } catch (cause) {
    const recorded = await db.prepare("SELECT id FROM export_documents WHERE id = ?")
      .bind(id).first<{ id: string }>();
    if (!recorded) await bucket.delete(r2Key).catch((cleanup) =>
      console.error("Sprint 10 orphan R2 cleanup failed", cleanup));
    const duplicate = await db.prepare(`SELECT id FROM export_documents WHERE organization_id = ?
      AND cycle_id = ? AND report_type = ? AND source_id = ?`)
      .bind(organizationId, cycleId, type, sourceId).first<{ id: string }>();
    if (duplicate) return Response.redirect(new URL(`/modulos/exportaciones?pdf_issued=${duplicate.id}`, request.url), 303);
    console.error("Sprint 10 PDF archive failed", cause);
    return Response.json({ error: "La emisión no pudo confirmarse en D1 y R2.",
      stage: archiveStage, diagnostic: String(cause).slice(0, 240) },
    { status: 503, headers: { "Cache-Control": "no-store" } });
  }
  return Response.redirect(new URL(`/modulos/exportaciones?pdf_issued=${id}`, request.url), 303);
}
