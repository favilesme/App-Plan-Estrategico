import test from "node:test";
import assert from "node:assert/strict";
import { presentGovernanceLine } from "../lib/sprint9-presentation.mts";

test("la puerta histórica se lee sin UUID visibles y conserva el detalle original", () => {
  const original = {
    label: "Puerta sprint6.objectives.final · approved",
    value: 'Asunto ciclo-1:objetivos:o-1:v1 · fundamento: Aprobado por gerencia. · fuentes declaradas: ["o-1:v1"]',
  };
  const shown = presentGovernanceLine(original);
  assert.equal(shown.label, "Objetivos · decisión final · Aprobado");
  assert.equal(shown.value, "Fundamento: Aprobado por gerencia.");
  assert.match(shown.technicalDetail, /ciclo-1:objetivos:o-1:v1/);
  assert.match(shown.technicalDetail, /\["o-1:v1"\]/);
  assert.equal(original.value.startsWith("Asunto"), true);
});

test("la aprobación de demostración y la solicitud de cambios no se confunden", () => {
  const demo = presentGovernanceLine({ label: "Puerta sprint7.demo.review · approved",
    value: "Asunto piloto:v1 · fundamento: Solo demostración · fuentes declaradas: []" });
  const changes = presentGovernanceLine({ label: "Puerta diagnostic.review · changes_requested",
    value: "Asunto diagnóstico:v1 · fundamento: Revisar fuentes · fuentes declaradas: []" });
  assert.match(demo.label, /demostración/i);
  assert.match(changes.label, /Cambios solicitados/);
  assert.equal(changes.value, "Fundamento: Revisar fuentes");
});
