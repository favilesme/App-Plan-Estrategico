import { env } from "cloudflare:workers";
import { reportDirector } from "@/lib/sprint10-report-auth";
import { reportFontBytes } from "@/lib/sprint10-font";
import { archivedPdfAvailable } from "@/lib/sprint10-archive.mts";
import { loadAnnualCutInput } from "@/lib/sprint10-annual-data";
import { annualCutAuditRecorded, annualObjectKeyMatches, annualSourceManifest, annualSourceSnapshot,
  selectAnnualCutSources } from "@/lib/sprint10-annual-policy.mts";
import { annualReportContents, renderReportPdf, REPORT_RENDER_VERSION } from "@/lib/sprint10-pdf.mts";
import { canonicalJson, sha256, sha256Bytes, type SourceRow } from "@/lib/sprint10-policy.mts";

export const dynamic = "force-dynamic";
const idPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const error = (message: string, status: number) => Response.json({ error: message },
  { status, headers: { "Cache-Control": "no-store" } });

export async function POST(request: Request) {
  if (env.SPRINT10_PDF_QA_ENABLED !== "1") return error("Exportación no habilitada.", 404);
  const origin = request.headers.get("origin");
  if (!origin || origin !== new URL(request.url).origin) return error("Origen no autorizado.", 403);
  const scope = await reportDirector();
  if (!scope) return error("No autorizado.", 403);
  const bucket = env.BUCKET;
  if (!bucket) return error("Archivo no disponible.", 503);
  const form = await request.formData();
  const cycleId = String(form.get("cycle_id") ?? "");
  const periodStart = String(form.get("period_start") ?? "");
  const periodEnd = String(form.get("period_end") ?? "");
  const rationale = String(form.get("rationale") ?? "").trim();
  if (!idPattern.test(cycleId) || form.get("reviewed_annual_sources") !== "yes" ||
    rationale.length < 20 || rationale.length > 2000)
    return error("Confirma las fuentes anuales y registra un fundamento válido.", 400);
  const { actor, db } = scope;
  const organizationId = actor.organizationId!;
  const input = await loadAnnualCutInput(db, organizationId, cycleId, periodStart, periodEnd);
  if (!input) return error("Ciclo o período anual inválido.", 409);
  if (Date.now() < Date.parse(`${periodEnd}T00:00:00Z`) + 36 * 60 * 60 * 1000)
    return error("El período anual aún no ha concluido.", 409);
  const organization = await db.prepare("SELECT name FROM organizations WHERE id = ?")
    .bind(organizationId).first<{ name: string }>();
  if (!organization || organization.name.includes("[SIMULADO PARA PRUEBA]") &&
    (!rationale.includes("[SIMULADO PARA PRUEBA]") ||
      rationale.replace("[SIMULADO PARA PRUEBA]", "").trim().length < 20))
    return error("El fundamento debe conservar la procedencia sintética.", 400);
  const checked = await selectAnnualCutSources(input);
  if (!checked.selection) return error(checked.issues.join(" ") || "Fuentes anuales incompletas.", 409);
  const selection = checked.selection;
  const sourceSnapshotJson = canonicalJson(annualSourceSnapshot(organizationId, cycleId, selection));
  const sourceManifestJson = canonicalJson(annualSourceManifest(selection));
  if (new TextEncoder().encode(sourceSnapshotJson).byteLength > 900_000)
    return error("El corte anual supera el tamaño admitido.", 413);
  const sourceSha256 = await sha256(sourceSnapshotJson);
  const existingDocument = () => db.prepare(`SELECT * FROM annual_cut_documents WHERE organization_id = ?
    AND cycle_id = ? AND period_start = ? AND source_sha256 = ? AND render_version = ?`)
    .bind(organizationId, cycleId, periodStart, sourceSha256, REPORT_RENDER_VERSION).first<SourceRow>();
  const existingIsValid = async (document: SourceRow) => {
    if (document.period_end !== periodEnd || document.source_snapshot_json !== sourceSnapshotJson ||
      document.source_manifest_json !== sourceManifestJson) return false;
    const audit = await db.prepare(`SELECT * FROM audit_events WHERE organization_id = ? AND cycle_id = ?
      AND subject_id = ? AND event_type = 'sprint10.annual_cut.issued' ORDER BY created_at DESC LIMIT 1`)
      .bind(organizationId, cycleId, document.id).first<SourceRow>();
    return annualCutAuditRecorded(document, audit) &&
      archivedPdfAvailable(document, sourceSha256, annualObjectKeyMatches, bucket);
  };
  const existing = await existingDocument();
  if (existing) {
    if (!await existingIsValid(existing)) return error("El PDF anual archivado no está íntegro en D1 y R2.", 503);
    return Response.redirect(new URL(`/modulos/exportaciones?annual_issued=${existing.id}`, request.url), 303);
  }
  const prior = await db.prepare(`SELECT id, revision FROM annual_cut_documents WHERE organization_id = ?
    AND cycle_id = ? AND period_start = ? ORDER BY revision DESC LIMIT 1`)
    .bind(organizationId, cycleId, periodStart).first<{ id: string; revision: number }>();
  const id = crypto.randomUUID(), revision = (prior?.revision ?? 0) + 1;
  const createdAt = new Date().toISOString();
  let bytes: Uint8Array;
  try {
    bytes = await renderReportPdf(annualReportContents(selection, id, sourceSha256),
      reportFontBytes(), createdAt);
  } catch (cause) {
    console.error("Sprint 10 annual PDF rejected source", cause);
    return error("El PDF anual no puede representar fielmente estas fuentes.", 422);
  }
  const pdfSha256 = await sha256Bytes(bytes);
  const r2Key = `reports/${organizationId}/${cycleId}/annual/${periodStart}/${id}.pdf`;
  try {
    await bucket.put(r2Key, bytes, { httpMetadata: { contentType: "application/pdf" },
      customMetadata: { sha256: pdfSha256, sourceHash: sourceSha256 } });
    const stored = await bucket.get(r2Key);
    if (!stored || stored.size !== bytes.byteLength ||
      await sha256Bytes(new Uint8Array(await stored.arrayBuffer())) !== pdfSha256)
      throw new Error("No coinciden los bytes del archivo anual R2.");
    const result = await db.batch([
      db.prepare(`INSERT INTO annual_cut_documents
        (id, organization_id, cycle_id, period_start, period_end, revision, prior_id,
         source_snapshot_json, source_manifest_json, source_sha256, render_version,
         r2_key, pdf_sha256, byte_size, rationale, created_by_member_id, created_by_user_id, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).bind(
          id, organizationId, cycleId, periodStart, periodEnd, revision, prior?.id ?? null,
          sourceSnapshotJson, sourceManifestJson, sourceSha256, REPORT_RENDER_VERSION,
          r2Key, pdfSha256, bytes.byteLength,
          rationale, actor.memberId, actor.user.userId, createdAt),
      db.prepare(`INSERT INTO audit_events (id, organization_id, cycle_id, actor_user_id,
        actor_email, event_type, subject_type, subject_id, payload_json)
        SELECT ?, ?, ?, ?, ?, 'sprint10.annual_cut.issued', 'annual_cut_document', ?, ?
        WHERE EXISTS (SELECT 1 FROM annual_cut_documents WHERE id = ?)`)
        .bind(crypto.randomUUID(), organizationId, cycleId, actor.user.userId,
          actor.user.email.toLowerCase(), id, JSON.stringify({ periodStart, periodEnd, revision,
            priorId: prior?.id ?? null, sourceSha256, pdfSha256,
            renderVersion: REPORT_RENDER_VERSION,
            quarterEventIds: selection.quarters.map((item) => item.event.id),
            reviewId: selection.approvedReview?.id ?? null }), id),
    ]);
    if (result[0].meta.changes !== 1 || result[1].meta.changes !== 1)
      throw new Error("La emisión anual no quedó registrada.");
  } catch (cause) {
    const recorded = await db.prepare("SELECT id FROM annual_cut_documents WHERE id = ?")
      .bind(id).first<{ id: string }>();
    if (!recorded) await bucket.delete(r2Key).catch((cleanup) =>
      console.error("Sprint 10 annual orphan R2 cleanup failed", cleanup));
    const duplicate = await existingDocument();
    if (duplicate && await existingIsValid(duplicate))
      return Response.redirect(new URL(`/modulos/exportaciones?annual_issued=${duplicate.id}`, request.url), 303);
    console.error("Sprint 10 annual archive failed", cause);
    return error("La emisión anual no pudo confirmarse en D1 y R2.", 503);
  }
  return Response.redirect(new URL(`/modulos/exportaciones?annual_issued=${id}`, request.url), 303);
}
