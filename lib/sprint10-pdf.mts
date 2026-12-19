import { PDFArray, PDFDict, PDFDocument, PDFName, PDFNumber, PDFOperator,
  PDFOperatorNames, rgb,
  type PDFFont, type PDFPage, type PDFRef } from "pdf-lib";
import fontkit from "@pdf-lib/fontkit";
import { classifyKpi, quarterBounds } from "./sprint8-policy.mts";
import { canonicalJson, type SourceRow, type SourceRows } from "./sprint10-policy.mts";
import type { AnnualCutSelection } from "./sprint10-annual-policy.mts";

export type ReportLine = { kind: "title" | "subtitle" | "section" | "record" | "text" | "note";
  text: string };
export type ReportContents = { title: string; sourceId: string; sourceHash: string;
  kind: "planning" | "followup" | "annual"; lines: ReportLine[]; expectedSources: string[];
  simulated: boolean };

export const REPORT_RENDER_VERSION = "sprint10-pdf-v8";

const marker = "[SIMULADO PARA PRUEBA]";
const label: Record<string, string> = {
  organizations: "Empresa registrada", strategy_cycles: "Ciclo estratégico",
  project_profiles: "Proyecto y fuentes declaradas", philosophy_answers: "Respuestas de filosofía",
  philosophy_statements: "Misión y visión", value_behaviors: "Valores y conductas",
  diagnostic_inputs: "Diagnóstico", evidence_files: "Evidencias registradas",
  foda_sets: "Conjuntos FODA", foda_factors: "Factores FODA",
  foda_evidence: "Evidencia FODA", foda_validations: "Validaciones FODA",
  foda_set_snapshots: "Capturas FODA", foda_change_requests: "Solicitudes de cambio FODA",
  foda_matrix_versions: "Matrices FODA", foda_cross_scores: "Cruces FO y DA",
  foda_matrix_votes: "Votos de matriz FODA", foda_qualitative_notes: "Notas FA y DO",
  foda_vulnerabilities: "Vulnerabilidades", strategic_action_sets: "Conjuntos de acciones",
  strategic_actions: "Acciones estratégicas", strategic_action_votes: "Votos sobre acciones",
  mdep_assessments: "Evaluaciones MDEP", mdep_affinities: "Afinidades MDEP",
  mdep_affinity_drafts: "Borradores de afinidad MDEP", mdep_criteria: "Criterios MDEP",
  mdep_conditions: "Condiciones MDEP", mdep_direction_briefs: "Opciones y elección MDEP",
  mdep_votes: "Votos MDEP", strategic_objectives: "Objetivos estratégicos",
  strategic_initiatives: "Iniciativas", execution_plans: "Planes, hitos, recursos y riesgos",
  kpi_specs: "Definiciones KPI", budget_entries: "Presupuesto previsto",
  area_scorecards: "Cuadros de mando por área", module_progress: "Estados de módulos",
  approvals: "Aprobaciones y decisiones registradas", quarterly_followups: "Seguimiento",
  annual_reviews: "Revisión anual aprobada", annual_review_observations: "Observaciones de la revisión anual",
};
const planningOrder = ["organizations", "strategy_cycles", "project_profiles", "philosophy_answers",
  "philosophy_statements", "value_behaviors", "diagnostic_inputs", "evidence_files", "foda_sets",
  "foda_factors", "foda_evidence", "foda_validations", "foda_set_snapshots",
  "foda_change_requests", "foda_matrix_versions", "foda_cross_scores", "foda_matrix_votes",
  "foda_qualitative_notes", "foda_vulnerabilities", "strategic_action_sets", "strategic_actions",
  "strategic_action_votes", "mdep_assessments", "mdep_affinities", "mdep_affinity_drafts",
  "mdep_criteria", "mdep_conditions", "mdep_direction_briefs", "mdep_votes",
  "strategic_objectives", "strategic_initiatives", "execution_plans", "kpi_specs",
  "area_scorecards", "budget_entries", "module_progress", "approvals"];
const privateFields = new Set(["r2_key", "storage_key", "bucket_key", "auth_user_id",
  "openai_api_key", "api_key", "secret", "token", "created_by_member_id",
  "updated_by_member_id"]);
const privateField = (key: string) => privateFields.has(key) || /(?:^|_)user_id$/.test(key);
const metadataFields = new Set(["id", "organization_id", "cycle_id", "created_at", "updated_at",
  "version", "revision", "set_version", "matrix_version", "status"]);
const text = (value: unknown) => String(value ?? "");
const publicValue = (value: unknown): unknown => {
  if (Array.isArray(value)) return value.map(publicValue);
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(value)
    .filter(([key]) => !privateField(key)).map(([key, item]) => [key, publicValue(item)]));
  return value;
};
const fieldValue = (value: unknown): string => {
  if (value == null || value === "") return "— (sin dato registrado)";
  if (typeof value !== "string") return canonicalJson(publicValue(value));
  try { return canonicalJson(publicValue(JSON.parse(value))); } catch { return value; }
};
const rowTitle = (row: SourceRow, index: number) =>
  `Registro ${index + 1} · ${text(row.id)} · ${["version", "set_version", "matrix_version", "revision"]
    .filter((key) => row[key] != null).map((key) => `${key} ${row[key]}`).join(" · ") || "sin columna de versión"}`;

function addRows(lines: ReportLine[], table: string, rows: SourceRow[]) {
  lines.push({ kind: "section", text: `${label[table] ?? table} · ${rows.length} registro(s)` });
  if (!rows.length) { lines.push({ kind: "note", text: "Sin registros en esta familia de fuentes." }); return; }
  for (const [index, row] of rows.entries()) {
    lines.push({ kind: "record", text: rowTitle(row, index) });
    lines.push({ kind: "note", text: `Fuente: ${table} · estado: ${text(row.status || "registrado")} · fecha: ${text(row.updated_at ?? row.created_at ?? row.frozen_at ?? "sin fecha capturada")}` });
    for (const [key, value] of Object.entries(row).sort(([a], [b]) => a.localeCompare(b))) {
      if (metadataFields.has(key) || privateField(key)) continue;
      lines.push({ kind: "text", text: `${key} [${fieldKind(table, key)}]: ${fieldValue(value)}` });
    }
  }
}

function fieldKind(table: string, key: string): string {
  if (table === "budget_entries" && key === "amount") return "presupuesto previsto";
  if (table === "quarterly_followups") {
    if (key === "measurement") return "medición registrada por el líder";
    if (key === "measured_denominator") return "denominador registrado por el líder";
    if (key === "progress_note" || key === "milestone_checks_json") return "avance o hito informado por el líder";
  }
  if (table === "approvals" || /^(approved|decided|choice_)/.test(key)) return "aprobación o decisión registrada";
  if (/^(proposed_|corrective_)/.test(key) || /draft/.test(key)) return "borrador o propuesta";
  if (/^(deviations|blockers|external_changes|rationale|impact|interpretation)/.test(key)) return "interpretación o fundamento";
  return "dato o definición capturada";
}

export function planningReportContents(baseline: SourceRow, audit: SourceRow): ReportContents {
  const rows = JSON.parse(text(baseline.snapshot_json)) as SourceRows;
  const manifest = JSON.parse(text(baseline.manifest_json)) as SourceRow[];
  const organization = rows.organizations?.[0], cycle = rows.strategy_cycles?.[0];
  const lines: ReportLine[] = [
    { kind: "title", text: "Informe de Datos de Planificación" },
    { kind: "subtitle", text: `${text(organization?.name)} · ${text(cycle?.name)} · LB-${baseline.version}` },
    { kind: "note", text: `${text(organization?.name).includes(marker) ? `${marker} ` : ""}Captura de planificación aprobada nominalmente; no incluye mediciones, avance ni gasto ejecutado.` },
    { kind: "section", text: "Control de versión y aprobación" },
    { kind: "text", text: `Línea base: ${baseline.id} · versión ${baseline.version} · fecha ${baseline.created_at} UTC` },
    { kind: "text", text: `SHA-256 del snapshot: ${baseline.snapshot_sha256}` },
    { kind: "text", text: `Metodología: ${baseline.methodology_version} · ciclo: ${baseline.cycle_id}` },
    { kind: "text", text: `Decisión humana de dirección: ${baseline.rationale}` },
    { kind: "text", text: `Auditoría de la decisión: ${audit.id} · fecha ${audit.created_at} UTC. Autoría nominal verificable en la instancia.` },
  ];
  const tables = [...planningOrder, ...Object.keys(rows).filter((table) => !planningOrder.includes(table)).sort()];
  for (const table of tables) addRows(lines, table, rows[table] ?? []);
  lines.push({ kind: "section", text: `Manifiesto de fuentes · ${manifest.length} entradas` });
  for (const entry of manifest) lines.push({ kind: "text", text: `${text(entry.table)} · ${text(entry.id)} · ${text(entry.version)} · ${text(entry.status)} · ${text(entry.createdAt)}` });
  return { kind: "planning", title: "Informe de Datos de Planificación", sourceId: text(baseline.id),
    sourceHash: text(baseline.snapshot_sha256), lines,
    simulated: text(baseline.snapshot_json).includes(marker) || text(baseline.rationale).includes(marker),
    expectedSources: manifest.map((entry) => `${entry.table}:${entry.id}`) };
}

export function followupReportContents(event: SourceRow, baseline: SourceRow,
  audit: SourceRow): ReportContents {
  const snapshot = JSON.parse(text(event.snapshot_json)) as SourceRow;
  const followups = snapshot.followups as SourceRow[];
  const bounds = quarterBounds(text(event.quarter_key));
  if (!bounds) throw new Error("Período del corte inválido.");
  const lines: ReportLine[] = [
    { kind: "title", text: "Informe de Corte de Seguimiento" },
    { kind: "subtitle", text: `${text(event.quarter_key)} · revisión ${event.revision}` },
    { kind: "note", text: "Corte trimestral histórico fijado por dirección. La clasificación KPI compara el valor final registrado con la regla congelada; la fórmula textual no se ejecuta automáticamente. Este documento no contiene revisión anual." },
    { kind: "section", text: "Cierre, período y vínculo de planificación" },
    { kind: "text", text: `Período: ${bounds.start} a ${bounds.end} · cierre ${event.id} · fecha ${event.created_at} UTC` },
    { kind: "text", text: `Línea base exacta: LB-${baseline.version} · ${baseline.id} · SHA-256 ${baseline.snapshot_sha256}` },
    { kind: "text", text: `SHA-256 del snapshot de corte: ${event.snapshot_sha256}` },
    { kind: "text", text: `Decisión humana de cierre: ${event.rationale}` },
    { kind: "text", text: `Auditoría del cierre: ${audit.id} · fecha ${audit.created_at} UTC. Autoría nominal verificable en la instancia.` },
    { kind: "note", text: `${text(baseline.snapshot_json).includes(marker) ? `${marker} ` : ""}Las decisiones propuestas por líderes conservan su carácter de propuesta hasta aprobación expresa.` },
  ];
  addRows(lines, "quarterly_followups", followups);
  lines.push({ kind: "section", text: "Clasificación KPI calculada sobre valores registrados" });
  for (const row of followups) {
    const rule = JSON.parse(text(row.kpi_rule_json)) as Parameters<typeof classifyKpi>[0];
    const classification = classifyKpi(rule, text(row.measurement), text(row.measured_denominator));
    lines.push({ kind: "text", text: `Seguimiento ${row.id} · plan ${row.plan_id} · KPI ${row.kpi_id} v${row.kpi_version}: valor final registrado ${row.measurement}; denominador registrado ${fieldValue(row.measured_denominator)}; fórmula congelada «${rule.formula}»; clasificación calculada ${classification}.` });
  }
  lines.push({ kind: "section", text: "Manifiesto del corte" });
  lines.push({ kind: "text", text: `Evento ${event.id} · revisión ${event.revision} · estado ${event.status} · fuente ${event.snapshot_sha256}` });
  for (const row of followups) lines.push({ kind: "text", text: `Seguimiento ${row.id} · revisión ${row.revision} · plan ${row.plan_id} v${row.plan_version} · KPI ${row.kpi_id} v${row.kpi_version}; autoría nominal verificable por ID en la auditoría de la instancia.` });
  return { kind: "followup", title: "Informe de Corte de Seguimiento", sourceId: text(event.id),
    sourceHash: text(event.snapshot_sha256), lines,
    simulated: text(baseline.snapshot_json).includes(marker) ||
      text(event.snapshot_json).includes(marker) || text(event.rationale).includes(marker),
    expectedSources: followups.map((row) => `quarterly_followups:${row.id}`) };
}

// The caller must first run selectAnnualCutSources and issue an immutable
// annual event. This assembler alone does not authorize or archive a PDF.
export function annualReportContents(selection: AnnualCutSelection,
  sourceId: string, sourceHash: string): ReportContents {
  const lines: ReportLine[] = [
    { kind: "title", text: "Informe de Corte de Seguimiento · anual" },
    { kind: "subtitle", text: `${selection.periodStart} a ${selection.periodEnd} · cuatro trimestres cerrados` },
    { kind: "note", text: "Cada trimestre conserva su propia línea base, versiones de seguimiento y regla KPI. El valor final fue registrado por el líder; la fórmula textual no se ejecuta automáticamente. No se atribuye gasto ejecutado." },
    { kind: "section", text: "Control del corte anual" },
    { kind: "text", text: `Fuente anual: ${sourceId} · SHA-256 ${sourceHash}` },
  ];
  const expectedSources: string[] = [];
  for (const { quarterKey, event, baseline } of selection.quarters) {
    const snapshot = JSON.parse(text(event.snapshot_json)) as SourceRow;
    const followups = snapshot.followups as SourceRow[];
    lines.push({ kind: "section", text: `${quarterKey} · cierre v${event.revision}` });
    lines.push({ kind: "text", text: `Evento ${event.id} · SHA-256 ${event.snapshot_sha256} · fecha ${event.created_at} UTC · decisión de dirección: ${event.rationale}` });
    lines.push({ kind: "text", text: `Planificación exacta LB-${baseline.version} · ${baseline.id} · SHA-256 ${baseline.snapshot_sha256}` });
    addRows(lines, "quarterly_followups", followups);
    for (const row of followups) {
      const rule = JSON.parse(text(row.kpi_rule_json)) as Parameters<typeof classifyKpi>[0];
      lines.push({ kind: "text", text: `KPI ${row.kpi_id} v${row.kpi_version} · seguimiento ${row.id} v${row.revision}: valor final registrado ${row.measurement}; denominador registrado ${fieldValue(row.measured_denominator)}; fórmula congelada «${rule.formula}»; clasificación calculada ${classifyKpi(rule, text(row.measurement), text(row.measured_denominator))}.` });
      expectedSources.push(`quarterly_followups:${row.id}`);
    }
    expectedSources.push(`followup_period_events:${event.id}`, `planning_baselines:${baseline.id}`);
  }
  lines.push({ kind: "section", text: "Revisión anual de dirección" });
  if (selection.approvedReview) {
    lines.push({ kind: "note", text: "Se incluye la revisión vigente aprobada y auditada, vinculada exactamente a los seguimientos de los cuatro cierres. Las observaciones conservan autoría propia." });
    addRows(lines, "annual_reviews", [selection.approvedReview]);
    addRows(lines, "annual_review_observations", selection.observations);
    expectedSources.push(`annual_reviews:${selection.approvedReview.id}`,
      ...selection.observations.map((row) => `annual_review_observations:${row.id}`));
  } else lines.push({ kind: "note", text: "No se incluye una revisión anual vigente aprobada vinculada a estos cuatro cierres." });
  lines.push({ kind: "section", text: "Manifiesto de fuentes del corte anual" });
  for (const source of expectedSources) lines.push({ kind: "text", text: source });
  const simulated = selection.quarters.some(({ event, baseline }) =>
    text(event.snapshot_json).includes(marker) || text(event.rationale).includes(marker) ||
    text(baseline.snapshot_json).includes(marker)) ||
    text(selection.approvedReview?.summary).includes(marker);
  return { kind: "annual", title: "Informe de Corte de Seguimiento · anual",
    sourceId, sourceHash, lines, expectedSources, simulated };
}

function assertSupportedGlyphs(lines: ReportLine[], fontBytes: Uint8Array) {
  const font = fontkit.create(fontBytes) as { hasGlyphForCodePoint: (code: number) => boolean };
  for (const line of lines) for (const char of line.text) {
    const code = char.codePointAt(0)!;
    if (code < 32 && char !== "\n" && char !== "\t" || !font.hasGlyphForCodePoint(code))
      throw new Error(`La fuente PDF no contiene el carácter U+${code.toString(16).toUpperCase().padStart(4, "0")}.`);
  }
}

function wrapped(textValue: string, font: PDFFont, size: number, width: number): string[] {
  const output: string[] = [];
  for (const paragraph of textValue.replace(/\t/g, "    ").split(/\r?\n/)) {
    if (!paragraph) { output.push(""); continue; }
    let line = "";
    for (const word of paragraph.split(/\s+/)) {
      const candidate = line ? `${line} ${word}` : word;
      if (font.widthOfTextAtSize(candidate, size) <= width) { line = candidate; continue; }
      if (line) { output.push(line); line = ""; }
      let lineWidth = 0;
      for (const char of word) {
        const charWidth = font.widthOfTextAtSize(char, size);
        if (lineWidth + charWidth > width && line) { output.push(line); line = ""; lineWidth = 0; }
        line += char;
        lineWidth += charWidth;
      }
    }
    output.push(line);
  }
  return output;
}

export async function renderReportPdf(contents: ReportContents, fontBytes: Uint8Array,
  createdAt: string): Promise<Uint8Array> {
  assertSupportedGlyphs(contents.lines, fontBytes);
  const pdf = await PDFDocument.create();
  pdf.registerFontkit(fontkit);
  const font = await pdf.embedFont(fontBytes, { subset: true });
  pdf.setTitle(contents.title);
  pdf.setLanguage("es-EC");
  pdf.catalog.getOrCreateViewerPreferences().setDisplayDocTitle(true);
  pdf.setSubject(`${contents.kind}:${contents.sourceId}:${contents.sourceHash}`);
  pdf.setCreator("Anima Praxis · App Plan Estratégico");
  pdf.setProducer("Anima Praxis · App Plan Estratégico");
  const date = new Date(createdAt.endsWith("Z") ? createdAt : `${createdAt.replace(" ", "T")}Z`);
  if (Number.isNaN(date.getTime())) throw new Error("Fecha de fuente inválida.");
  pdf.setCreationDate(date); pdf.setModificationDate(date);
  // PDF/UA requires a catalog XMP Metadata stream. Match its dc:title to the
  // document Info title so assistive technology receives one consistent name.
  const escapedTitle = contents.title.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;",
  })[character]!);
  const xmp = `<?xpacket begin="" id="W5M0MpCehiHzreSzNTczkc9d"?>\n` +
    `<x:xmpmeta xmlns:x="adobe:ns:meta/"><rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">` +
    `<rdf:Description rdf:about="" xmlns:dc="http://purl.org/dc/elements/1.1/" ` +
    `xmlns:pdfuaid="http://www.aiim.org/pdfua/ns/id/">` +
    `<dc:title><rdf:Alt><rdf:li xml:lang="x-default">${escapedTitle}</rdf:li>` +
    `<rdf:li xml:lang="es-EC">${escapedTitle}</rdf:li></rdf:Alt></dc:title>` +
    `<pdfuaid:part>1</pdfuaid:part></rdf:Description></rdf:RDF></x:xmpmeta>\n` +
    `<?xpacket end="w"?>`;
  const metadata = pdf.context.stream(new TextEncoder().encode(xmp), {
    Type: PDFName.of("Metadata"), Subtype: PDFName.of("XML"),
  });
  pdf.catalog.set(PDFName.of("Metadata"), pdf.context.register(metadata));
  const pageWidth = 595.28, pageHeight = 841.89, margin = 42, bottom = 58;
  const pageTop = pageHeight - margin;
  const blocks = contents.lines.map((line) => {
    const size = line.kind === "title" ? 20 : line.kind === "subtitle" ? 13 :
      line.kind === "section" ? 12 : line.kind === "record" ? 11 :
        line.kind === "note" ? 10 : 10.5;
    return { line, size,
      height: line.kind === "section" ? 17 : line.kind === "title" ? 27 : size * 1.45,
      topSpace: line.kind === "section" ? 14 : line.kind === "record" ? 7 : 2,
      paragraphs: wrapped(line.text, font, size, pageWidth - margin * 2) };
  });
  // Simulate the same geometry as the renderer. If the final page would
  // contain fewer than sixteen fragments, move complete preceding lines to it.
  // Keep the page count fixed so a layout adjustment cannot create a blank page.
  const paginate = (breakBefore?: number) => {
    let position = pageTop;
    const counts = [0], lineIndices: number[][] = [[]];
    const next = () => { counts.push(0); lineIndices.push([]); position = pageTop; };
    blocks.forEach(({ line, height, topSpace, paragraphs }, index) => {
      if (index === breakBefore && position < pageTop) next();
      if (position - topSpace - height * Math.min(paragraphs.length, 2) -
        (line.kind === "section" ? 18 : 0) < bottom) next();
      position -= topSpace;
      for (const fragment of paragraphs) {
        if (position - height < bottom) next();
        if (fragment) {
          const last = counts.length - 1;
          counts[last]++;
          if (lineIndices[last].at(-1) !== index) lineIndices[last].push(index);
        }
        position -= height;
      }
    });
    return { counts, lineIndices };
  };
  const initial = paginate();
  let balanceBefore: number | undefined;
  const minimumFinalFragments = 16;
  if (initial.counts.length > 1 && initial.counts.at(-1)! < minimumFinalFragments) {
    const previousLines = initial.lineIndices.at(-2)!;
    for (const index of previousLines.slice(-20).reverse()) {
      const candidate = paginate(index);
      if (candidate.counts.length === initial.counts.length &&
        candidate.counts.at(-1)! >= minimumFinalFragments &&
        candidate.counts.at(-2)! >= minimumFinalFragments) {
        balanceBefore = index;
        break;
      }
    }
  }
  const name = (value: string) => PDFName.of(value);
  const root = pdf.context.obj({ Type: name("StructTreeRoot") }) as PDFDict;
  const rootRef = pdf.context.register(root);
  const documentKids = pdf.context.obj([]) as PDFArray;
  const documentElement = pdf.context.obj({ Type: name("StructElem"), S: name("Document"),
    P: rootRef, K: documentKids }) as PDFDict;
  const documentRef = pdf.context.register(documentElement);
  root.set(name("K"), documentRef);
  const parentNums = pdf.context.obj([]) as PDFArray;
  const pageParents = new Map<PDFPage, PDFArray>();
  const addPage = () => {
    const result = pdf.addPage([pageWidth, pageHeight]);
    const index = pageParents.size;
    const parents = pdf.context.obj([]) as PDFArray;
    result.node.set(name("StructParents"), PDFNumber.of(index));
    result.node.set(name("Tabs"), name("S"));
    pageParents.set(result, parents);
    parentNums.push(PDFNumber.of(index));
    parentNums.push(pdf.context.register(parents));
    return result;
  };
  let page: PDFPage = addPage();
  let y = pageTop;
  const nextPage = () => { page = addPage(); y = pageTop; };
  for (const [index, { line, size, height, topSpace, paragraphs }] of blocks.entries()) {
    if (index === balanceBefore && y < pageTop) nextPage();
    // Reserve one body line after a section heading so it is not orphaned.
    if (y - topSpace - height * Math.min(paragraphs.length, 2) -
      (line.kind === "section" ? 18 : 0) < bottom) nextPage();
    y -= topSpace;
    let elementRef: PDFRef | null = null;
    let elementKids: PDFArray | null = null;
    for (const fragment of paragraphs) {
      if (y - height < bottom) nextPage();
      if (!fragment) { y -= height; continue; }
      if (!elementRef) {
        const role = line.kind === "title" ? "H1" : line.kind === "section" ? "H2" : "P";
        elementKids = pdf.context.obj([]) as PDFArray;
        const element = pdf.context.obj({ Type: name("StructElem"), S: name(role),
          P: documentRef, K: elementKids }) as PDFDict;
        elementRef = pdf.context.register(element);
        documentKids.push(elementRef);
      }
      const parents = pageParents.get(page)!;
      const mcid = parents.size();
      const mcr = pdf.context.obj({ Type: name("MCR"), Pg: page.ref,
        MCID: PDFNumber.of(mcid) }) as PDFDict;
      elementKids!.push(mcr);
      parents.push(elementRef);
      page.pushOperators(PDFOperator.of(PDFOperatorNames.BeginMarkedContentSequence, [name(line.kind === "title" ? "H1" :
        line.kind === "section" ? "H2" : "P"),
        `<< /MCID ${mcid} >>`]));
      page.drawText(fragment, { x: margin, y, size, font,
        color: line.kind === "note" ? rgb(0.33, 0.38, 0.43) : rgb(0.09, 0.15, 0.24) });
      page.pushOperators(PDFOperator.of(PDFOperatorNames.EndMarkedContent));
      y -= height;
    }
  }
  const parentTree = pdf.context.obj({ Nums: parentNums }) as PDFDict;
  root.set(name("ParentTree"), pdf.context.register(parentTree));
  root.set(name("ParentTreeNextKey"), PDFNumber.of(pageParents.size));
  pdf.catalog.set(name("StructTreeRoot"), rootRef);
  pdf.catalog.set(name("MarkInfo"), pdf.context.obj({ Marked: true }));
  const pages = pdf.getPages();
  pages.forEach((item, index) => {
    item.pushOperators(PDFOperator.of(PDFOperatorNames.BeginMarkedContent, [name("Artifact")]));
    item.drawLine({ start: { x: margin, y: 40 }, end: { x: pageWidth - margin, y: 40 },
      color: rgb(0.75, 0.76, 0.78), thickness: 0.5 });
    item.drawText(`${contents.simulated ? `${marker} · ` : ""}Anima Praxis · ${contents.kind === "planning" ? "Planificación" : contents.kind === "annual" ? "Seguimiento anual" : "Seguimiento"} · ${index + 1}/${pages.length}`, {
      x: margin, y: 26, size: 8, font, color: rgb(0.35, 0.39, 0.45) });
    item.pushOperators(PDFOperator.of(PDFOperatorNames.EndMarkedContent));
  });
  const bytes = await pdf.save({ useObjectStreams: false });
  if (bytes.byteLength > 8_000_000) throw new Error("El PDF supera el tamaño máximo admitido.");
  return bytes;
}
