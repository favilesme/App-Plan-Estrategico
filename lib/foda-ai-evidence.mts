import type { FodaEvidence } from "./foda.ts";

type EvidenceInput = Pick<FodaEvidence, "id" | "factor_id" | "statement" |
  "source_type" | "source_detail" | "period">;

// The model needs human-readable context, not stable database identifiers.
// Keep the reference-to-ID mapping inside the Site for validation and audit.
export function fodaEvidenceForModel(evidence: EvidenceInput[],
  factorCodes: ReadonlyMap<string, string>) {
  const idsByReference = new Map<string, string>();
  const seenIds = new Set<string>();
  const modelEvidence = evidence.map((item, index) => {
    const factor = factorCodes.get(item.factor_id);
    if (!factor || seenIds.has(item.id)) throw new Error("Evidencia FODA inválida.");
    seenIds.add(item.id);
    const ref = `E${index + 1}`;
    idsByReference.set(ref, item.id);
    return { ref, factor, statement: item.statement, source_type: item.source_type,
      source_detail: item.source_detail, period: item.period };
  });
  return { modelEvidence, idsByReference };
}

export function resolveFodaEvidenceReferences(references: unknown,
  idsByReference: ReadonlyMap<string, string>): string[] | null {
  if (!Array.isArray(references) || !references.length ||
    references.some((ref) => typeof ref !== "string" || !idsByReference.has(ref)) ||
    new Set(references).size !== references.length) return null;
  return references.map((ref: string) => idsByReference.get(ref)!);
}
