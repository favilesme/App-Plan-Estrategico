import fontDataUrl from "@/assets/fonts/DejaVuSans.ttf?url&inline";

let cached: Uint8Array | null = null;

export function reportFontBytes(): Uint8Array {
  if (cached) return cached;
  const match = /^data:font\/ttf;base64,(.*)$/.exec(fontDataUrl) ??
    /^data:application\/octet-stream;base64,(.*)$/.exec(fontDataUrl);
  if (!match) throw new Error("La fuente PDF no quedó incorporada al servidor.");
  cached = Uint8Array.from(atob(match[1]), (character) => character.charCodeAt(0));
  return cached;
}
