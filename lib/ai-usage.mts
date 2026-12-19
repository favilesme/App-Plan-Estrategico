export type AiTokenUsage = { inputTokens: number; outputTokens: number; totalTokens: number };

// Usage is optional in Responses. Never infer token counts or a monetary charge.
export function responseTokenUsage(value: unknown): AiTokenUsage | null {
  if (!value || typeof value !== "object") return null;
  const usage = (value as { usage?: unknown }).usage;
  if (!usage || typeof usage !== "object") return null;
  const { input_tokens: inputTokens, output_tokens: outputTokens,
    total_tokens: totalTokens } = usage as Record<string, unknown>;
  if (![inputTokens, outputTokens, totalTokens].every((token) =>
    typeof token === "number" && Number.isSafeInteger(token) && token >= 0) ||
    totalTokens !== (inputTokens as number) + (outputTokens as number)) return null;
  return { inputTokens: inputTokens as number, outputTokens: outputTokens as number,
    totalTokens: totalTokens as number };
}
