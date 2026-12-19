import { sql } from "drizzle-orm";
import { check, index, integer, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";

// Sprint 1 persists identity, governance and cycle state. Method-specific entities
// will receive separate append-only migrations in their corresponding sprints.
export const organizations = sqliteTable("organizations", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  sector: text("sector"),
  createdByUserId: text("created_by_user_id").notNull(),
  createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
  updatedAt: text("updated_at").notNull().default(sql`CURRENT_TIMESTAMP`),
});

export const siteOrganizationSlot = sqliteTable("site_organization_slot", {
  slot: integer("slot").primaryKey(),
  organizationId: text("organization_id").notNull().references(() => organizations.id),
}, (table) => [check("ck_site_organization_slot", sql`${table.slot} = 1`)]);

export const strategyCycles = sqliteTable("strategy_cycles", {
  id: text("id").primaryKey(),
  organizationId: text("organization_id").notNull().references(() => organizations.id),
  name: text("name").notNull(),
  startDate: text("start_date").notNull(),
  endDate: text("end_date").notNull(),
  methodologyVersion: text("methodology_version").notNull(),
  status: text("status").notNull().default("draft"),
  version: integer("version").notNull().default(1),
  createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
  updatedAt: text("updated_at").notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => [index("idx_cycles_organization").on(table.organizationId)]);

export const members = sqliteTable("members", {
  id: text("id").primaryKey(),
  organizationId: text("organization_id").notNull().references(() => organizations.id),
  authUserId: text("auth_user_id"),
  email: text("email").notNull(),
  displayName: text("display_name").notNull(),
  role: text("role").notNull(),
  isLeader: integer("is_leader", { mode: "boolean" }).notNull().default(false),
  isDirector: integer("is_director", { mode: "boolean" }).notNull().default(false),
  status: text("status").notNull().default("active"),
  createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
  updatedAt: text("updated_at").notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => [
  uniqueIndex("ux_members_org_email").on(table.organizationId, table.email),
  index("idx_members_auth_user").on(table.authUserId),
]);

export const moduleProgress = sqliteTable("module_progress", {
  id: text("id").primaryKey(),
  cycleId: text("cycle_id").notNull().references(() => strategyCycles.id),
  moduleSlug: text("module_slug").notNull(),
  status: text("status").notNull().default("not_started"),
  percent: integer("percent").notNull().default(0),
  summary: text("summary"),
  updatedByUserId: text("updated_by_user_id"),
  approvedByUserId: text("approved_by_user_id"),
  approvedAt: text("approved_at"),
  updatedAt: text("updated_at").notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => [uniqueIndex("ux_progress_cycle_module").on(table.cycleId, table.moduleSlug)]);

export const approvals = sqliteTable("approvals", {
  id: text("id").primaryKey(),
  cycleId: text("cycle_id").notNull().references(() => strategyCycles.id),
  gateKey: text("gate_key").notNull(),
  subjectId: text("subject_id").notNull(),
  status: text("status").notNull(),
  reviewerUserId: text("reviewer_user_id").notNull(),
  rationale: text("rationale").notNull(),
  sourceIdsJson: text("source_ids_json").notNull().default("[]"),
  methodologyVersion: text("methodology_version").notNull(),
  createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => [
  index("idx_approvals_subject").on(table.cycleId, table.gateKey, table.subjectId),
  uniqueIndex("ux_sprint7_vote_once").on(table.cycleId, table.gateKey, table.subjectId, table.reviewerUserId)
    .where(sql`gate_key = 'sprint7.demo.vote'`),
  uniqueIndex("ux_sprint7_decision_once").on(table.cycleId, table.gateKey, table.subjectId)
    .where(sql`gate_key IN ('sprint7.demo.review', 'sprint7.demo.final')`),
]);

export const evidenceFiles = sqliteTable("evidence_files", {
  id: text("id").primaryKey(),
  organizationId: text("organization_id").notNull().references(() => organizations.id),
  cycleId: text("cycle_id").notNull().references(() => strategyCycles.id),
  r2Key: text("r2_key").notNull(),
  filename: text("filename").notNull(),
  contentType: text("content_type").notNull(),
  sizeBytes: integer("size_bytes").notNull(),
  uploadedByUserId: text("uploaded_by_user_id").notNull(),
  createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => [uniqueIndex("ux_evidence_r2_key").on(table.r2Key)]);

export const auditEvents = sqliteTable("audit_events", {
  id: text("id").primaryKey(),
  organizationId: text("organization_id").notNull().references(() => organizations.id),
  cycleId: text("cycle_id").references(() => strategyCycles.id),
  actorUserId: text("actor_user_id").notNull(),
  actorEmail: text("actor_email").notNull(),
  eventType: text("event_type").notNull(),
  subjectType: text("subject_type").notNull(),
  subjectId: text("subject_id").notNull(),
  payloadJson: text("payload_json").notNull().default("{}"),
  createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => [index("idx_audit_org_created").on(table.organizationId, table.createdAt)]);

// Sprint 2 keeps workshop answers, approved statements and diagnostic inputs
// distinct. Edits retain their previous value in audit_events.
export const projectProfiles = sqliteTable("project_profiles", {
  id: text("id").primaryKey(),
  cycleId: text("cycle_id").notNull().references(() => strategyCycles.id),
  scope: text("scope").notNull().default(""),
  calendarNotes: text("calendar_notes").notNull().default(""),
  primarySources: text("primary_sources").notNull().default(""),
  secondarySources: text("secondary_sources").notNull().default(""),
  updatedByUserId: text("updated_by_user_id").notNull(),
  updatedAt: text("updated_at").notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => [uniqueIndex("ux_project_profiles_cycle").on(table.cycleId)]);

export const philosophyAnswers = sqliteTable("philosophy_answers", {
  id: text("id").primaryKey(),
  cycleId: text("cycle_id").notNull().references(() => strategyCycles.id),
  questionKey: text("question_key").notNull(),
  answer: text("answer").notNull(),
  version: integer("version").notNull().default(1),
  updatedByUserId: text("updated_by_user_id").notNull(),
  updatedAt: text("updated_at").notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => [uniqueIndex("ux_philosophy_answer_question").on(table.cycleId, table.questionKey)]);

export const philosophyStatements = sqliteTable("philosophy_statements", {
  id: text("id").primaryKey(),
  cycleId: text("cycle_id").notNull().references(() => strategyCycles.id),
  kind: text("kind").notNull(),
  statement: text("statement").notNull(),
  draftOrigin: text("draft_origin").notNull().default("unspecified"),
  version: integer("version").notNull().default(1),
  updatedByUserId: text("updated_by_user_id").notNull(),
  updatedAt: text("updated_at").notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => [uniqueIndex("ux_philosophy_statement_kind").on(table.cycleId, table.kind)]);

export const valueBehaviors = sqliteTable("value_behaviors", {
  id: text("id").primaryKey(),
  cycleId: text("cycle_id").notNull().references(() => strategyCycles.id),
  valueName: text("value_name").notNull(),
  behavior: text("behavior").notNull(),
  missionLink: text("mission_link"),
  visionLink: text("vision_link"),
  version: integer("version").notNull().default(1),
  updatedByUserId: text("updated_by_user_id").notNull(),
  updatedAt: text("updated_at").notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => [index("idx_value_behaviors_cycle").on(table.cycleId)]);

export const diagnosticInputs = sqliteTable("diagnostic_inputs", {
  id: text("id").primaryKey(),
  cycleId: text("cycle_id").notNull().references(() => strategyCycles.id),
  area: text("area").notNull(),
  classification: text("classification").notNull(),
  statement: text("statement").notNull(),
  sourceType: text("source_type").notNull(),
  sourceDetail: text("source_detail").notNull(),
  period: text("period").notNull(),
  version: integer("version").notNull().default(1),
  createdByUserId: text("created_by_user_id").notNull(),
  updatedByUserId: text("updated_by_user_id").notNull(),
  createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
  updatedAt: text("updated_at").notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => [index("idx_diagnostic_inputs_cycle_area").on(table.cycleId, table.area)]);

// Sprint 3 separates working factors, their source evidence and the immutable
// lists approved for later matrices. Historical list snapshots are never edited.
export const fodaSets = sqliteTable("foda_sets", {
  id: text("id").primaryKey(),
  cycleId: text("cycle_id").notNull().references(() => strategyCycles.id),
  version: integer("version").notNull().default(1),
  revision: integer("revision").notNull().default(0),
  status: text("status").notNull().default("draft"),
  frozenAt: text("frozen_at"),
  frozenByUserId: text("frozen_by_user_id"),
  updatedAt: text("updated_at").notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => [uniqueIndex("ux_foda_sets_cycle").on(table.cycleId)]);

export const fodaFactors = sqliteTable("foda_factors", {
  id: text("id").primaryKey(),
  setId: text("set_id").notNull().references(() => fodaSets.id),
  cycleId: text("cycle_id").notNull().references(() => strategyCycles.id),
  axis: text("axis").notNull(),
  code: text("code").notNull(),
  sequence: integer("sequence").notNull(),
  description: text("description").notNull(),
  area: text("area").notNull(),
  classificationReason: text("classification_reason").notNull(),
  status: text("status").notNull().default("proposed"),
  version: integer("version").notNull().default(1),
  createdByUserId: text("created_by_user_id").notNull(),
  updatedByUserId: text("updated_by_user_id").notNull(),
  createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
  updatedAt: text("updated_at").notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => [
  uniqueIndex("ux_foda_factor_cycle_code").on(table.cycleId, table.code),
  index("idx_foda_factor_set_axis").on(table.setId, table.axis, table.status),
]);

export const fodaEvidence = sqliteTable("foda_evidence", {
  id: text("id").primaryKey(),
  factorId: text("factor_id").notNull().references(() => fodaFactors.id),
  evidenceType: text("evidence_type").notNull(),
  statement: text("statement").notNull(),
  sourceType: text("source_type").notNull(),
  sourceDetail: text("source_detail").notNull(),
  period: text("period").notNull(),
  diagnosticInputId: text("diagnostic_input_id").references(() => diagnosticInputs.id),
  version: integer("version").notNull().default(1),
  createdByUserId: text("created_by_user_id").notNull(),
  updatedByUserId: text("updated_by_user_id").notNull(),
  createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
  updatedAt: text("updated_at").notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => [index("idx_foda_evidence_factor").on(table.factorId)]);

export const fodaValidations = sqliteTable("foda_validations", {
  id: text("id").primaryKey(),
  setId: text("set_id").notNull().references(() => fodaSets.id),
  setVersion: integer("set_version").notNull(),
  revision: integer("revision").notNull(),
  memberId: text("member_id").notNull().references(() => members.id),
  decision: text("decision").notNull(),
  rationale: text("rationale").notNull(),
  createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => [index("idx_foda_validation_set_revision").on(table.setId, table.setVersion, table.revision)]);

export const fodaSetSnapshots = sqliteTable("foda_set_snapshots", {
  id: text("id").primaryKey(),
  setId: text("set_id").notNull().references(() => fodaSets.id),
  version: integer("version").notNull(),
  snapshotJson: text("snapshot_json").notNull(),
  validationIdsJson: text("validation_ids_json").notNull(),
  consultantApprovalId: text("consultant_approval_id"),
  methodologyVersion: text("methodology_version").notNull(),
  frozenByUserId: text("frozen_by_user_id").notNull(),
  frozenAt: text("frozen_at").notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => [uniqueIndex("ux_foda_snapshot_set_version").on(table.setId, table.version)]);

// A correction request does not alter an approved factor. Direction decides
// whether to reopen the frozen set; the request remains available for audit.
export const fodaChangeRequests = sqliteTable("foda_change_requests", {
  id: text("id").primaryKey(),
  setId: text("set_id").notNull().references(() => fodaSets.id),
  setVersion: integer("set_version").notNull(),
  factorId: text("factor_id").notNull().references(() => fodaFactors.id),
  memberId: text("member_id").notNull().references(() => members.id),
  reason: text("reason").notNull(),
  proposedChange: text("proposed_change").notNull(),
  createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => [index("idx_foda_change_requests_set_version").on(table.setId, table.setVersion)]);

// Sprint 4 keeps every approved matrix version immutable and ties it to the
// exact frozen factor snapshot that supplied its rows, columns and evidence.
export const fodaMatrixVersions = sqliteTable("foda_matrix_versions", {
  id: text("id").primaryKey(),
  setId: text("set_id").notNull().references(() => fodaSets.id),
  setVersion: integer("set_version").notNull(),
  matrixVersion: integer("matrix_version").notNull(),
  sourceSnapshotId: text("source_snapshot_id").notNull().references(() => fodaSetSnapshots.id),
  revision: integer("revision").notNull().default(0),
  status: text("status").notNull().default("draft"),
  createdByUserId: text("created_by_user_id").notNull(),
  approvedByUserId: text("approved_by_user_id"),
  approvedAt: text("approved_at"),
  createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
  updatedAt: text("updated_at").notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => [
  uniqueIndex("ux_foda_matrix_version").on(table.setId, table.setVersion, table.matrixVersion),
  index("idx_foda_matrix_set").on(table.setId, table.setVersion, table.status),
]);

export const fodaCrossScores = sqliteTable("foda_cross_scores", {
  id: text("id").primaryKey(),
  matrixId: text("matrix_id").notNull().references(() => fodaMatrixVersions.id),
  quadrant: text("quadrant").notNull(),
  internalFactorId: text("internal_factor_id").notNull().references(() => fodaFactors.id),
  externalFactorId: text("external_factor_id").notNull().references(() => fodaFactors.id),
  suggestedScore: integer("suggested_score"),
  suggestedRationale: text("suggested_rationale"),
  suggestedEvidenceIdsJson: text("suggested_evidence_ids_json").notNull().default("[]"),
  finalScore: integer("final_score"),
  finalRationale: text("final_rationale"),
  finalEvidenceIdsJson: text("final_evidence_ids_json").notNull().default("[]"),
  updatedByUserId: text("updated_by_user_id"),
  version: integer("version").notNull().default(1),
  updatedAt: text("updated_at").notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => [
  uniqueIndex("ux_foda_cross_pair").on(table.matrixId, table.quadrant, table.internalFactorId, table.externalFactorId),
  index("idx_foda_cross_matrix_quadrant").on(table.matrixId, table.quadrant),
]);

export const fodaMatrixVotes = sqliteTable("foda_matrix_votes", {
  id: text("id").primaryKey(),
  matrixId: text("matrix_id").notNull().references(() => fodaMatrixVersions.id),
  matrixRevision: integer("matrix_revision").notNull(),
  memberId: text("member_id").notNull().references(() => members.id),
  decision: text("decision").notNull(),
  rationale: text("rationale").notNull(),
  createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => [index("idx_foda_matrix_votes_revision").on(table.matrixId, table.matrixRevision)]);

// FA and DO enrich interpretation without introducing another numeric scale.
export const fodaQualitativeNotes = sqliteTable("foda_qualitative_notes", {
  id: text("id").primaryKey(),
  matrixId: text("matrix_id").notNull().references(() => fodaMatrixVersions.id),
  quadrant: text("quadrant").notNull(),
  narrative: text("narrative").notNull(),
  factorIdsJson: text("factor_ids_json").notNull().default("[]"),
  updatedByUserId: text("updated_by_user_id").notNull(),
  version: integer("version").notNull().default(1),
  updatedAt: text("updated_at").notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => [uniqueIndex("ux_foda_qualitative_quadrant").on(table.matrixId, table.quadrant)]);

// Vulnerability is assessed only for DA Priority 1 weaknesses. Derived values
// and zones are calculated from these categorical inputs, never entered by hand.
export const fodaVulnerabilities = sqliteTable("foda_vulnerabilities", {
  id: text("id").primaryKey(),
  matrixId: text("matrix_id").notNull().references(() => fodaMatrixVersions.id),
  weaknessFactorId: text("weakness_factor_id").notNull().references(() => fodaFactors.id),
  impact: text("impact").notNull(),
  probability: text("probability").notNull(),
  actionCapacity: text("action_capacity").notNull(),
  rationale: text("rationale").notNull(),
  evidenceIdsJson: text("evidence_ids_json").notNull().default("[]"),
  updatedByUserId: text("updated_by_user_id").notNull(),
  version: integer("version").notNull().default(1),
  updatedAt: text("updated_at").notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => [uniqueIndex("ux_foda_vulnerability_weakness").on(table.matrixId, table.weaknessFactorId)]);

// Sprint 5: action priority belongs to the MDEP bridge, not to FO/DA factor scores.
// The approved matrix reference makes the source of each action reproducible.
export const strategicActionSets = sqliteTable("strategic_action_sets", {
  id: text("id").primaryKey(),
  cycleId: text("cycle_id").notNull().references(() => strategyCycles.id),
  matrixId: text("matrix_id").notNull().references(() => fodaMatrixVersions.id),
  businessUnit: text("business_unit").notNull().default(""),
  offer: text("offer").notNull().default(""),
  customers: text("customers").notNull().default(""),
  market: text("market").notNull().default(""),
  revision: integer("revision").notNull().default(0),
  status: text("status").notNull().default("draft"),
  approvedByUserId: text("approved_by_user_id"),
  approvedAt: text("approved_at"),
  createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
  updatedAt: text("updated_at").notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => [uniqueIndex("ux_action_set_matrix").on(table.matrixId)]);

export const strategicActions = sqliteTable("strategic_actions", {
  id: text("id").primaryKey(),
  actionSetId: text("action_set_id").notNull().references(() => strategicActionSets.id),
  quadrant: text("quadrant").notNull(),
  statement: text("statement").notNull(),
  expectedEffect: text("expected_effect").notNull(),
  factorIdsJson: text("factor_ids_json").notNull().default("[]"),
  evidenceIdsJson: text("evidence_ids_json").notNull().default("[]"),
  priority: integer("priority"),
  priorityRationale: text("priority_rationale"),
  version: integer("version").notNull().default(1),
  updatedByUserId: text("updated_by_user_id").notNull(),
  createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
  updatedAt: text("updated_at").notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => [index("idx_strategic_actions_set").on(table.actionSetId)]);

export const strategicActionVotes = sqliteTable("strategic_action_votes", {
  id: text("id").primaryKey(),
  actionSetId: text("action_set_id").notNull().references(() => strategicActionSets.id),
  setRevision: integer("set_revision").notNull(),
  memberId: text("member_id").notNull().references(() => members.id),
  decision: text("decision").notNull(),
  rationale: text("rationale").notNull(),
  createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => [index("idx_action_votes_revision").on(table.actionSetId, table.setRevision)]);

export const mdepAssessments = sqliteTable("mdep_assessments", {
  id: text("id").primaryKey(),
  actionSetId: text("action_set_id").notNull().references(() => strategicActionSets.id),
  revision: integer("revision").notNull().default(0),
  status: text("status").notNull().default("draft"),
  competitiveContext: text("competitive_context").notNull().default(""),
  choiceDirection: text("choice_direction"),
  choiceRationale: text("choice_rationale"),
  focusSegment: text("focus_segment"),
  focusAdvantage: text("focus_advantage"),
  focusExclusions: text("focus_exclusions"),
  approvedByUserId: text("approved_by_user_id"),
  approvedAt: text("approved_at"),
  createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
  updatedAt: text("updated_at").notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => [uniqueIndex("ux_mdep_action_set").on(table.actionSetId)]);

export const mdepAffinities = sqliteTable("mdep_affinities", {
  id: text("id").primaryKey(),
  assessmentId: text("assessment_id").notNull().references(() => mdepAssessments.id),
  actionId: text("action_id").notNull().references(() => strategicActions.id),
  direction: text("direction").notNull(),
  score: integer("score").notNull(),
  rationale: text("rationale").notNull(),
  evidenceIdsJson: text("evidence_ids_json").notNull().default("[]"),
  updatedByUserId: text("updated_by_user_id").notNull(),
  version: integer("version").notNull().default(1),
  updatedAt: text("updated_at").notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => [uniqueIndex("ux_mdep_affinity").on(table.assessmentId, table.actionId, table.direction)]);

// AI suggestions remain separate from the team's final affinity values.
export const mdepAffinityDrafts = sqliteTable("mdep_affinity_drafts", {
  id: text("id").primaryKey(),
  assessmentId: text("assessment_id").notNull().references(() => mdepAssessments.id),
  actionId: text("action_id").notNull().references(() => strategicActions.id),
  suggestionsJson: text("suggestions_json").notNull(),
  model: text("model").notNull(),
  createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => [uniqueIndex("ux_mdep_ai_action").on(table.assessmentId, table.actionId)]);

export const mdepCriteria = sqliteTable("mdep_criteria", {
  id: text("id").primaryKey(),
  assessmentId: text("assessment_id").notNull().references(() => mdepAssessments.id),
  scope: text("scope").notNull().default("general"),
  direction: text("direction").notNull(),
  criterionKey: text("criterion_key").notNull(),
  score: integer("score").notNull(),
  rationale: text("rationale").notNull(),
  sourceDetail: text("source_detail").notNull(),
  updatedByUserId: text("updated_by_user_id").notNull(),
  version: integer("version").notNull().default(1),
  updatedAt: text("updated_at").notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => [uniqueIndex("ux_mdep_criterion").on(table.assessmentId, table.scope, table.direction, table.criterionKey)]);

export const mdepConditions = sqliteTable("mdep_conditions", {
  id: text("id").primaryKey(),
  assessmentId: text("assessment_id").notNull().references(() => mdepAssessments.id),
  direction: text("direction").notNull(),
  status: text("status").notNull(),
  rationale: text("rationale").notNull(),
  sourceDetail: text("source_detail").notNull(),
  updatedByUserId: text("updated_by_user_id").notNull(),
  version: integer("version").notNull().default(1),
  updatedAt: text("updated_at").notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => [uniqueIndex("ux_mdep_condition").on(table.assessmentId, table.direction)]);

export const mdepDirectionBriefs = sqliteTable("mdep_direction_briefs", {
  id: text("id").primaryKey(),
  assessmentId: text("assessment_id").notNull().references(() => mdepAssessments.id),
  direction: text("direction").notNull(),
  advantages: text("advantages").notNull(),
  risks: text("risks").notNull(),
  requiredCapabilities: text("required_capabilities").notNull(),
  operationalImplications: text("operational_implications").notNull(),
  marketCoherence: text("market_coherence").notNull(),
  updatedByUserId: text("updated_by_user_id").notNull(),
  version: integer("version").notNull().default(1),
  updatedAt: text("updated_at").notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => [uniqueIndex("ux_mdep_direction_brief").on(table.assessmentId, table.direction)]);

export const mdepVotes = sqliteTable("mdep_votes", {
  id: text("id").primaryKey(),
  assessmentId: text("assessment_id").notNull().references(() => mdepAssessments.id),
  assessmentRevision: integer("assessment_revision").notNull(),
  memberId: text("member_id").notNull().references(() => members.id),
  direction: text("direction").notNull(),
  rationale: text("rationale").notNull(),
  createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => [index("idx_mdep_votes_revision").on(table.assessmentId, table.assessmentRevision)]);

// Sprint 6 keeps client-authored objectives and initiatives as drafts. The
// approved MDEP and action set are immutable source references, not AI choices.
export const strategicObjectives = sqliteTable("strategic_objectives", {
  id: text("id").primaryKey(),
  cycleId: text("cycle_id").notNull().references(() => strategyCycles.id),
  assessmentId: text("assessment_id").notNull().references(() => mdepAssessments.id),
  perspective: text("perspective").notNull(),
  statement: text("statement").notNull(),
  desiredResult: text("desired_result").notNull(),
  strategyLink: text("strategy_link").notNull(),
  sourceActionIdsJson: text("source_action_ids_json").notNull(),
  evidenceIdsJson: text("evidence_ids_json").notNull(),
  evidenceNote: text("evidence_note").notNull(),
  kpiName: text("kpi_name").notNull(),
  kpiUnit: text("kpi_unit").notNull(),
  kpiDefinition: text("kpi_definition").notNull(),
  status: text("status").notNull().default("draft"),
  version: integer("version").notNull().default(1),
  updatedByUserId: text("updated_by_user_id").notNull(),
  createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
  updatedAt: text("updated_at").notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => [index("idx_objectives_assessment").on(table.assessmentId)]);

export const strategicInitiatives = sqliteTable("strategic_initiatives", {
  id: text("id").primaryKey(),
  cycleId: text("cycle_id").notNull().references(() => strategyCycles.id),
  objectiveId: text("objective_id").notNull().references(() => strategicObjectives.id),
  objectiveVersion: integer("objective_version").notNull(),
  sourceActionId: text("source_action_id").notNull().references(() => strategicActions.id),
  statement: text("statement").notNull(),
  expectedResult: text("expected_result").notNull(),
  responsibleMemberId: text("responsible_member_id").notNull().references(() => members.id),
  evidenceNote: text("evidence_note").notNull(),
  status: text("status").notNull().default("draft"),
  version: integer("version").notNull().default(1),
  updatedByUserId: text("updated_by_user_id").notNull(),
  createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
  updatedAt: text("updated_at").notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => [index("idx_initiatives_objective").on(table.objectiveId)]);

// Sprint 7 adds draft operating records. Source IDs and versions keep the
// approved Sprint 6 decision immutable while the client completes the plan.
export const executionPlans = sqliteTable("execution_plans", {
  id: text("id").primaryKey(),
  cycleId: text("cycle_id").notNull().references(() => strategyCycles.id),
  initiativeId: text("initiative_id").notNull().references(() => strategicInitiatives.id),
  initiativeVersion: integer("initiative_version").notNull(),
  objectiveId: text("objective_id").notNull().references(() => strategicObjectives.id),
  objectiveVersion: integer("objective_version").notNull(),
  responsibleMemberId: text("responsible_member_id").references(() => members.id),
  startDate: text("start_date"),
  endDate: text("end_date"),
  milestonesJson: text("milestones_json").notNull().default("[]"),
  resources: text("resources").notNull().default(""),
  risks: text("risks").notNull().default(""),
  status: text("status").notNull().default("draft"),
  version: integer("version").notNull().default(1),
  updatedByUserId: text("updated_by_user_id").notNull(),
  createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
  updatedAt: text("updated_at").notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => [uniqueIndex("ux_execution_initiative").on(table.initiativeId), index("idx_execution_cycle").on(table.cycleId)]);

export const kpiSpecs = sqliteTable("kpi_specs", {
  id: text("id").primaryKey(),
  cycleId: text("cycle_id").notNull().references(() => strategyCycles.id),
  objectiveId: text("objective_id").notNull().references(() => strategicObjectives.id),
  objectiveVersion: integer("objective_version").notNull(),
  formula: text("formula").notNull().default(""),
  denominator: text("denominator").notNull().default(""),
  requiresDenominator: integer("requires_denominator", { mode: "boolean" }).notNull().default(false),
  source: text("source").notNull().default(""),
  baseline: text("baseline").notNull().default(""),
  target: text("target").notNull().default(""),
  frequency: text("frequency").notNull().default(""),
  responsibleMemberId: text("responsible_member_id").references(() => members.id),
  direction: text("direction").notNull().default(""),
  tolerance: text("tolerance").notNull().default(""),
  toleranceRationale: text("tolerance_rationale").notNull().default(""),
  status: text("status").notNull().default("draft"),
  version: integer("version").notNull().default(1),
  updatedByUserId: text("updated_by_user_id").notNull(),
  createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
  updatedAt: text("updated_at").notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => [uniqueIndex("ux_kpi_objective").on(table.objectiveId), index("idx_kpi_cycle").on(table.cycleId)]);

export const budgetEntries = sqliteTable("budget_entries", {
  id: text("id").primaryKey(),
  cycleId: text("cycle_id").notNull().references(() => strategyCycles.id),
  planId: text("plan_id").notNull().references(() => executionPlans.id),
  periodKey: text("period_key").notNull(),
  amount: text("amount").notNull().default(""),
  currency: text("currency").notNull().default(""),
  sourceNote: text("source_note").notNull().default(""),
  status: text("status").notNull().default("draft"),
  version: integer("version").notNull().default(1),
  updatedByUserId: text("updated_by_user_id").notNull(),
  createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
  updatedAt: text("updated_at").notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => [uniqueIndex("ux_budget_plan_period").on(table.planId, table.periodKey),
  index("idx_budget_cycle").on(table.cycleId)]);

// The corporate CMI is the full set of objective KPI specifications. Three
// client-named area CMI rows select subsets without copying KPI values.
export const areaScorecards = sqliteTable("area_scorecards", {
  id: text("id").primaryKey(),
  cycleId: text("cycle_id").notNull().references(() => strategyCycles.id),
  name: text("name").notNull(),
  objectiveIdsJson: text("objective_ids_json").notNull().default("[]"),
  status: text("status").notNull().default("draft"),
  version: integer("version").notNull().default(1),
  updatedByUserId: text("updated_by_user_id").notNull(),
  createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
  updatedAt: text("updated_at").notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => [index("idx_scorecards_cycle").on(table.cycleId)]);

// Sprint 8 records are append-only: each correction adds a revision and leaves
// the approved Sprint 7 source rows and earlier assessments intact.
export const quarterlyFollowups = sqliteTable("quarterly_followups", {
  id: text("id").primaryKey(),
  cycleId: text("cycle_id").notNull().references(() => strategyCycles.id),
  planId: text("plan_id").notNull().references(() => executionPlans.id),
  quarterKey: text("quarter_key").notNull(),
  revision: integer("revision").notNull(),
  priorId: text("prior_id"),
  planVersion: integer("plan_version").notNull(),
  planSnapshotJson: text("plan_snapshot_json").notNull(),
  kpiId: text("kpi_id").references(() => kpiSpecs.id),
  kpiVersion: integer("kpi_version"),
  kpiRuleJson: text("kpi_rule_json").notNull().default("{}"),
  measurement: text("measurement").notNull().default(""),
  measuredDenominator: text("measured_denominator").notNull().default(""),
  progressNote: text("progress_note").notNull().default(""),
  milestoneChecksJson: text("milestone_checks_json").notNull().default("[]"),
  deviations: text("deviations").notNull().default(""),
  blockers: text("blockers").notNull().default(""),
  externalChanges: text("external_changes").notNull().default(""),
  proposedDecision: text("proposed_decision").notNull().default(""),
  correctiveAction: text("corrective_action").notNull().default(""),
  correctiveObjective: text("corrective_objective").notNull().default(""),
  evidenceJson: text("evidence_json").notNull().default("[]"),
  provenance: text("provenance").notNull(),
  correctionReason: text("correction_reason").notNull().default(""),
  actorUserId: text("actor_user_id").notNull(),
  createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => [
  uniqueIndex("ux_followup_revision").on(table.cycleId, table.planId, table.quarterKey, table.revision),
  index("idx_followup_cycle_quarter").on(table.cycleId, table.quarterKey),
]);

export const annualReviews = sqliteTable("annual_reviews", {
  id: text("id").primaryKey(),
  cycleId: text("cycle_id").notNull().references(() => strategyCycles.id),
  periodStart: text("period_start").notNull(),
  periodEnd: text("period_end").notNull(),
  revision: integer("revision").notNull(),
  priorId: text("prior_id"),
  status: text("status").notNull().default("draft"),
  summary: text("summary").notNull().default(""),
  contextChanges: text("context_changes").notNull().default(""),
  proposedDecision: text("proposed_decision").notNull().default(""),
  measures: text("measures").notNull().default(""),
  evidenceJson: text("evidence_json").notNull().default("[]"),
  sourceFollowupsJson: text("source_followups_json").notNull().default("[]"),
  provenance: text("provenance").notNull(),
  correctionReason: text("correction_reason").notNull().default(""),
  actorUserId: text("actor_user_id").notNull(),
  createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => [
  uniqueIndex("ux_annual_revision").on(table.cycleId, table.periodStart, table.revision),
  index("idx_annual_cycle_period").on(table.cycleId, table.periodStart),
]);

// Observations are contributions to a specific annual draft, not approvals.
export const annualReviewObservations = sqliteTable("annual_review_observations", {
  id: text("id").primaryKey(),
  cycleId: text("cycle_id").notNull().references(() => strategyCycles.id),
  reviewId: text("review_id").notNull().references(() => annualReviews.id),
  actorUserId: text("actor_user_id").notNull(),
  actorRole: text("actor_role").notNull(),
  observation: text("observation").notNull(),
  evidenceJson: text("evidence_json").notNull().default("[]"),
  provenance: text("provenance").notNull(),
  createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => [index("idx_annual_observations_review").on(table.reviewId, table.createdAt)]);

// Sprint 10: a director approves an exact, immutable planning snapshot.
// This event does not itself generate or authorize a downloadable report.
export const planningBaselines = sqliteTable("planning_baselines", {
  id: text("id").primaryKey(),
  organizationId: text("organization_id").notNull().references(() => organizations.id),
  cycleId: text("cycle_id").notNull().references(() => strategyCycles.id),
  version: integer("version").notNull(),
  priorId: text("prior_id"),
  snapshotJson: text("snapshot_json").notNull(),
  snapshotSha256: text("snapshot_sha256").notNull(),
  manifestJson: text("manifest_json").notNull(),
  methodologyVersion: text("methodology_version").notNull(),
  approvedByMemberId: text("approved_by_member_id").notNull().references(() => members.id),
  approvedByUserId: text("approved_by_user_id").notNull(),
  rationale: text("rationale").notNull(),
  createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => [
  uniqueIndex("ux_planning_baselines_cycle_version").on(table.cycleId, table.version),
  index("idx_planning_baselines_org_cycle").on(table.organizationId, table.cycleId),
]);

// Sprint 10: append-only quarter decisions. The closed event contains the
// exact followup revisions and approved planning baseline for a future report.
export const followupPeriodEvents = sqliteTable("followup_period_events", {
  id: text("id").primaryKey(),
  organizationId: text("organization_id").notNull().references(() => organizations.id),
  cycleId: text("cycle_id").notNull().references(() => strategyCycles.id),
  quarterKey: text("quarter_key").notNull(),
  revision: integer("revision").notNull(),
  priorId: text("prior_id"),
  status: text("status").notNull(),
  planningBaselineId: text("planning_baseline_id").references(() => planningBaselines.id),
  sourceFollowupsJson: text("source_followups_json").notNull().default("[]"),
  snapshotJson: text("snapshot_json").notNull().default("{}"),
  snapshotSha256: text("snapshot_sha256").notNull().default(""),
  rationale: text("rationale").notNull(),
  decidedByMemberId: text("decided_by_member_id").notNull().references(() => members.id),
  decidedByUserId: text("decided_by_user_id").notNull(),
  createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => [
  uniqueIndex("ux_followup_period_revision").on(table.cycleId, table.quarterKey, table.revision),
  index("idx_followup_period_org_cycle").on(table.organizationId, table.cycleId, table.quarterKey),
]);

// Sprint 10: a report becomes visible only after its R2 bytes have been read
// back and checked. Rows are append-only; one source may have one PDF per
// renderer version, so a later accessibility fix never replaces an old file.
export const exportDocuments = sqliteTable("export_documents", {
  id: text("id").primaryKey(),
  organizationId: text("organization_id").notNull().references(() => organizations.id),
  cycleId: text("cycle_id").notNull().references(() => strategyCycles.id),
  reportType: text("report_type").notNull(),
  sourceId: text("source_id").notNull(),
  sourceVersion: integer("source_version").notNull(),
  sourceSha256: text("source_sha256").notNull(),
  baselineId: text("baseline_id").notNull().references(() => planningBaselines.id),
  baselineSha256: text("baseline_sha256").notNull(),
  sourceManifestJson: text("source_manifest_json").notNull(),
  renderVersion: text("render_version").notNull(),
  r2Key: text("r2_key").notNull(),
  pdfSha256: text("pdf_sha256").notNull(),
  byteSize: integer("byte_size").notNull(),
  createdByMemberId: text("created_by_member_id").notNull().references(() => members.id),
  createdByUserId: text("created_by_user_id").notNull(),
  createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => [
  uniqueIndex("ux_export_document_source").on(table.organizationId, table.cycleId,
    table.reportType, table.sourceId, table.renderVersion),
  index("idx_export_document_cycle").on(table.organizationId, table.cycleId, table.createdAt),
]);

// An issued annual cut is both the immutable source selection and its archived
// PDF. Four quarter/baseline pairs are fixed in sourceSnapshotJson; the row is
// created only after the R2 bytes have been read back and checked.
export const annualCutDocuments = sqliteTable("annual_cut_documents", {
  id: text("id").primaryKey(),
  organizationId: text("organization_id").notNull().references(() => organizations.id),
  cycleId: text("cycle_id").notNull().references(() => strategyCycles.id),
  periodStart: text("period_start").notNull(),
  periodEnd: text("period_end").notNull(),
  revision: integer("revision").notNull(),
  priorId: text("prior_id"),
  sourceSnapshotJson: text("source_snapshot_json").notNull(),
  sourceManifestJson: text("source_manifest_json").notNull(),
  sourceSha256: text("source_sha256").notNull(),
  renderVersion: text("render_version").notNull(),
  r2Key: text("r2_key").notNull(),
  pdfSha256: text("pdf_sha256").notNull(),
  byteSize: integer("byte_size").notNull(),
  rationale: text("rationale").notNull(),
  createdByMemberId: text("created_by_member_id").notNull().references(() => members.id),
  createdByUserId: text("created_by_user_id").notNull(),
  createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => [
  uniqueIndex("ux_annual_cut_revision").on(table.organizationId, table.cycleId,
    table.periodStart, table.revision),
  uniqueIndex("ux_annual_cut_source").on(table.organizationId, table.cycleId,
    table.periodStart, table.sourceSha256, table.renderVersion),
  index("idx_annual_cut_cycle_period").on(table.organizationId, table.cycleId,
    table.periodStart),
]);
