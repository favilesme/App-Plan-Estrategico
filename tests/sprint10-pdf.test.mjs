import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { PDFBool, PDFDict, PDFDocument, PDFName, PDFRawStream, PDFString } from "pdf-lib";
import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";
import { planningReportContents, followupReportContents, renderReportPdf,
  REPORT_RENDER_VERSION } from "../lib/sprint10-pdf.mts";
import { canonicalJson, exportObjectKeyMatches, followupPeriodCloseRecorded, planningManifest,
  sha256Bytes } from "../lib/sprint10-policy.mts";

const font = readFileSync(new URL("../assets/fonts/DejaVuSans.ttf", import.meta.url));
const organization = { id: "org", name: "[SIMULADO PARA PRUEBA] Organización Ágil",
  sector: "Ensayo", created_by_user_id: "private-org-actor" };
const cycle = { id: "cycle", organization_id: "org", name: "Ciclo 2025", start_date: "2025-01-01",
  end_date: "2025-12-31", methodology_version: "AP-PE-2026.09-MDEP-1.1" };

function baseline() {
  const rows = { organizations: [organization], strategy_cycles: [cycle],
    project_profiles: [{ id: "profile", cycle_id: "cycle", scope: "[SIMULADO PARA PRUEBA] Alcance con áéíóú, ñ y flecha →",
      source_context_json: '{"source":"Ficha QA","actor_user_id":"private-nested-actor"}' }],
    execution_plans: [{ id: "plan", cycle_id: "cycle", objective_id: "objective", version: 1,
      status: "approved", start_date: "2025-01-01", end_date: "2025-12-31",
      milestones_json: '[{"date":"2025-12-15","name":"Hito QA"}]' }],
    kpi_specs: [{ id: "kpi", cycle_id: "cycle", objective_id: "objective", version: 1,
      status: "approved", formula: "A / B * 100", denominator: "B", requires_denominator: 1,
      source: "[SIMULADO PARA PRUEBA] Ficha", baseline: "0", target: "80", frequency: "trimestral",
      responsible_member_id: "leader", direction: "higher", tolerance: "60",
      tolerance_rationale: "[SIMULADO PARA PRUEBA] Umbral" }],
    budget_entries: [{ id: "budget", cycle_id: "cycle", plan_id: "plan", version: 1,
      status: "approved", period_key: "2025-01", amount: "100", currency: "USD" }],
    approvals: [{ id: "decision", status: "approved", gate_key: "sprint7.demo.final",
      reviewer_user_id: "private-reviewer",
      rationale: "[SIMULADO PARA PRUEBA] Decisión humana" }] };
  const snapshot_json = canonicalJson(rows);
  return { id: "baseline", organization_id: "org", cycle_id: "cycle", version: 1,
    snapshot_json, snapshot_sha256: "a".repeat(64), manifest_json: canonicalJson(planningManifest(rows)),
    methodology_version: cycle.methodology_version,
    rationale: "[SIMULADO PARA PRUEBA] Aprobación de dirección", created_at: "2026-12-17 16:30:00" };
}

test("planificación enumera fuentes capturadas y omite mediciones y avance", () => {
  const b = baseline();
  const audit = { id: "audit", actor_user_id: "private-audit-actor", created_at: "2026-12-17 16:30:00" };
  const report = planningReportContents(b, audit);
  const body = report.lines.map((line) => line.text).join("\n");
  assert.match(body, /Alcance con áéíóú, ñ y flecha →/);
  assert.match(body, /Decisión humana/);
  assert.match(body, /Manifiesto de fuentes/);
  assert.match(body, /presupuesto previsto/i);
  assert.match(body, /amount \[presupuesto previsto\]: 100/);
  assert.equal(REPORT_RENDER_VERSION, "sprint10-pdf-v8");
  assert.match(body, /Auditoría de la decisión: audit/);
  assert.doesNotMatch(body, /private-org-actor|private-nested-actor|private-reviewer|private-audit-actor|_user_id/);
  assert.doesNotMatch(body, /quarterly_followups|measurement \[/);
  assert.equal(report.expectedSources.length, JSON.parse(b.manifest_json).length);
});

test("corte fija LB, revisión, fórmula congelada y decisión sin convertir propuesta en aprobación", () => {
  const b = baseline();
  const followup = { id: "followup", cycle_id: "cycle", plan_id: "plan", quarter_key: "2025-Q4",
    revision: 2, actor_user_id: "private-followup-actor", plan_version: 1, kpi_id: "kpi", kpi_version: 1,
    kpi_rule_json: JSON.stringify(JSON.parse(b.snapshot_json).kpi_specs[0]),
    measurement: "80", measured_denominator: "5", progress_note: "[SIMULADO PARA PRUEBA] 4 de 5",
    proposed_decision: "[SIMULADO PARA PRUEBA] Propuesta pendiente", provenance: "simulated",
    created_at: "2026-12-17 16:31:00" };
  const event = { id: "close", quarter_key: "2025-Q4", revision: 1, status: "closed",
    snapshot_json: canonicalJson({ followups: [followup] }), snapshot_sha256: "b".repeat(64),
    rationale: "[SIMULADO PARA PRUEBA] Confirmación de dirección", created_at: "2026-12-17 16:32:00" };
  const report = followupReportContents(event, b,
    { id: "audit-close", actor_user_id: "director", created_at: event.created_at });
  const body = report.lines.map((line) => line.text).join("\n");
  assert.match(body, /LB-1 · baseline/);
  assert.match(body, /valor final registrado 80/);
  assert.match(body, /fórmula congelada «A \/ B \* 100»/);
  assert.match(body, /measurement \[medición registrada por el líder\]: 80/);
  assert.match(body, /measured_denominator \[denominador registrado por el líder\]: 5/);
  assert.match(body, /progress_note \[avance o hito informado por el líder\]/);
  assert.match(body, /clasificación calculada en_objetivo/);
  assert.match(body, /propuesta hasta aprobación expresa/);
  assert.match(body, /Corte trimestral histórico/);
  assert.doesNotMatch(body, /private-followup-actor|_user_id/);
  assert.match(body, /no contiene revisión anual/);
  assert.doesNotMatch(body, /annual_reviews|Decisión anual aprobada/);
  assert.deepEqual(report.expectedSources, ["quarterly_followups:followup"]);
});

test("PDF multipágina es reproducible y rechaza glifos no cubiertos en vez de omitirlos", async () => {
  const b = baseline();
  const report = planningReportContents(b,
    { id: "audit", actor_user_id: "director", created_at: b.created_at });
  report.lines.push({ kind: "text", text: "[SIMULADO PARA PRUEBA] " + "Párrafo largo con ñ y tildes áéíóú. ".repeat(550) });
  const first = await renderReportPdf(report, font, b.created_at);
  const second = await renderReportPdf(report, font, b.created_at);
  assert.equal(await sha256Bytes(first), await sha256Bytes(second));
  const loaded = await PDFDocument.load(first);
  assert.equal(loaded.getPageCount() > 1, true);
  assert.equal(loaded.catalog.lookup(PDFName.of("Lang"), PDFString).decodeText(), "es-EC");
  assert.equal(loaded.catalog.lookup(PDFName.of("MarkInfo"), PDFDict)
    .lookup(PDFName.of("Marked"), PDFBool), PDFBool.True);
  const xmp = loaded.catalog.lookup(PDFName.of("Metadata"), PDFRawStream);
  assert.equal(xmp.dict.lookup(PDFName.of("Type"), PDFName).asString(), "/Metadata");
  assert.equal(xmp.dict.lookup(PDFName.of("Subtype"), PDFName).asString(), "/XML");
  const xml = new TextDecoder().decode(xmp.getContents());
  assert.match(xml, /<pdfuaid:part>1<\/pdfuaid:part>/);
  assert.match(xml, /<rdf:li xml:lang="es-EC">/);
  assert.equal(first.slice(0, 4).toString(), new Uint8Array([37, 80, 68, 70]).toString());
  const parsed = await getDocument({ data: new Uint8Array(first), useSystemFonts: false,
    disableFontFace: true }).promise;
  const firstTree = await (await parsed.getPage(1)).getStructTree();
  assert.equal(firstTree.children[0].role, "Document");
  assert.equal(firstTree.children[0].children[0].role, "H1");
  assert.ok(firstTree.children[0].children.some((item) => item.role === "H2"));
  assert.ok((await Promise.all(Array.from({ length: parsed.numPages }, async (_value, index) =>
    (await (await parsed.getPage(index + 1)).getStructTree())?.children?.length ?? 0)))
    .every((count) => count > 0));
  const pageTexts = await Promise.all(Array.from({ length: parsed.numPages }, async (_value, index) =>
    (await (await parsed.getPage(index + 1)).getTextContent()).items.map((item) => item.str).join(" ")));
  assert.ok(pageTexts.every((pageText) => pageText.includes("[SIMULADO PARA PRUEBA]")));
  const extracted = pageTexts.join(" ");
  assert.match(extracted, /Alcance con áéíóú, ñ y flecha →/);
  assert.match(extracted, /Decisión humana/);
  assert.match(extracted, /Manifiesto de fuentes/);
  assert.doesNotMatch(extracted, /quarterly_followups/);
  await assert.rejects(renderReportPdf({ ...report, lines: [{ kind: "text", text: "🧪" }] },
    font, b.created_at), /U\+1F9EA/);
});

test("la página final conserva un bloque legible del manifiesto", async () => {
  const lines = [{ kind: "title", text: "Informe de ensayo" },
    ...Array.from({ length: 42 }, (_unused, index) => ({ kind: "text",
      text: `[SIMULADO PARA PRUEBA] Línea ${index + 1} del manifiesto.` }))];
  const bytes = await renderReportPdf({ title: "Informe de ensayo", sourceId: "sample",
    sourceHash: "a".repeat(64), kind: "planning", lines,
    expectedSources: [], simulated: true }, font, "2026-12-17 16:30:00");
  const parsed = await getDocument({ data: new Uint8Array(bytes), useSystemFonts: false,
    disableFontFace: true }).promise;
  assert.equal(parsed.numPages, 2);
  const last = await parsed.getPage(parsed.numPages);
  const tree = await last.getStructTree();
  assert.ok(tree.children[0].children.length >= 16);
  assert.match((await last.getTextContent()).items.map((item) => item.str).join(" "), /Línea 42/);
});

test("auditoría del cierre debe coincidir con versiones, huella y actor nominal", () => {
  const event = { id: "close", organization_id: "org", cycle_id: "cycle", status: "closed",
    quarter_key: "2025-Q4", revision: 1, planning_baseline_id: "baseline",
    snapshot_sha256: "b".repeat(64), source_followups_json: '["followup"]',
    decided_by_user_id: "director" };
  const audit = { organization_id: "org", cycle_id: "cycle", event_type: "sprint10.followup_period.closed",
    subject_type: "followup_period", subject_id: "close", actor_user_id: "director",
    payload_json: JSON.stringify({ quarterKey: "2025-Q4", revision: 1, baselineId: "baseline",
      sourceFollowupIds: ["followup"], snapshotSha256: "b".repeat(64) }) };
  assert.equal(followupPeriodCloseRecorded(event, audit), true);
  assert.equal(followupPeriodCloseRecorded(event, { ...audit, actor_user_id: "other" }), false);
  assert.equal(followupPeriodCloseRecorded(event, { ...audit, payload_json: JSON.stringify({ ...JSON.parse(audit.payload_json), snapshotSha256: "c".repeat(64) }) }), false);
});

test("descarga R2 exige la ruta exacta de organización, ciclo, fuente y documento", () => {
  const report = { id: "document", organization_id: "org", cycle_id: "cycle",
    report_type: "planning", source_id: "baseline",
    r2_key: "reports/org/cycle/planning/baseline/document.pdf" };
  assert.equal(exportObjectKeyMatches(report), true);
  assert.equal(exportObjectKeyMatches({ ...report, r2_key: "reports/org/other/planning/baseline/document.pdf" }), false);
  assert.equal(exportObjectKeyMatches({ ...report, r2_key: "reports/org/cycle/followup/baseline/document.pdf" }), false);
  assert.equal(exportObjectKeyMatches({ ...report, r2_key: "reports/org/cycle/planning/other/document.pdf" }), false);
  assert.equal(exportObjectKeyMatches({ ...report, r2_key: "reports/org/cycle/planning/baseline/other.pdf" }), false);
});
