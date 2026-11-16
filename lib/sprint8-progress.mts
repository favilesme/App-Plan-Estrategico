export function sprint8ModuleProgress(input: {
  planIds: string[];
  quarterKey: string;
  followups: { plan_id: string; quarter_key: string }[];
  reviews: { period_start: string; revision: number; status: string }[];
}) {
  const validPlans = new Set(input.planIds);
  const recorded = new Set(input.followups.filter((row) => row.quarter_key === input.quarterKey && validPlans.has(row.plan_id))
    .map((row) => row.plan_id));
  const followupPercent = validPlans.size ? Math.round(recorded.size * 100 / validPlans.size) : 0;
  const currentReview = [...input.reviews].sort((a, b) => b.period_start.localeCompare(a.period_start) || b.revision - a.revision)[0];
  return {
    followup: { module_slug: "seguimiento", status: recorded.size ? "in_progress" : "available", percent: followupPercent,
      summary: `${recorded.size}/${validPlans.size} fichas registradas en ${input.quarterKey}` },
    review: { module_slug: "revision", status: currentReview?.status === "approved" ? "approved" : currentReview ? "in_progress" : "available",
      percent: currentReview?.status === "approved" ? 100 : currentReview ? 50 : 0,
      summary: currentReview ? `Ventana ${currentReview.period_start} · v${currentReview.revision} ${currentReview.status}` : "Sin revisión anual registrada" },
  };
}
