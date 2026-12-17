import type { ReportLine } from "./sprint9-policy.mts";

const gateNames: Record<string, string> = {
  "diagnostic.review": "Revisión del diagnóstico",
  "foda.doubt": "Consulta metodológica FODA",
  "foda.matrix": "Matriz FODA cuantitativa",
  "philosophy.mission": "Misión",
  "philosophy.value": "Valor institucional",
  "philosophy.values": "Valores institucionales",
  "philosophy.vision": "Visión",
  "porter.mdep": "Dirección competitiva MDEP",
  "sprint6.initiatives.final": "Iniciativas · decisión final",
  "sprint6.initiatives.review": "Iniciativas · revisión metodológica",
  "sprint6.initiatives.vote": "Iniciativas · validación del equipo",
  "sprint6.objectives.final": "Objetivos · decisión final",
  "sprint6.objectives.review": "Objetivos · revisión metodológica",
  "sprint6.objectives.vote": "Objetivos · validación del equipo",
  "sprint7.demo.final": "Plan, KPI y presupuesto · decisión final de demostración",
  "sprint7.demo.review": "Plan, KPI y presupuesto · revisión de demostración",
  "sprint7.demo.vote": "Plan, KPI y presupuesto · validación de demostración",
  "strategy.actions": "Acciones estratégicas",
};

const stateNames: Record<string, string> = {
  approved: "Aprobado",
  changes_requested: "Cambios solicitados",
  validated: "Validado",
};

export type PresentedLine = { label: string; value: string; technicalDetail: string | null };

export function presentGovernanceLine(item: ReportLine): PresentedLine {
  const gate = /^Puerta (.+) · ([^·]+)$/.exec(item.label);
  if (gate) {
    const [, key, state] = gate;
    const value = /^Asunto ([\s\S]*?) · fundamento: ([\s\S]*?) · fuentes declaradas: ([\s\S]*)$/.exec(item.value);
    return {
      label: `${gateNames[key] ?? key} · ${stateNames[state] ?? state}`,
      value: value ? `Fundamento: ${value[2]}` : item.value,
      technicalDetail: value ? `Puerta: ${key} · Estado original: ${state} · Asunto: ${value[1]} · Fuentes declaradas: ${value[3]}` : null,
    };
  }
  const moduleMatch = /^Módulo (.+) · ([^·]+)$/.exec(item.label);
  if (moduleMatch) return { label: `Estado de ${moduleMatch[1].replaceAll("-", " ")} · ${stateNames[moduleMatch[2]] ?? moduleMatch[2]}`,
    value: item.value, technicalDetail: `Módulo: ${moduleMatch[1]} · Estado original: ${moduleMatch[2]}` };
  return { label: item.label, value: item.value, technicalDetail: null };
}
