import test from "node:test";
import assert from "node:assert/strict";
import { fodaEvidenceForModel, resolveFodaEvidenceReferences } from "../lib/foda-ai-evidence.mts";

test("FODA sends temporary references and restores only permitted evidence IDs", () => {
  const evidence = [
    { id: "private-evidence-1", factor_id: "private-factor-f1", statement: "Acta ficticia",
      source_type: "documento", source_detail: "Ficha de ensayo", period: "2025-Q1" },
    { id: "private-evidence-2", factor_id: "private-factor-o1", statement: "Pliego ficticio",
      source_type: "documento", source_detail: "Escenario QA", period: "2025-Q2" },
  ];
  const { modelEvidence, idsByReference } = fodaEvidenceForModel(evidence,
    new Map([["private-factor-f1", "F1"], ["private-factor-o1", "O1"]]));
  assert.deepEqual(modelEvidence, [
    { ref: "E1", factor: "F1", statement: "Acta ficticia", source_type: "documento",
      source_detail: "Ficha de ensayo", period: "2025-Q1" },
    { ref: "E2", factor: "O1", statement: "Pliego ficticio", source_type: "documento",
      source_detail: "Escenario QA", period: "2025-Q2" },
  ]);
  const transmitted = JSON.stringify(modelEvidence);
  assert.doesNotMatch(transmitted, /private-evidence|private-factor/);
  assert.deepEqual(resolveFodaEvidenceReferences(["E2", "E1"], idsByReference),
    ["private-evidence-2", "private-evidence-1"]);
  assert.equal(resolveFodaEvidenceReferences(["private-evidence-1"], idsByReference), null);
  assert.equal(resolveFodaEvidenceReferences(["E1", "E1"], idsByReference), null);
  assert.equal(resolveFodaEvidenceReferences(["E3"], idsByReference), null);
  assert.equal(resolveFodaEvidenceReferences([], idsByReference), null);
  assert.throws(() => fodaEvidenceForModel(evidence,
    new Map([["private-factor-f1", "F1"]])), /inválida/);
});
