"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getD1 } from "@/db";
import { getActor } from "@/lib/authz";
import { getCurrentCycle } from "@/lib/workspace";
import {
  diagnosticSubject, getDiagnosticInputs, getPhilosophyAnswers, getPhilosophyStatements,
  getProjectProfile, getValueBehaviors, getValueReviewRecords, isHighLevelMember, latestApproval,
  philosophyQuestions, statementSubject,
} from "@/lib/sprint2";
import { METHODOLOGY_VERSION } from "@/lib/methodology";
import { philosophyStatementWriteSql } from "@/lib/sprint2-statement-write.mts";
import { diagnosticReviewSql, statementReviewSql, valueReviewSql } from "@/lib/sprint2-review-write.mts";
import { dependentStatementBumpSql, projectProfileChanged, projectProfileFingerprint, projectProfileInsertSql, projectProfileRevisionSql, projectProfileUpdateSql } from "@/lib/sprint2-profile-write.mts";
import { resolveValueReview, valueReviewSubject } from "@/lib/value-review";

const clean = (form: FormData, key: string) => String(form.get(key) ?? "").trim();
const allowedAreas = ["operativa", "comercial", "financiera"];
const allowedClasses = ["dato", "supuesto", "falta"];
const allowedSources = ["documento", "entrevista", "reporte_empresa", "otra", "sin_fuente"];

async function context(returnTo: string) {
  const actor = await getActor();
  if (!actor?.organizationId) redirect(`${returnTo}?error=permission`);
  const cycle = await getCurrentCycle(actor.organizationId);
  if (!cycle) redirect(`${returnTo}?error=cycle`);
  return { actor, cycle, db: getD1() };
}

function auditChangedStatement(db: D1Database, organizationId: string, cycleId: string, actor: NonNullable<Awaited<ReturnType<typeof getActor>>>, eventType: string, subjectType: string, subjectId: string, payload: unknown) {
  return db.prepare("INSERT INTO audit_events (id, organization_id, cycle_id, actor_user_id, actor_email, event_type, subject_type, subject_id, payload_json) SELECT ?, ?, ?, ?, ?, ?, ?, ?, ? WHERE changes() = 1")
    .bind(crypto.randomUUID(), organizationId, cycleId, actor.user.userId, actor.user.email.toLowerCase(), eventType, subjectType, subjectId, JSON.stringify(payload));
}

async function updateProfileProgress(cycleId: string, actorUserId: string) {
  const [profile, answers, statements, values, valueReviews] = await Promise.all([
    getProjectProfile(cycleId), getPhilosophyAnswers(cycleId), getPhilosophyStatements(cycleId), getValueBehaviors(cycleId), getValueReviewRecords(cycleId),
  ]);
  let approvedStatements = 0;
  for (const item of statements) {
    if ((await latestApproval(cycleId, `philosophy.${item.kind}`, statementSubject(item)))?.status === "approved") approvedStatements++;
  }
  const valuesApproved = values.length > 0 && statements.length === 2 && approvedStatements === 2 &&
    values.every((item) => resolveValueReview(item, statements, valueReviews)?.record.status === "approved");
  const profileComplete = Boolean(profile?.scope && profile.calendar_notes && profile.primary_sources && profile.secondary_sources);
  const answered = philosophyQuestions.filter((question) => answers.some((item) => item.question_key === question.key && item.answer)).length;
  const done = answered + approvedStatements + Number(valuesApproved) + Number(profileComplete);
  const percent = Math.round(done * 100 / 14);
  const status = done === 14 ? "approved" : "in_progress";
  const summary = `${answered}/10 respuestas · ${approvedStatements}/2 enunciados aprobados · valores ${valuesApproved ? "aprobados" : "pendientes"}`;
  await getD1().prepare("INSERT INTO module_progress (id, cycle_id, module_slug, status, percent, summary, updated_by_user_id) VALUES (?, ?, 'organizacion', ?, ?, ?, ?) ON CONFLICT(cycle_id, module_slug) DO UPDATE SET status = excluded.status, percent = excluded.percent, summary = excluded.summary, updated_by_user_id = excluded.updated_by_user_id, updated_at = CURRENT_TIMESTAMP")
    .bind(crypto.randomUUID(), cycleId, status, percent, summary, actorUserId).run();
}

async function updateDiagnosticProgress(cycleId: string, actorUserId: string) {
  const items = await getDiagnosticInputs(cycleId);
  const areas = allowedAreas.filter((area) => items.some((item) => item.area === area));
  const approved = areas.length === 3 && (await latestApproval(cycleId, "diagnostic.review", diagnosticSubject(items)))?.status === "approved";
  const percent = Math.round((areas.length + Number(approved)) * 25);
  const summary = `${areas.length}/3 ámbitos registrados · ${approved ? "revisado por consultor" : "revisión pendiente"}`;
  await getD1().prepare("INSERT INTO module_progress (id, cycle_id, module_slug, status, percent, summary, updated_by_user_id) VALUES (?, ?, 'diagnostico', ?, ?, ?, ?) ON CONFLICT(cycle_id, module_slug) DO UPDATE SET status = excluded.status, percent = excluded.percent, summary = excluded.summary, updated_by_user_id = excluded.updated_by_user_id, updated_at = CURRENT_TIMESTAMP")
    .bind(crypto.randomUUID(), cycleId, approved ? "approved" : "in_progress", percent, summary, actorUserId).run();
}

function refresh() {
  revalidatePath("/");
  revalidatePath("/organizacion");
  revalidatePath("/organizacion/filosofia");
  revalidatePath("/diagnostico");
}

export async function saveProjectProfile(form: FormData) {
  const { actor, cycle, db } = await context("/organizacion");
  if (!["owner", "consultant"].includes(actor.role)) redirect("/organizacion?error=permission");
  const scope = clean(form, "scope"), calendar = clean(form, "calendar_notes");
  const primary = clean(form, "primary_sources"), secondary = clean(form, "secondary_sources");
  if ([scope, calendar, primary, secondary].some((text) => text.length > 3000)) redirect("/organizacion?error=invalid");
  const expectedProfile = clean(form, "expected_profile");
  if (!/^[a-f0-9]{64}$/.test(expectedProfile)) redirect("/organizacion?error=stale");
  const previous = await getProjectProfile(cycle.id);
  const revisionId = previous ? (await db.prepare(projectProfileRevisionSql).bind(cycle.id, previous.id).first<{ id: string }>())?.id ?? null : null;
  if (expectedProfile !== await projectProfileFingerprint(previous, revisionId)) redirect("/organizacion?error=stale");
  if (previous && !projectProfileChanged(previous, { scope, calendar_notes: calendar, primary_sources: primary, secondary_sources: secondary })) redirect("/organizacion?saved=1");
  const id = previous?.id ?? crypto.randomUUID();
  const auditId = crypto.randomUUID();
  const write = previous
    ? db.prepare(projectProfileUpdateSql).bind(scope, calendar, primary, secondary, actor.user.userId,
      id, cycle.id, previous.scope, previous.calendar_notes, previous.primary_sources, previous.secondary_sources,
      cycle.id, id, revisionId ?? "")
    : db.prepare(projectProfileInsertSql).bind(id, cycle.id, scope, calendar, primary, secondary, actor.user.userId);
  const writes = [write,
    db.prepare("INSERT INTO audit_events (id, organization_id, cycle_id, actor_user_id, actor_email, event_type, subject_type, subject_id, payload_json) SELECT ?, ?, ?, ?, ?, ?, ?, ?, ? WHERE changes() = 1")
      .bind(auditId, actor.organizationId!, cycle.id, actor.user.userId, actor.user.email.toLowerCase(), "profile.saved", "project_profile", id,
        JSON.stringify({ previous, current: { scope, calendar, primary, secondary } })),
  ];
  if (previous) writes.push(db.prepare(dependentStatementBumpSql).bind(cycle.id, auditId));
  const [saved] = await db.batch(writes);
  if (saved.meta.changes !== 1) redirect("/organizacion?error=stale");
  await updateProfileProgress(cycle.id, actor.user.userId); refresh(); redirect("/organizacion?saved=1");
}

export async function savePhilosophyAnswer(form: FormData) {
  const { actor, cycle, db } = await context("/organizacion/filosofia");
  if (!(await isHighLevelMember(actor.organizationId!, actor.memberId))) redirect("/organizacion/filosofia?error=permission");
  const key = clean(form, "question_key");
  const questionIndex = philosophyQuestions.findIndex((item) => item.key === key);
  const answer = clean(form, "answer");
  if (questionIndex < 0 || answer.length < 3 || answer.length > 2000) redirect(`/organizacion/filosofia?q=${encodeURIComponent(key)}&error=invalid`);
  const expectedRaw = clean(form, "expected_version");
  const expectedVersion = Number(expectedRaw);
  if (!/^(0|[1-9]\d*)$/.test(expectedRaw) || !Number.isSafeInteger(expectedVersion)) redirect(`/organizacion/filosofia?q=${encodeURIComponent(key)}&error=stale`);
  const prior = await db.prepare("SELECT id, answer, version FROM philosophy_answers WHERE cycle_id = ? AND question_key = ?").bind(cycle.id, key).first<{ id: string; answer: string; version: number }>();
  if (expectedVersion !== (prior?.version ?? 0)) redirect(`/organizacion/filosofia?q=${encodeURIComponent(key)}&error=stale`);
  const id = prior?.id ?? crypto.randomUUID();
  const auditId = crypto.randomUUID();
  // The version check belongs to the write: two sessions can read the same prior version.
  const answerWriteSql = `INSERT INTO philosophy_answers (id, cycle_id, question_key, answer, updated_by_user_id)
    VALUES (?, ?, ?, ?, ?)
    ON CONFLICT(cycle_id, question_key) DO UPDATE SET
      answer = excluded.answer, version = philosophy_answers.version + 1,
      updated_by_user_id = excluded.updated_by_user_id, updated_at = CURRENT_TIMESTAMP
    WHERE philosophy_answers.version = ?`;
  const auditWriteSql = `INSERT INTO audit_events (id, organization_id, cycle_id, actor_user_id, actor_email, event_type, subject_type, subject_id, payload_json)
    SELECT ?, ?, ?, ?, ?, ?, ?, ?, ? WHERE changes() = 1`;
  const writes = [
    db.prepare(answerWriteSql).bind(id, cycle.id, key, answer, actor.user.userId, expectedVersion),
    db.prepare(auditWriteSql).bind(auditId, actor.organizationId!, cycle.id, actor.user.userId, actor.user.email.toLowerCase(),
      "philosophy.answer_saved", "philosophy_answer", id, JSON.stringify({ key, previous: prior, answer })),
  ];
  // A changed workshop answer invalidates approval of a statement drafted from it.
  if (prior?.answer !== answer) writes.push(db.prepare("UPDATE philosophy_statements SET version = version + 1, updated_at = CURRENT_TIMESTAMP WHERE cycle_id = ? AND kind = ? AND EXISTS (SELECT 1 FROM audit_events WHERE id = ?)")
    .bind(cycle.id, philosophyQuestions[questionIndex].group, auditId));
  const [saved] = await db.batch(writes);
  if (saved.meta.changes !== 1) redirect(`/organizacion/filosofia?q=${encodeURIComponent(key)}&error=stale`);
  await updateProfileProgress(cycle.id, actor.user.userId); refresh();
  redirect(`/organizacion/filosofia?q=${philosophyQuestions[Math.min(questionIndex + 1, philosophyQuestions.length - 1)].key}&saved=1`);
}

export async function savePhilosophyStatement(form: FormData) {
  const { actor, cycle, db } = await context("/organizacion/filosofia");
  if (!(await isHighLevelMember(actor.organizationId!, actor.memberId))) redirect("/organizacion/filosofia?error=permission");
  const kind = clean(form, "kind");
  const statement = clean(form, "statement");
  const draftOrigin = clean(form, "draft_origin");
  if (!["mission", "vision"].includes(kind) || statement.length < 20 || statement.length > 3000 ||
    !["human_draft", "ai_assisted_draft"].includes(draftOrigin)) redirect("/organizacion/filosofia?error=invalid");
  const expectedRaw = clean(form, "expected_version");
  const expectedVersion = Number(expectedRaw);
  if (!/^(0|[1-9]\d*)$/.test(expectedRaw) || !Number.isSafeInteger(expectedVersion)) redirect("/organizacion/filosofia?error=stale#enunciados");
  const answers = await getPhilosophyAnswers(cycle.id);
  const questions = philosophyQuestions.filter((item) => item.group === kind);
  const supportingAnswers = questions.map((item) => answers.find((answer) => answer.question_key === item.key));
  if (supportingAnswers.some((answer) => !answer?.answer)) redirect("/organizacion/filosofia?error=incomplete#enunciados");
  const prior = await db.prepare("SELECT id, statement, draft_origin, version FROM philosophy_statements WHERE cycle_id = ? AND kind = ?").bind(cycle.id, kind).first<{ id: string; statement: string; draft_origin: string; version: number }>();
  if (expectedVersion !== (prior?.version ?? 0)) redirect("/organizacion/filosofia?error=stale#enunciados");
  const id = prior?.id ?? crypto.randomUUID();
  const answerVersions = supportingAnswers.map((answer) => `${answer!.id}:v${answer!.version}`);
  const answerBindings = supportingAnswers.flatMap((answer, index) => [answer!.id, cycle.id, questions[index].key, answer!.version]);
  const [saved] = await db.batch([
    db.prepare(philosophyStatementWriteSql(questions.length))
      .bind(id, cycle.id, kind, statement, draftOrigin, actor.user.userId, ...answerBindings, expectedVersion),
    auditChangedStatement(db, actor.organizationId!, cycle.id, actor, "philosophy.statement_saved", "philosophy_statement", id,
      { kind, previous: prior, statement, answerVersions, draftOrigin }),
  ]);
  if (saved.meta.changes !== 1) redirect("/organizacion/filosofia?error=stale#enunciados");
  await updateProfileProgress(cycle.id, actor.user.userId); refresh(); redirect("/organizacion/filosofia?saved=1#enunciados");
}

export async function reviewPhilosophyStatement(form: FormData) {
  const { actor, cycle, db } = await context("/organizacion/filosofia");
  if (actor.role !== "consultant") redirect("/organizacion/filosofia?error=permission");
  const kind = clean(form, "kind"), rationale = clean(form, "rationale"), decision = clean(form, "decision");
  if (!["mission", "vision"].includes(kind) || !["approved", "changes_requested"].includes(decision) || rationale.length < 10 || rationale.length > 1500) redirect("/organizacion/filosofia?error=invalid");
  const statement = (await getPhilosophyStatements(cycle.id)).find((item) => item.kind === kind);
  if (!statement) redirect("/organizacion/filosofia?error=incomplete");
  const subject = statementSubject(statement);
  if (clean(form, "expected_subject") !== subject) redirect("/organizacion/filosofia?error=stale#enunciados");
  const answers = (await getPhilosophyAnswers(cycle.id)).filter((item) => philosophyQuestions.some((question) => question.group === kind && question.key === item.question_key));
  if (answers.length !== philosophyQuestions.filter((item) => item.group === kind).length) redirect("/organizacion/filosofia?error=incomplete");
  const [saved] = await db.batch([
    db.prepare(statementReviewSql)
      .bind(crypto.randomUUID(), cycle.id, `philosophy.${kind}`, subject, decision, actor.user.userId, rationale, JSON.stringify(answers.map((item) => `${item.id}:v${item.version}`)), METHODOLOGY_VERSION,
        statement.id, cycle.id, kind, statement.version),
    auditChangedStatement(db, actor.organizationId!, cycle.id, actor, "philosophy.statement_reviewed", "philosophy_statement", statement.id, { kind, subject, decision, rationale }),
  ]);
  if (saved.meta.changes !== 1) redirect("/organizacion/filosofia?error=stale#enunciados");
  await updateProfileProgress(cycle.id, actor.user.userId); refresh(); redirect("/organizacion/filosofia?reviewed=1#enunciados");
}

export async function saveValueBehavior(form: FormData) {
  const { actor, cycle, db } = await context("/organizacion/filosofia");
  if (!(await isHighLevelMember(actor.organizationId!, actor.memberId))) redirect("/organizacion/filosofia?error=permission");
  const statements = await getPhilosophyStatements(cycle.id);
  if (statements.length !== 2 || !(await Promise.all(statements.map((item) => latestApproval(cycle.id, `philosophy.${item.kind}`, statementSubject(item))))).every((item) => item?.status === "approved")) redirect("/organizacion/filosofia?error=statements");
  const id = clean(form, "id") || crypto.randomUUID();
  const name = clean(form, "value_name"), behavior = clean(form, "behavior"), mission = clean(form, "mission_link"), vision = clean(form, "vision_link");
  if (name.length < 2 || name.length > 120 || behavior.length < 10 || behavior.length > 1500 || (!mission && !vision) || mission.length > 500 || vision.length > 500) redirect("/organizacion/filosofia?error=invalid");
  const prior = await db.prepare("SELECT * FROM value_behaviors WHERE id = ? AND cycle_id = ?").bind(id, cycle.id).first();
  if (clean(form, "id") && !prior) redirect("/organizacion/filosofia?error=missing");
  const expectedRaw = clean(form, "expected_version"), expectedVersion = Number(expectedRaw);
  if (!/^(0|[1-9]\d*)$/.test(expectedRaw) || !Number.isSafeInteger(expectedVersion) || expectedVersion !== (prior?.version ?? 0)) redirect(`/organizacion/filosofia?editValue=${encodeURIComponent(id)}&error=stale#valores`);
  if (prior && prior.value_name === name && prior.behavior === behavior && (prior.mission_link ?? "") === mission && (prior.vision_link ?? "") === vision) {
    redirect(`/organizacion/filosofia?editValue=${encodeURIComponent(id)}&saved=1#valores`);
  }
  const change = prior
    ? db.prepare("UPDATE value_behaviors SET value_name = ?, behavior = ?, mission_link = ?, vision_link = ?, version = version + 1, updated_by_user_id = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ? AND cycle_id = ? AND version = ?")
      .bind(name, behavior, mission || null, vision || null, actor.user.userId, id, cycle.id, expectedVersion)
    : db.prepare("INSERT INTO value_behaviors (id, cycle_id, value_name, behavior, mission_link, vision_link, updated_by_user_id) VALUES (?, ?, ?, ?, ?, ?, ?)")
      .bind(id, cycle.id, name, behavior, mission || null, vision || null, actor.user.userId);
  const [saved] = await db.batch([change, auditChangedStatement(db, actor.organizationId!, cycle.id, actor, "philosophy.value_saved", "value_behavior", id, { previous: prior, current: { name, behavior, mission, vision } })]);
  if (saved.meta.changes !== 1) redirect(`/organizacion/filosofia?editValue=${encodeURIComponent(id)}&error=stale#valores`);
  await updateProfileProgress(cycle.id, actor.user.userId); refresh(); redirect("/organizacion/filosofia?saved=1#valores");
}

export async function reviewValue(form: FormData) {
  const { actor, cycle, db } = await context("/organizacion/filosofia");
  if (actor.role !== "consultant") redirect("/organizacion/filosofia?error=permission");
  const id = clean(form, "value_id"), expectedVersion = Number(clean(form, "expected_version"));
  const item = (await getValueBehaviors(cycle.id)).find((row) => row.id === id);
  const statements = await getPhilosophyStatements(cycle.id);
  if (statements.length !== 2 || !(await Promise.all(statements.map((item) => latestApproval(cycle.id, `philosophy.${item.kind}`, statementSubject(item))))).every((item) => item?.status === "approved")) redirect("/organizacion/filosofia?error=statements");
  const rationale = clean(form, "rationale"), decision = clean(form, "decision");
  if (!item || !item.mission_link && !item.vision_link || !["approved", "changes_requested"].includes(decision) || rationale.length < 10 || rationale.length > 1500) redirect("/organizacion/filosofia?error=invalid#valores");
  if (item.version !== expectedVersion) redirect("/organizacion/filosofia?error=stale#valores");
  const subject = valueReviewSubject(item, statements);
  if (statements.length !== 2 || clean(form, "expected_subject") !== subject) redirect("/organizacion/filosofia?error=stale#valores");
  const mission = statements.find((row) => row.kind === "mission")!;
  const vision = statements.find((row) => row.kind === "vision")!;
  const [saved] = await db.batch([
    db.prepare(valueReviewSql)
      .bind(crypto.randomUUID(), cycle.id, "philosophy.value", subject, decision, actor.user.userId, rationale, JSON.stringify(subject.split("|")), METHODOLOGY_VERSION,
        item.id, cycle.id, item.version,
        mission.id, cycle.id, mission.version, vision.id, cycle.id, vision.version,
        cycle.id, statementSubject(mission), cycle.id, statementSubject(vision)),
    auditChangedStatement(db, actor.organizationId!, cycle.id, actor, "philosophy.value_reviewed", "value_behavior", item.id, { version: item.version, subject, decision, rationale }),
  ]);
  if (saved.meta.changes !== 1) redirect("/organizacion/filosofia?error=stale#valores");
  await updateProfileProgress(cycle.id, actor.user.userId); refresh(); redirect("/organizacion/filosofia?reviewed=1#valores");
}

export async function saveDiagnosticInput(form: FormData) {
  const { actor, cycle, db } = await context("/diagnostico");
  if (!(await isHighLevelMember(actor.organizationId!, actor.memberId))) redirect("/diagnostico?error=permission");
  const id = clean(form, "id") || crypto.randomUUID();
  const area = clean(form, "area"), classification = clean(form, "classification"), statement = clean(form, "statement");
  const sourceType = clean(form, "source_type"), sourceDetail = clean(form, "source_detail"), period = clean(form, "period");
  if (!allowedAreas.includes(area) || !allowedClasses.includes(classification) || !allowedSources.includes(sourceType) || statement.length < 5 || statement.length > 3000 || sourceDetail.length > 1000 || period.length > 120 || (classification === "dato" && (!sourceDetail || sourceType === "sin_fuente"))) redirect("/diagnostico?error=invalid");
  const prior = await db.prepare("SELECT * FROM diagnostic_inputs WHERE id = ? AND cycle_id = ?").bind(id, cycle.id).first();
  if (clean(form, "id") && !prior) redirect("/diagnostico?error=missing");
  const expectedRaw = clean(form, "expected_version"), expectedVersion = Number(expectedRaw);
  if (!/^(0|[1-9]\d*)$/.test(expectedRaw) || !Number.isSafeInteger(expectedVersion) || expectedVersion !== (prior?.version ?? 0)) redirect(`/diagnostico?area=${encodeURIComponent(area)}&edit=${encodeURIComponent(id)}&error=stale`);
  const change = prior
    ? db.prepare("UPDATE diagnostic_inputs SET area = ?, classification = ?, statement = ?, source_type = ?, source_detail = ?, period = ?, version = version + 1, updated_by_user_id = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ? AND cycle_id = ? AND version = ?")
      .bind(area, classification, statement, sourceType, sourceDetail, period, actor.user.userId, id, cycle.id, expectedVersion)
    : db.prepare("INSERT INTO diagnostic_inputs (id, cycle_id, area, classification, statement, source_type, source_detail, period, created_by_user_id, updated_by_user_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)")
      .bind(id, cycle.id, area, classification, statement, sourceType, sourceDetail, period, actor.user.userId, actor.user.userId);
  const [saved] = await db.batch([change, auditChangedStatement(db, actor.organizationId!, cycle.id, actor, "diagnostic.input_saved", "diagnostic_input", id, { previous: prior, current: { area, classification, statement, sourceType, sourceDetail, period } })]);
  if (saved.meta.changes !== 1) redirect(`/diagnostico?area=${encodeURIComponent(area)}&edit=${encodeURIComponent(id)}&error=stale`);
  await updateDiagnosticProgress(cycle.id, actor.user.userId); refresh(); redirect("/diagnostico?saved=1");
}

export async function reviewDiagnostic(form: FormData) {
  const { actor, cycle, db } = await context("/diagnostico");
  if (actor.role !== "consultant") redirect("/diagnostico?error=permission");
  const items = await getDiagnosticInputs(cycle.id);
  const rationale = clean(form, "rationale"), decision = clean(form, "decision");
  if (allowedAreas.some((area) => !items.some((item) => item.area === area)) || !["approved", "changes_requested"].includes(decision) || rationale.length < 10 || rationale.length > 1500) redirect("/diagnostico?error=incomplete");
  const subject = diagnosticSubject(items);
  if (clean(form, "expected_subject") !== subject) redirect("/diagnostico?error=stale");
  const [saved] = await db.batch([
    db.prepare(diagnosticReviewSql(items.length))
      .bind(crypto.randomUUID(), cycle.id, "diagnostic.review", subject, decision, actor.user.userId, rationale, JSON.stringify(items.map((item) => `${item.id}:v${item.version}`)), METHODOLOGY_VERSION,
        cycle.id, items.length, ...items.flatMap((item) => [item.id, cycle.id, item.version])),
    auditChangedStatement(db, actor.organizationId!, cycle.id, actor, "diagnostic.reviewed", "diagnostic", subject, { decision, rationale }),
  ]);
  if (saved.meta.changes !== 1) redirect("/diagnostico?error=stale");
  await updateDiagnosticProgress(cycle.id, actor.user.userId); refresh(); redirect("/diagnostico?reviewed=1");
}
