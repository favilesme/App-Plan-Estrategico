import { sha256Bytes, type SourceRow } from "./sprint10-policy.mts";

type StoredPdf = { size: number; arrayBuffer(): Promise<ArrayBuffer> };
type PdfBucket = { get(key: string): Promise<StoredPdf | null> };

/** An idempotent issuance is successful only while the archived bytes remain verifiable. */
export async function archivedPdfAvailable(document: SourceRow, expectedSourceHash: string,
  keyMatches: (row: SourceRow) => boolean, bucket: PdfBucket): Promise<boolean> {
  if (document.source_sha256 !== expectedSourceHash || !keyMatches(document) ||
    !Number.isSafeInteger(Number(document.byte_size)) || Number(document.byte_size) <= 0 ||
    !/^[0-9a-f]{64}$/.test(String(document.pdf_sha256))) return false;
  try {
    const object = await bucket.get(String(document.r2_key));
    return !!object && object.size === Number(document.byte_size) &&
      await sha256Bytes(new Uint8Array(await object.arrayBuffer())) === document.pdf_sha256;
  } catch { return false; }
}
