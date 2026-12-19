import { getD1 } from "@/db";
import { getActor } from "@/lib/authz";
import { canUseQaPdf } from "./sprint10-report-access.mts";

export async function reportDirector() {
  const actor = await getActor();
  if (!actor?.organizationId || !actor.memberId) return null;
  const db = getD1();
  const member = await db.prepare("SELECT role, status, is_leader, is_director, auth_user_id FROM members WHERE id = ? AND organization_id = ?")
    .bind(actor.memberId, actor.organizationId).first<{ role: string; status: string;
      is_leader: number; is_director: number; auth_user_id: string | null }>();
  if (!member || member.auth_user_id !== actor.user.userId || !canUseQaPdf(actor.role, member)) return null;
  return { actor, db };
}
