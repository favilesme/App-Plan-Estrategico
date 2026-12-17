import { env } from "cloudflare:workers";
import { reportDirector } from "@/lib/sprint10-report-auth";
import { loadAnnualCutInput } from "@/lib/sprint10-annual-data";
import { annualCutAuditRecorded, annualSourceManifest, annualSourceSnapshot,
  selectAnnualCutSources } from "@/lib/sprint10-annual-policy.mts";
import { canonicalJson, sha256, sha256Bytes, type SourceRow } from "@/lib/sprint10-policy.mts";

export const dynamic = "force-dynamic";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (env.SPRINT10_PDF_QA_ENABLED !== "1") return new Response(null, { status: 404 });
  const scope = await reportDirector();
  if (!scope) return new Response(null, { status: 403 });
  const { id } = await params;
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id))
    return new Response(null, { status: 404 });
  const { actor, db } = scope;
  const organizationId = actor.organizationId!;
  const document = await db.prepare(`SELECT * FROM annual_cut_documents WHERE id = ?
    AND organization_id = ?`).bind(id, organizationId).first<SourceRow>();
  if (!document) return new Response(null, { status: 404 });
  let fixed: SourceRow;
  try {
    const raw = String(document.source_snapshot_json);
    fixed = JSON.parse(raw) as SourceRow;
    if (!fixed || Array.isArray(fixed) || canonicalJson(fixed) !== raw ||
      await sha256(raw) !== document.source_sha256) return new Response(null, { status: 409 });
  } catch { return new Response(null, { status: 409 }); }
  const input = await loadAnnualCutInput(db, organizationId, String(document.cycle_id),
    String(document.period_start), String(document.period_end), fixed);
  if (!input) return new Response(null, { status: 409 });
  const checked = await selectAnnualCutSources(input);
  if (!checked.selection ||
    canonicalJson(annualSourceSnapshot(organizationId, String(document.cycle_id), checked.selection)) !==
      String(document.source_snapshot_json) ||
    canonicalJson(annualSourceManifest(checked.selection)) !== String(document.source_manifest_json))
    return new Response(null, { status: 409 });
  const audit = await db.prepare(`SELECT * FROM audit_events WHERE organization_id = ? AND cycle_id = ?
    AND subject_id = ? AND event_type = 'sprint10.annual_cut.issued' ORDER BY created_at DESC LIMIT 1`)
    .bind(organizationId, document.cycle_id, id).first<SourceRow>();
  if (!annualCutAuditRecorded(document, audit)) return new Response(null, { status: 409 });
  const prefix = `reports/${organizationId}/${document.cycle_id}/annual/`;
  if (!String(document.r2_key).startsWith(prefix)) return new Response(null, { status: 409 });
  const bucket = env.BUCKET;
  if (!bucket) return new Response(null, { status: 503 });
  const object = await bucket.get(String(document.r2_key));
  if (!object || object.size !== Number(document.byte_size)) return new Response(null, { status: 409 });
  const bytes = new Uint8Array(await object.arrayBuffer());
  if (await sha256Bytes(bytes) !== document.pdf_sha256) return new Response(null, { status: 409 });
  try {
    await db.prepare(`INSERT INTO audit_events (id, organization_id, cycle_id, actor_user_id,
      actor_email, event_type, subject_type, subject_id, payload_json)
      VALUES (?, ?, ?, ?, ?, 'sprint10.annual_cut.downloaded', 'annual_cut_document', ?, ?)`)
      .bind(crypto.randomUUID(), organizationId, document.cycle_id, actor.user.userId,
        actor.user.email.toLowerCase(), id,
        JSON.stringify({ pdfSha256: document.pdf_sha256, sourceSha256: document.source_sha256 })).run();
  } catch (cause) {
    console.error("Sprint 10 annual download audit failed", cause);
    return new Response(null, { status: 503 });
  }
  const filename = `anima-praxis-annual-${String(document.period_start).slice(0, 4)}-${id}.pdf`;
  return new Response(bytes, { status: 200, headers: {
    "Content-Type": "application/pdf",
    "Content-Disposition": `attachment; filename="${filename}"`,
    "Content-Length": String(bytes.byteLength),
    "Cache-Control": "private, no-store",
    "X-Content-Type-Options": "nosniff",
  } });
}
