import { canDecideAnnual } from "./sprint8-policy.mts";

type ReportMember = { role: string; status: string; is_leader: number | boolean;
  is_director: number | boolean };

// PDF issuance is still a QA-only capability. Match the visible owner-only
// control at the server boundary; broader client permissions need a separate decision.
export function canUseQaPdf(actorRole: string, member: ReportMember): boolean {
  return actorRole === "owner" && canDecideAnnual(member);
}
