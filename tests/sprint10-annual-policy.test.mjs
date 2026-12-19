import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { PDFDocument } from "pdf-lib";
import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";
import { annualCutAuditRecorded, annualObjectKeyMatches, annualSourceManifest, annualSourceSnapshot,
  annualQuarterKeys, annualReviewApprovalRecorded,
  selectAnnualCutSources } from "../lib/sprint10-annual-policy.mts";
import { annualReportContents, renderReportPdf } from "../lib/sprint10-pdf.mts";
import { canonicalJson, planningManifest, sha256 } from "../lib/sprint10-policy.mts";

const org = "org-qa", cycleId = "cycle-qa";
const cycle = { id: cycleId, organization_id: org, start_date: "2025-01-01",
  end_date: "2025-12-31" };

async function fixture() {
  const plan = { id: "plan-qa", cycle_id: cycleId, status: "approved", version: 1,
    objective_id: "objective-qa", start_date: "2025-01-01", end_date: "2025-12-31",
    milestones_json: "[]" };
  const spec = { id: "kpi-qa", cycle_id: cycleId, status: "approved", version: 1,
    objective_id: plan.objective_id, formula: "A / B * 100", denominator: "B",
    requires_denominator: 1, source: "[SIMULADO PARA PRUEBA] Ficha", baseline: "0",
    target: "80", frequency: "trimestral", responsible_member_id: "leader-qa",
    direction: "higher", tolerance: "60", tolerance_rationale: "[SIMULADO PARA PRUEBA] Ensayo" };
  const rows = { organizations: [{ id: org, name: "[SIMULADO PARA PRUEBA] Empresa" }],
    strategy_cycles: [cycle], execution_plans: [plan], kpi_specs: [spec] };
  const snapshot_json = canonicalJson(rows);
  const baseline = { id: "baseline-qa", organization_id: org, cycle_id: cycleId,
    version: 1, prior_id: null, approved_by_user_id: "director-qa",
    snapshot_json, manifest_json: canonicalJson(planningManifest(rows)),
    snapshot_sha256: await sha256(snapshot_json) };
  const audits = [{ subject_id: baseline.id, subject_type: "planning_baseline",
    event_type: "sprint10.planning_baseline.approved", organization_id: org,
    cycle_id: cycleId, actor_user_id: "director-qa",
    payload_json: JSON.stringify({ version: 1, snapshotSha256: baseline.snapshot_sha256,
      priorId: null }) }];
  const periodEvents = [];
  for (const quarterKey of ["2025-Q1", "2025-Q2", "2025-Q3", "2025-Q4"]) {
    const rule = { status: spec.status, formula: spec.formula, denominator: spec.denominator,
      requires_denominator: spec.requires_denominator, source: spec.source, baseline: spec.baseline,
      target: spec.target, frequency: spec.frequency,
      responsible_member_id: spec.responsible_member_id, direction: spec.direction,
      tolerance: spec.tolerance, tolerance_rationale: spec.tolerance_rationale };
    const followup = { id: `followup-${quarterKey}`, cycle_id: cycleId, plan_id: plan.id,
      quarter_key: quarterKey, revision: 1, plan_version: 1, kpi_id: spec.id,
      kpi_version: 1, plan_snapshot_json: canonicalJson({ end_date: plan.end_date,
        milestones_json: plan.milestones_json }), kpi_rule_json: canonicalJson(rule),
      measurement: "80", measured_denominator: "5" };
    const eventSnapshot = canonicalJson({ quarterKey, planningBaselineId: baseline.id,
      planningBaselineVersion: baseline.version, planningBaselineSha256: baseline.snapshot_sha256,
      followups: [followup] });
    const event = { id: `close-${quarterKey}`, organization_id: org, cycle_id: cycleId,
      quarter_key: quarterKey, revision: 1, status: "closed", planning_baseline_id: baseline.id,
      snapshot_json: eventSnapshot, snapshot_sha256: await sha256(eventSnapshot),
      source_followups_json: canonicalJson([followup.id]), decided_by_user_id: "director-qa",
      rationale: "[SIMULADO PARA PRUEBA] Cierre de dirección", created_at: "2026-12-17 18:00:00" };
    periodEvents.push(event);
    audits.push({ subject_id: event.id, subject_type: "followup_period",
      event_type: "sprint10.followup_period.closed", organization_id: org,
      cycle_id: cycleId, actor_user_id: "director-qa",
      payload_json: JSON.stringify({ quarterKey, revision: 1, baselineId: baseline.id,
        snapshotSha256: event.snapshot_sha256, sourceFollowupIds: [followup.id] }) });
  }
  return { organizationId: org, cycle, periodStart: "2025-01-01",
    periodEnd: "2025-12-31", periodEvents, baselines: [baseline], audits,
    annualReviews: [], observations: [] };
}

test("el corte anual exige cuatro trimestres completos consecutivos", () => {
  assert.deepEqual(annualQuarterKeys("2025-01-01", "2025-12-31"),
    ["2025-Q1", "2025-Q2", "2025-Q3", "2025-Q4"]);
  assert.deepEqual(annualQuarterKeys("2025-04-01", "2026-03-31"),
    ["2025-Q2", "2025-Q3", "2025-Q4", "2026-Q1"]);
  assert.equal(annualQuarterKeys("2025-02-01", "2026-01-31"), null);
});

test("la descarga anual exige la clave R2 exacta del documento archivado", () => {
  const document = { id: "annual-qa", organization_id: org, cycle_id: cycleId,
    period_start: "2025-01-01",
    r2_key: `reports/${org}/${cycleId}/annual/2025-01-01/annual-qa.pdf` };
  assert.equal(annualObjectKeyMatches(document), true);
  assert.equal(annualObjectKeyMatches({ ...document,
    r2_key: `reports/${org}/${cycleId}/annual/2025-01-01/otro.pdf` }), false);
  assert.equal(annualObjectKeyMatches({ ...document,
    r2_key: `reports/${org}/${cycleId}/annual/2026-01-01/annual-qa.pdf` }), false);
  assert.equal(annualObjectKeyMatches({ ...document,
    r2_key: `reports/${org}/${cycleId}/annual/2025-01-01/annual-qa.pdf/extra` }), false);
});

test("selecciona solo cierres vigentes con línea base y auditoría nominal", async () => {
  const input = await fixture();
  const result = await selectAnnualCutSources(input);
  assert.deepEqual(result.issues, []);
  assert.deepEqual(result.selection?.quarters.map((item) => item.event.id),
    input.periodEvents.map((item) => item.id));
  assert.equal(result.selection?.approvedReview, null);
  const report = annualReportContents(result.selection, "annual-source-qa", "a".repeat(64));
  const content = report.lines.map((line) => line.text).join("\n");
  assert.doesNotMatch(content, /_user_id|director-qa/);
  assert.match(content, /2025-Q1[\s\S]*2025-Q4/);
  assert.match(content, /LB-1/);
  assert.match(content, /fórmula congelada «A \/ B \* 100»/);
  assert.match(content, /No se incluye una revisión anual vigente aprobada/);
  assert.doesNotMatch(content, /annual_reviews:annual-approved/);
  assert.equal(report.simulated, true);
  assert.equal((await selectAnnualCutSources({ ...input,
    periodEvents: input.periodEvents.filter((item) => item.quarter_key !== "2025-Q2")
  })).selection, null);
  assert.equal((await selectAnnualCutSources({ ...input, audits: input.audits.slice(1) })).selection, null);
});

test("una reapertura vigente bloquea el anual sin borrar el cierre previo", async () => {
  const input = await fixture();
  const reopened = { ...input.periodEvents[2], id: "reopen-q3", revision: 2,
    prior_id: input.periodEvents[2].id, status: "reopened" };
  const result = await selectAnnualCutSources({ ...input,
    periodEvents: [...input.periodEvents, reopened] });
  assert.equal(result.selection, null);
  assert.match(result.issues.join(" "), /2025-Q3/);
  assert.equal(input.periodEvents[2].status, "closed");
});

test("el manifiesto y la auditoría anual fijan las cuatro versiones exactas", async () => {
  const { selection } = await selectAnnualCutSources(await fixture());
  assert.ok(selection);
  const source = annualSourceSnapshot(org, cycleId, selection);
  const manifest = annualSourceManifest(selection);
  assert.equal(source.quarters.length, 4);
  assert.equal(manifest.filter((item) => item.table === "planning_baselines").length, 4);
  const document = { id: "annual-archive", organization_id: org, cycle_id: cycleId,
    period_start: selection.periodStart, period_end: selection.periodEnd, revision: 1,
    prior_id: null, source_snapshot_json: canonicalJson(source),
    source_sha256: await sha256(canonicalJson(source)), pdf_sha256: "f".repeat(64),
    created_by_user_id: "director-qa", render_version: "sprint10-pdf-v3" };
  const audit = { event_type: "sprint10.annual_cut.issued", subject_type: "annual_cut_document",
    subject_id: document.id, organization_id: org, cycle_id: cycleId,
    actor_user_id: "director-qa", payload_json: JSON.stringify({
      periodStart: selection.periodStart, periodEnd: selection.periodEnd, revision: 1,
      priorId: null, sourceSha256: document.source_sha256, pdfSha256: document.pdf_sha256,
      renderVersion: document.render_version,
      quarterEventIds: selection.quarters.map((item) => item.event.id), reviewId: null }) };
  assert.equal(annualCutAuditRecorded(document, audit), true);
  assert.equal(annualCutAuditRecorded(document, { ...audit, payload_json:
    audit.payload_json.replace("close-2025-Q4", "close-unrelated") }), false);
});

test("incluye solo revisión anual aprobada, auditada y ligada a esos cierres", async () => {
  const input = await fixture();
  const ids = input.periodEvents.map((event) => `followup-${event.quarter_key}`);
  const review = { id: "annual-approved", cycle_id: cycleId, period_start: input.periodStart,
    period_end: input.periodEnd, revision: 2, prior_id: "annual-draft", status: "approved",
    source_followups_json: JSON.stringify(ids), actor_user_id: "director-qa",
    provenance: "simulated" };
  const approval = { subject_id: review.id, subject_type: "annual_review",
    event_type: "sprint8.annual.approved", cycle_id: cycleId, actor_user_id: "director-qa",
    payload_json: JSON.stringify({ periodStart: input.periodStart, periodEnd: input.periodEnd,
      revision: 2, priorId: review.prior_id, status: "approved", provenance: "simulated" }) };
  assert.equal(annualReviewApprovalRecorded(review, approval), true);
  const observations = [{ id: "observation-qa", cycle_id: cycleId, review_id: review.id,
    observation: "[SIMULADO PARA PRUEBA] Observación" }];
  const complete = { ...input, annualReviews: [review], audits: [...input.audits, approval],
    observations };
  const result = await selectAnnualCutSources(complete);
  assert.deepEqual(result.issues, []);
  assert.equal(result.selection?.approvedReview?.id, review.id);
  assert.deepEqual(result.selection?.observations, observations);
  const report = annualReportContents(result.selection, "annual-source-qa", "b".repeat(64));
  assert.match(report.lines.map((line) => line.text).join("\n"), /annual_reviews:annual-approved/);
  assert.deepEqual(report.expectedSources.filter((item) => item.startsWith("followup_period_events:")),
    input.periodEvents.map((event) => `followup_period_events:${event.id}`));
  const stale = await selectAnnualCutSources({ ...complete, annualReviews: [{ ...review,
    source_followups_json: JSON.stringify(ids.slice(0, 3)) }] });
  assert.equal(stale.selection, null);
  assert.match(stale.issues.join(" "), /Revisión anual aprobada/);
  const draftLatest = await selectAnnualCutSources({ ...complete,
    annualReviews: [review, { ...review, id: "annual-reopened", revision: 3,
      status: "draft", prior_id: review.id }] });
  assert.equal(draftLatest.selection?.approvedReview, null);
});

test("el PDF anual local muestra cuatro cierres y la marca sintética en cada página", async () => {
  const input = await fixture();
  const { selection, issues } = await selectAnnualCutSources(input);
  assert.deepEqual(issues, []);
  const report = annualReportContents(selection, "annual-source-qa", "c".repeat(64));
  const font = readFileSync(new URL("../assets/fonts/DejaVuSans.ttf", import.meta.url));
  const bytes = await renderReportPdf(report, font, "2026-12-17 18:00:00");
  assert.ok((await PDFDocument.load(bytes)).getPageCount() >= 2);
  const parsed = await getDocument({ data: new Uint8Array(bytes), useSystemFonts: false,
    disableFontFace: true }).promise;
  const pages = await Promise.all(Array.from({ length: parsed.numPages }, async (_value, index) =>
    (await (await parsed.getPage(index + 1)).getTextContent()).items.map((item) => item.str).join(" ")));
  assert.ok(pages.every((page) => page.includes("[SIMULADO PARA PRUEBA]")));
  for (const key of ["2025-Q1", "2025-Q2", "2025-Q3", "2025-Q4"])
    assert.match(pages.join(" "), new RegExp(key));
});
