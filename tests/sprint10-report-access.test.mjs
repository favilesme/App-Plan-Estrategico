import test from "node:test";
import assert from "node:assert/strict";
import { canUseQaPdf } from "../lib/sprint10-report-access.mts";

const director = { role: "owner", status: "active", is_leader: 1, is_director: 1 };

test("la puerta PDF QA exige propietario nominal y dirección activa", () => {
  assert.equal(canUseQaPdf("owner", director), true);
  assert.equal(canUseQaPdf("admin", { ...director, role: "admin" }), false);
  assert.equal(canUseQaPdf("leader", { ...director, role: "leader" }), false);
  assert.equal(canUseQaPdf("consultant", { ...director, role: "consultant" }), false);
  assert.equal(canUseQaPdf("owner", { ...director, status: "inactive" }), false);
  assert.equal(canUseQaPdf("owner", { ...director, is_director: 0 }), false);
  assert.equal(canUseQaPdf("owner", { ...director, is_leader: 0 }), false);
});
