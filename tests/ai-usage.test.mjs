import assert from "node:assert/strict";
import test from "node:test";
import { responseTokenUsage } from "../lib/ai-usage.mts";

test("records only complete Responses token counts", () => {
  assert.deepEqual(responseTokenUsage({ usage: { input_tokens: 120, output_tokens: 30, total_tokens: 150 } }),
    { inputTokens: 120, outputTokens: 30, totalTokens: 150 });
  assert.equal(responseTokenUsage({}), null);
  assert.equal(responseTokenUsage({ usage: { input_tokens: 120, output_tokens: 30 } }), null);
  assert.equal(responseTokenUsage({ usage: { input_tokens: 120, output_tokens: 30, total_tokens: 149 } }), null);
  assert.equal(responseTokenUsage({ usage: { input_tokens: -1, output_tokens: 30, total_tokens: 29 } }), null);
  assert.equal(responseTokenUsage({ usage: { input_tokens: "120", output_tokens: 30, total_tokens: 150 } }), null);
});
