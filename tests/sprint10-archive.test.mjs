import test from "node:test";
import assert from "node:assert/strict";
import { archivedPdfAvailable } from "../lib/sprint10-archive.mts";
import { exportObjectKeyMatches, sha256Bytes } from "../lib/sprint10-policy.mts";

test("el reintento solo anuncia un PDF archivado con fuente, ruta y bytes intactos", async () => {
  const bytes = new TextEncoder().encode("[SIMULADO PARA PRUEBA] archivo PDF de ensayo");
  const hash = await sha256Bytes(bytes);
  const document = { id: "doc", organization_id: "org", cycle_id: "cycle",
    report_type: "planning", source_id: "base", source_sha256: "a".repeat(64),
    r2_key: "reports/org/cycle/planning/base/doc.pdf", byte_size: bytes.byteLength,
    pdf_sha256: hash };
  const bucket = { get: async () => ({ size: bytes.byteLength,
    arrayBuffer: async () => bytes.buffer }) };
  assert.equal(await archivedPdfAvailable(document, document.source_sha256,
    exportObjectKeyMatches, bucket), true);
  assert.equal(await archivedPdfAvailable(document, "b".repeat(64),
    exportObjectKeyMatches, bucket), false);
  assert.equal(await archivedPdfAvailable({ ...document, r2_key: "reports/org/other.pdf" },
    document.source_sha256, exportObjectKeyMatches, bucket), false);
  assert.equal(await archivedPdfAvailable(document, document.source_sha256,
    exportObjectKeyMatches, { get: async () => null }), false);
  assert.equal(await archivedPdfAvailable(document, document.source_sha256,
    exportObjectKeyMatches, { get: async () => ({ size: bytes.byteLength,
      arrayBuffer: async () => new TextEncoder().encode("contenido cambiado de igual tamaño").buffer }) }), false);
  assert.equal(await archivedPdfAvailable(document, document.source_sha256,
    exportObjectKeyMatches, { get: async () => { throw new Error("R2 temporalmente indisponible"); } }), false);
});
