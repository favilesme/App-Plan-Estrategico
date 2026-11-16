import { test } from "node:test";
import { strict as assert } from "node:assert";
import { sprint8ModuleProgress } from "../lib/sprint8-progress.mts";

test("la portada distingue disponibilidad, cobertura y decisión anual", () => {
  const base = { planIds: ["a", "b"], quarterKey: "2026-Q4", followups: [], reviews: [] };
  const empty = sprint8ModuleProgress(base);
  assert.equal(empty.followup.status, "available");
  assert.equal(empty.review.status, "available");
  const partial = sprint8ModuleProgress({ ...base, followups: [{ plan_id: "a", quarter_key: "2026-Q4" },
    { plan_id: "a", quarter_key: "2026-Q4" }, { plan_id: "b", quarter_key: "2027-Q1" }],
    reviews: [{ period_start: "2026-10-01", revision: 1, status: "draft" }] });
  assert.equal(partial.followup.percent, 50);
  assert.equal(partial.review.percent, 50);
  const reopened = sprint8ModuleProgress({ ...base, reviews: [{ period_start: "2026-10-01", revision: 1, status: "approved" },
    { period_start: "2026-10-01", revision: 2, status: "draft" }] });
  assert.equal(reopened.review.status, "in_progress");
});
