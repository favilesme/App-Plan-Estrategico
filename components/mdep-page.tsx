import Link from "next/link";
import { actionPriorityConflict } from "@/lib/action-priority";
import { redirect } from "next/navigation";
import { chatGPTSignInPath } from "@/app/chatgpt-auth";
import { approveMdep, reviewMdep, saveFocusDetail, saveMdepAffinity, saveMdepCondition,
  saveMdepContext, saveMdepCriterion, saveMdepDirectionBrief, startMdep, suggestMdepAffinities, voteMdep } from "@/app/strategy-actions";
import { AccessNotice } from "@/components/access-notice";
import { AppShell } from "@/components/app-shell";
import { canRead, getActor } from "@/lib/authz";
import { matrixVoteState } from "@/lib/foda-matrix";
import { parseAffinitySuggestions, readableEvidenceRationale } from "@/lib/mdep-affinity-draft";
import { CRITERIA, DIRECTIONS, DIRECTION_LABELS, directionResult, displayScore, mdepRecommendation,
  viabilityScore, type Direction } from "@/lib/mdep";
import { getFodaSet } from "@/lib/sprint3";
import { getMatrixSource, getMatrixVersions } from "@/lib/sprint4";
import { getActionSet, getAffinities, getAffinityDrafts, getConditions, getCriteria, getDirectionBriefs, getMdep, getMdepVotes,
  getStrategicActions, latestGate, type Affinity, type Condition, type Criterion, type DirectionBrief, type MdepAssessment,
  type StrategicAction } from "@/lib/sprint5";
import { getCurrentCycle, getMembers, getOrganization } from "@/lib/workspace";

const input = "mt-1 w-full rounded-lg border border-[#C9C5BF] bg-white px-3 py-2 text-sm text-[#192538]";
const button = "rounded-lg bg-[#192538] px-4 py-2 text-sm font-semibold text-white hover:bg-[#344052]";
const card = "rounded-2xl border border-[#E6DFD6] bg-white p-5";
const parse = (raw: string) => { try { return JSON.parse(raw) as string[]; } catch { return []; } };
const porterErrors: Record<string, string> = {
  ai: "No se pudo generar el borrador de IA. Las afinidades ya guardadas permanecen registradas; puedes revisar la causa e intentarlo de nuevo.",
  ai_service: "El servicio de IA no respondió correctamente. Las afinidades guardadas permanecen registradas; inténtalo de nuevo más tarde.",
  ai_timeout: "La generación de IA tardó demasiado. Las afinidades guardadas permanecen registradas; inténtalo de nuevo.",
  ai_response: "La IA no devolvió un borrador completo y verificable. Las afinidades guardadas permanecen registradas; inténtalo de nuevo.",
  ai_unavailable: "La generación de IA no está disponible en este momento. Las afinidades guardadas permanecen registradas.",
  affinity: "No se guardó la afinidad. Indica una nota de 0 a 3, una justificación de al menos 10 caracteres y al menos una evidencia de la acción.",
  vote: "No se registró la deliberación. Revisa en la sección 6 si hay una dirección elegible y completa la justificación.",
  vote_incomplete: "La MDEP aún tiene información pendiente. Completa contexto, valoraciones, condiciones y fichas antes de deliberar.",
  vote_blocked: "La dirección propuesta está bloqueada por su condición obligatoria. Valida la evidencia antes de registrarla como propuesta elegible.",
  vote_rationale: "La justificación de la deliberación debe tener entre 10 y 1500 caracteres.",
  voted: "Ya registraste tu participación en esta versión de la MDEP.",
  stale: "La valoración cambió en otra sesión. Actualiza la página y revisa los datos antes de guardar.",
};

export async function MdepPage({ searchParams }: { searchParams: Promise<{ error?: string; saved?: string; approved?: string; suggested?: string; action?: string; criterion?: string; condition?: string; brief?: string }> }) {
  const query = await searchParams;
  const actor = await getActor();
  if (!actor) redirect(chatGPTSignInPath("/modulos/porter"));
  if (!canRead(actor.role)) return <AccessNotice configured={actor.role !== "unconfigured"} />;
  const org = await getOrganization();
  const cycle = org && await getCurrentCycle(org.id);
  const foda = cycle && await getFodaSet(cycle.id);
  const matrix = foda && (await getMatrixVersions(foda.id)).find((m) => m.set_version === foda.version);
  const source = matrix && await getMatrixSource(matrix.source_snapshot_id);
  const set = matrix && await getActionSet(matrix.id);
  const mdep = set && await getMdep(set.id);
  const [actions, affinities, drafts, criteria, conditions, briefs, votes, members] = await Promise.all([
    set ? getStrategicActions(set.id) : Promise.resolve([]), mdep ? getAffinities(mdep.id) : Promise.resolve([]),
    mdep ? getAffinityDrafts(mdep.id) : Promise.resolve([]),
    mdep ? getCriteria(mdep.id) : Promise.resolve([]), mdep ? getConditions(mdep.id) : Promise.resolve([]),
    mdep ? getDirectionBriefs(mdep.id) : Promise.resolve([]),
    mdep ? getMdepVotes(mdep.id, mdep.revision) : Promise.resolve([]), org ? getMembers(org.id) : Promise.resolve([]),
  ]);
  const priorityConflicts = actions.filter(actionPriorityConflict);
  const evidenceById = new Map(source?.data.factors.flatMap((factor) =>
    factor.evidence.map((item) => [item.id, {
      factorCode: factor.code, statement: item.statement,
      sourceDetail: item.source_detail, period: item.period,
    }] as const)) ?? []);
  const results = DIRECTIONS.map((d) => directionResult(actions.map((a) => ({ id: a.id, priority: a.priority })),
    affinities.map((a) => ({ action_id: a.action_id, direction: a.direction, score: a.score })),
    criteria.filter((c) => c.scope === "general").map((c) => ({ direction: c.direction, criterion_key: c.criterion_key, score: c.score })),
    conditions.map((c) => ({ direction: c.direction, status: c.status })), d));
  const recommendation = mdepRecommendation(results);
  const canEdit = mdep?.status === "draft" && members.some((m) => m.id === actor.memberId && m.status === "active" && m.is_leader);
  const isDirector = canEdit && members.some((m) => m.id === actor.memberId && m.is_director);
  const voteState = matrixVoteState(votes.map((v) => ({ ...v, matrix_id: v.assessment_id, matrix_revision: v.assessment_revision,
    decision: "validated" as const })), members);
  const review = cycle && mdep ? await latestGate(cycle.id, "porter.mdep", `${mdep.id}:r${mdep.revision}`) : null;
  const allComplete = Boolean(mdep && mdep.competitive_context.length >= 20 && results.every((r) => r.score !== null &&
    conditions.some((c) => c.direction === r.direction) && briefs.some((b) => b.direction === r.direction)));
  const eligibleResults = results.filter((r) => r.eligible);
  const contextRecorded = Boolean(mdep?.competitive_context.trim());
  const focusRecorded = Boolean(mdep?.focus_segment && mdep.focus_advantage && mdep.focus_exclusions);
  const segmentCriteria = criteria.filter((c) => c.scope === "segment");
  const segmentScores = { costes: viabilityScore(segmentCriteria, "costes"), diferenciacion: viabilityScore(segmentCriteria, "diferenciacion") };
  return <AppShell active="porter"><div className="mx-auto w-full min-w-0 max-w-6xl space-y-6 px-5 py-8 lg:px-9">
    <Link href="/modulos/formulacion" className="text-sm font-semibold text-[#192538] underline">← Acciones estratégicas</Link>
    <header><p className="text-xs font-semibold uppercase tracking-widest text-[#5A626F]">Sprint 5 · MDEP piloto 1.1</p>
      <h1 className="mt-2 font-serif text-3xl text-[#192538]">Dirección competitiva</h1>
      <p className="mt-3 max-w-3xl text-sm leading-6 text-[#5A626F]">Compara costes, diferenciación y enfoque con la metodología experimental de Anima Praxis. Las categorías competitivas vienen de Porter; las escalas, el 60/40 y los umbrales son del piloto. Toda recomendación requiere evidencia y decisión del cliente.</p></header>
    {query.error && <p role="alert" className="rounded-lg bg-[#FBF0EA] p-3 text-sm text-[#7E3527]">{porterErrors[query.error] ?? `No se completó la operación (${query.error}). Revisa la información y la versión de trabajo.`}</p>}
    {query.saved && <p role="status" className="rounded-lg bg-[#EAF3EC] p-3 text-sm text-[#31523B]">{actions.some((a) => a.id === query.saved) ? "Afinidad guardada. La valoración permanece pendiente de la revisión final MDEP." : query.saved === "criterion" ? "Criterio registrado. Puedes revisarlo y abrir Editar criterio si necesitas cambiarlo." : query.saved === "condition" ? "Condición registrada. Puedes revisarla y abrir Editar condición si necesitas cambiarla." : query.saved === "context" ? "Contexto competitivo registrado. Puedes abrir Editar contexto si necesitas revisarlo." : query.saved === "brief" ? "Ficha estratégica registrada. Puedes abrir Editar ficha si necesitas revisarla." : query.saved === "focus" ? "Enfoque del segmento registrado. Puedes abrir Editar enfoque si necesitas revisarlo." : "Valoración guardada con trazabilidad."}</p>}
    {query.suggested && <p role="status" className="rounded-lg bg-[#FBF5EB] p-3 text-sm text-[#192538]">Borrador de IA generado para la acción indicada. Revisa y guarda cada afinidad para convertirla en valoración del equipo.</p>}
    {query.approved && <p role="status" className="text-sm text-[#31523B]">Dirección estratégica aprobada por Dirección.</p>}
    {!set || set.status !== "approved" ? <section className={card}><h2 className="font-semibold">Acciones pendientes</h2><p className="mt-2 text-sm">La lista de acciones y prioridades debe estar aprobada antes de calcular la MDEP.</p><Link href="/modulos/formulacion" className="mt-3 inline-block text-sm underline">Abrir formulación</Link></section> : !mdep ?
      <section className={card}><h2 className="font-semibold">Iniciar MDEP</h2><p className="my-3 text-sm">Unidad: {set.business_unit} · Oferta: {set.offer} · Mercado: {set.market}. Se usarán las {actions.length} acciones aprobadas.</p>
        {priorityConflicts.length > 0 ? <p role="alert" className="rounded-lg bg-[#FBF5EB] p-3 text-sm">Hay una prioridad escrita que contradice el valor Pᵢ guardado. <Link href="/modulos/formulacion" className="font-semibold underline">Revisar acciones</Link> antes de calcular.</p> : members.some((m) => m.id === actor.memberId && m.is_leader) && <form action={startMdep}><button className={button}>Iniciar comparación</button></form>}</section> : <>
      <section id="contexto-competitivo" className={card}><h2 className="text-lg font-semibold text-[#192538]">1. Contexto competitivo</h2>
        <p className="mt-2 text-sm">Registra solo datos disponibles sobre rivalidad, nuevos entrantes, clientes, proveedores y sustitutos. Señala [FALTA] cuando no haya información suficiente; una objeción material debe quedar visible en la deliberación.</p>
        {contextRecorded && <><p className="mt-3 rounded-lg bg-[#EAF3EC] p-3 text-sm text-[#31523B]">Contexto registrado · {mdep.status === "approved" ? "incluido en la MDEP aprobada" : "pendiente de revisión final MDEP"}.</p>
          <p className="mt-3 whitespace-pre-wrap text-sm leading-6">{mdep.competitive_context}</p></>}
        {canEdit && (contextRecorded ? <details className="mt-3 rounded-lg border border-[#C9C5BF] p-3"><summary className="cursor-pointer text-sm font-semibold text-[#192538]">Editar contexto</summary><form action={saveMdepContext} className="mt-3 space-y-2"><input type="hidden" name="assessment_id" value={mdep.id}/><input type="hidden" name="revision" value={mdep.revision}/>
          <label className="block text-sm">Contexto competitivo<textarea name="competitive_context" defaultValue={mdep.competitive_context} className={input} rows={4} minLength={20} maxLength={3000} required/></label><button className={button}>Guardar cambios</button></form></details> :
          <form action={saveMdepContext} className="mt-3 space-y-2"><input type="hidden" name="assessment_id" value={mdep.id}/><input type="hidden" name="revision" value={mdep.revision}/>
            <label className="block text-sm">Contexto competitivo<textarea name="competitive_context" className={input} rows={4} minLength={20} maxLength={3000} required placeholder="Datos competitivos disponibles y vacíos de evidencia"/></label><button className={button}>Guardar contexto</button></form>)}
        {!contextRecorded && !canEdit && <p className="mt-3 text-sm text-[#5A626F]">[FALTA] Contexto competitivo pendiente.</p>}</section>
      <section className={card}><h2 className="text-lg font-semibold text-[#192538]">2. Afinidad de cada acción</h2>
        <p className="mt-2 text-sm text-[#5A626F]">0 sin relación · 1 indirecta · 2 significativa · 3 directa. La nota no mide viabilidad. Toda acción aprobada entra en el denominador, incluso con afinidad 0.</p>
        <div className="mt-4 space-y-3">{actions.map((action, index) => <details key={action.id} id={`accion-${action.id}`} open={query.suggested === action.id || query.saved === action.id || query.action === action.id} className="rounded-xl border p-4"><summary className="cursor-pointer text-sm font-semibold text-[#192538]">A{String(index+1).padStart(2,"0")} · Pᵢ {action.priority} · {action.statement}</summary>
          <p className="mt-2 text-xs">{action.quadrant} · {action.expected_effect} · Factores {parse(action.factor_ids_json).length} · Evidencias {parse(action.evidence_ids_json).length}</p>
          {canEdit && <form action={suggestMdepAffinities} className="mt-3"><input type="hidden" name="assessment_id" value={mdep.id}/><input type="hidden" name="revision" value={mdep.revision}/><input type="hidden" name="action_id" value={action.id}/><button className={button}>{drafts.some((d) => d.action_id === action.id) ? "Regenerar borrador de IA" : "Generar borrador de afinidades con IA"}</button><p className="mt-1 text-xs text-[#5A626F]">El borrador no modifica las afinidades guardadas.</p></form>}
          <div className="mt-3 grid gap-3 lg:grid-cols-3">{DIRECTIONS.map((direction) => <AffinityForm key={direction} mdep={mdep} action={action} direction={direction}
            current={affinities.find((a) => a.action_id === action.id && a.direction === direction)}
            draft={parseAffinitySuggestions(drafts.find((d) => d.action_id === action.id)?.suggestions_json ?? "[]").find((s) => s.direction === direction)}
            evidenceById={evidenceById} canEdit={Boolean(canEdit)}/>)}</div></details>)}</div></section>
      <section className={card}><h2 className="text-lg font-semibold text-[#192538]">3. Viabilidad competitiva</h2>
        <p className="mt-2 text-sm text-[#5A626F]">Cada criterio se valora de 0 a 4 con fuente y fundamento. [FALTA] no se registra como cero.</p>
        <div className="mt-4 grid gap-4 xl:grid-cols-3">{DIRECTIONS.map((direction) => <div key={direction} className="rounded-xl border p-4"><h3 className="font-semibold">{DIRECTION_LABELS[direction]}</h3>
          <div className="mt-3 space-y-2">{CRITERIA[direction].map((criterion) => <CriterionForm key={criterion.key} mdep={mdep} direction={direction} criterion={criterion}
            current={criteria.find((c) => c.scope === "general" && c.direction === direction && c.criterion_key === criterion.key)} canEdit={Boolean(canEdit)} recentlySaved={query.criterion === `general-${direction}-${criterion.key}`}/>)}</div>
          <ConditionForm mdep={mdep} direction={direction} current={conditions.find((c) => c.direction === direction)} canEdit={Boolean(canEdit)} recentlySaved={query.condition === direction}/>
        </div>)}</div></section>
      <section className={card}><h2 className="text-lg font-semibold text-[#192538]">4. Matriz de decisión estratégica</h2>
        <p className="mt-2 text-sm">Cálculo: 60 % afinidad FODA + 40 % viabilidad. Se conserva la precisión interna y se muestra un decimal. Las tres afinidades se calculan de forma independiente.</p>
        <div className="mt-4 overflow-x-auto"><table className="w-full min-w-[650px] border-collapse text-left text-sm"><thead><tr className="border-b text-[#5A626F]"><th className="p-2">Dirección</th><th className="p-2">Afinidad</th><th className="p-2">Viabilidad</th><th className="p-2">MDEP</th><th className="p-2">Condición</th></tr></thead>
          <tbody>{results.map((r) => <tr key={r.direction} className="border-b"><td className="p-2 font-semibold">{DIRECTION_LABELS[r.direction]}</td><td className="p-2">{displayScore(r.affinity)}</td><td className="p-2">{displayScore(r.viability)}</td><td className="p-2">{displayScore(r.score)}</td><td className="p-2">{r.status}</td></tr>)}</tbody></table></div>
        <p className="mt-4 rounded-lg bg-[#FBF5EB] p-3 text-sm font-semibold">Lectura metodológica: {recommendation.label}{recommendation.direction ? ` · ${DIRECTION_LABELS[recommendation.direction]}` : ""}. Es una hipótesis para validar, no una elección automática.</p>
        <p className="mt-2 text-xs text-[#5A626F]">Ventaja en costes requiere menor coste estructural y valor aceptable; diferenciación requiere valor reconocido por clientes; enfoque requiere segmento delimitado, necesidades distintas y actividades adaptadas. Una condición pendiente bloquea la recomendación aunque la cifra sea alta.</p>
        <div className="mt-4 grid gap-3 lg:grid-cols-3">{DIRECTIONS.map((direction) => <DirectionBriefForm key={direction} mdep={mdep} direction={direction}
          current={briefs.find((b) => b.direction === direction)} actions={actions} affinities={affinities}
          factorMap={new Map(source?.data.factors.map((f) => [f.id, { code: f.code, axis: f.axis, description: f.description }]) ?? [])}
          canEdit={Boolean(canEdit)} recentlySaved={query.brief === direction}/>)}</div></section>
      <section id="enfoque-segmento" className={card}><h2 className="text-lg font-semibold text-[#192538]">5. Si se considera enfoque</h2>
        <p className="mt-2 text-sm">Compara costes y diferenciación **dentro del segmento**. Los puntajes generales de esas direcciones no se reutilizan.</p>
        <p className="mt-2 text-sm">Viabilidad específica: costes {displayScore(segmentScores.costes)} · diferenciación {displayScore(segmentScores.diferenciacion)}. Son apoyos para deliberar, no una selección automática.</p>
        <div className="mt-3 grid gap-3 xl:grid-cols-2">{(["costes", "diferenciacion"] as const).map((direction) => <details key={direction} open={query.criterion?.startsWith(`segment-${direction}-`) || undefined} className="rounded-xl border p-3"><summary className="cursor-pointer font-semibold">En el segmento: {DIRECTION_LABELS[direction]}</summary>
          {CRITERIA[direction].map((criterion) => <CriterionForm key={criterion.key} mdep={mdep} direction={direction} criterion={criterion}
            current={criteria.find((c) => c.scope === "segment" && c.direction === direction && c.criterion_key === criterion.key)} canEdit={Boolean(canEdit)} scope="segment" recentlySaved={query.criterion === `segment-${direction}-${criterion.key}`}/>)}</details>)}</div>
        {focusRecorded && <div className="mt-4 space-y-2 text-sm"><p className="rounded-lg bg-[#EAF3EC] p-3 text-[#31523B]">Enfoque del segmento registrado · {mdep.status === "approved" ? "incluido en la MDEP aprobada" : "pendiente de revisión final MDEP"}.</p>
          <p><strong>Segmento delimitado:</strong> {mdep.focus_segment}</p><p><strong>Ventaja considerada:</strong> {mdep.focus_advantage === "costes" ? "Costes en el segmento" : "Diferenciación en el segmento"}</p>
          <p className="whitespace-pre-wrap"><strong>Necesidades, actividades y exclusiones:</strong> {mdep.focus_exclusions}</p></div>}
        {canEdit && (focusRecorded ? <details className="mt-4 rounded-lg border border-[#C9C5BF] p-3"><summary className="cursor-pointer text-sm font-semibold text-[#192538]">Editar enfoque</summary>
          <form action={saveFocusDetail} className="mt-3 space-y-2"><input type="hidden" name="assessment_id" value={mdep.id}/><input type="hidden" name="revision" value={mdep.revision}/>
            <label className="block text-sm">Segmento delimitado<textarea name="segment" defaultValue={mdep.focus_segment ?? ""} className={input} minLength={10} maxLength={800} required/></label>
            <label className="block text-sm">Ventaja considerada<select name="advantage" defaultValue={mdep.focus_advantage ?? ""} className={input} required><option value="">Pendiente</option><option value="costes">Costes en el segmento</option><option value="diferenciacion">Diferenciación en el segmento</option></select></label>
            <label className="block text-sm">Necesidades atendidas, actividades adaptadas y exclusiones<textarea name="exclusions" defaultValue={mdep.focus_exclusions ?? ""} className={input} minLength={10} maxLength={800} required/></label>
            <button className={button}>Guardar cambios</button></form></details> :
          <form action={saveFocusDetail} className="mt-4 space-y-2"><input type="hidden" name="assessment_id" value={mdep.id}/><input type="hidden" name="revision" value={mdep.revision}/>
            <label className="block text-sm">Segmento delimitado<textarea name="segment" defaultValue={mdep.focus_segment ?? ""} className={input} minLength={10} maxLength={800} required/></label>
            <label className="block text-sm">Ventaja considerada<select name="advantage" defaultValue={mdep.focus_advantage ?? ""} className={input} required><option value="">Pendiente</option><option value="costes">Costes en el segmento</option><option value="diferenciacion">Diferenciación en el segmento</option></select></label>
            <label className="block text-sm">Necesidades atendidas, actividades adaptadas y exclusiones<textarea name="exclusions" defaultValue={mdep.focus_exclusions ?? ""} className={input} minLength={10} maxLength={800} required/></label>
            <button className={button}>Guardar enfoque</button></form>)}
        {!focusRecorded && !canEdit && <p className="mt-4 text-sm text-[#5A626F]">[FALTA] Enfoque del segmento pendiente.</p>}</section>
      <section id="deliberacion" className={card}><h2 className="text-lg font-semibold text-[#192538]">6. Deliberación, revisión y decisión</h2>
        <p className="mt-2 text-sm">{votes.length} participaciones · mínimo 3, incluido el máximo director. {voteState.ready ? "Quórum alcanzado." : "Quórum pendiente."}</p>
        {votes.map((v) => <p key={v.id} className="mt-1 text-xs text-[#5A626F]">{members.find((m) => m.id === v.member_id)?.display_name ?? "Miembro"}: {DIRECTION_LABELS[v.direction]} · {v.rationale}</p>)}
        {review && <p className="mt-3 rounded-lg bg-[#FAF8F4] p-3 text-sm">Consultor: {review.status} · {review.rationale}</p>}
        {canEdit && !allComplete && <p className="mt-4 rounded-lg bg-[#FBF5EB] p-3 text-sm">La deliberación se habilitará cuando estén completos el contexto, las afinidades, los 12 criterios, las tres condiciones obligatorias y las tres fichas estratégicas.</p>}
        {canEdit && allComplete && eligibleResults.length === 0 && <div className="mt-4 rounded-lg bg-[#FBF5EB] p-3 text-sm"><p className="font-semibold">Todavía no hay una dirección elegible para registrar una propuesta.</p>
          <p className="mt-1">Una puntuación MDEP no elimina el bloqueo de una condición obligatoria. Revisa la evidencia de cada condición antes de deliberar.</p>
          <ul className="mt-2 list-disc pl-5">{results.map((r) => <li key={r.direction}>{DIRECTION_LABELS[r.direction]}: {r.status}</li>)}</ul></div>}
        {canEdit && allComplete && eligibleResults.length > 0 && !votes.some((v) => v.member_id === actor.memberId) && <form action={voteMdep} className="mt-4 space-y-2"><input type="hidden" name="assessment_id" value={mdep.id}/><input type="hidden" name="revision" value={mdep.revision}/>
          <label className="block text-sm">Dirección que propones<select name="direction" className={input} defaultValue="" required><option value="">Selecciona una dirección elegible</option>{eligibleResults.map((r) => <option key={r.direction} value={r.direction}>{DIRECTION_LABELS[r.direction]}</option>)}</select></label>
          <label className="block text-sm">Justificación<textarea name="rationale" className={input} minLength={10} maxLength={1500} required/></label><button className={button}>Registrar deliberación</button></form>}
        {actor.role === "consultant" && allComplete && voteState.ready && !review && <form action={reviewMdep} className="mt-4 space-y-2"><input type="hidden" name="assessment_id" value={mdep.id}/><input type="hidden" name="revision" value={mdep.revision}/>
          <p className="text-sm">Revisa prioridades, afinidades, fuentes, contradicciones y condiciones obligatorias.</p><label className="block text-sm">Decisión de revisión<select name="decision" className={input}><option value="approved">Aprobar revisión</option><option value="changes_requested">Solicitar cambios</option></select></label>
          <label className="block text-sm">Fundamento y observaciones<textarea name="rationale" className={input} minLength={10} maxLength={1500} required placeholder="Fundamento y observaciones"/></label><button className={button}>Registrar revisión metodológica</button></form>}
        {isDirector && review?.status === "approved" && voteState.ready && <form action={approveMdep} className="mt-4 space-y-2"><input type="hidden" name="assessment_id" value={mdep.id}/><input type="hidden" name="revision" value={mdep.revision}/>
          <label className="block text-sm">Dirección elegida<select name="direction" className={input}>{results.filter((r) => r.eligible).map((r) => <option key={r.direction} value={r.direction}>{DIRECTION_LABELS[r.direction]}</option>)}</select></label>
          <label className="block text-sm">Justificación, elecciones y actividades necesarias<textarea name="rationale" className={input} minLength={20} maxLength={2000} required/></label><button className={button}>Aprobar dirección estratégica</button></form>}
        {mdep.status === "approved" && <p className="mt-4 rounded-lg bg-[#EAF3EC] p-3 text-sm font-semibold">Decisión del cliente: {DIRECTION_LABELS[mdep.choice_direction!]} · {mdep.choice_rationale}</p>}
      </section>
    </>}
  </div></AppShell>;
}

function AffinityForm({ mdep, action, direction, current, draft, evidenceById, canEdit }: { mdep: MdepAssessment; action: StrategicAction;
  direction: Direction; current?: Affinity; draft?: { score: number; rationale: string; evidence_ids: string[] };
  evidenceById: ReadonlyMap<string, { factorCode: string; statement: string; sourceDetail: string; period: string }>;
  canEdit: boolean }) {
  const evidence = parse(action.evidence_ids_json), selected = parse(current?.evidence_ids_json ?? "[]");
  const editor = canEdit && <form key={JSON.stringify([current?.version, draft])} action={saveMdepAffinity} className="mt-2 space-y-2"><input type="hidden" name="assessment_id" value={mdep.id}/><input type="hidden" name="revision" value={mdep.revision}/><input type="hidden" name="action_id" value={action.id}/><input type="hidden" name="direction" value={direction}/>
      <label className="block">Nota de afinidad (0 a 3)<select name="score" aria-label={`Nota de afinidad de ${DIRECTION_LABELS[direction]} para ${action.statement}`} className={input} defaultValue={current?.score ?? draft?.score ?? ""} required><option value="">[FALTA]</option>{[0,1,2,3].map((v) => <option key={v} value={v}>{v}</option>)}</select></label>
      <label className="block">Fundamento de la afinidad<textarea name="rationale" aria-label={`Fundamento de afinidad de ${DIRECTION_LABELS[direction]} para ${action.statement}`} className={input} defaultValue={readableEvidenceRationale(current?.rationale ?? draft?.rationale ?? "", evidenceById)} minLength={10} maxLength={1000} required placeholder="Relación de la acción con esta dirección"/></label>
      <fieldset><legend className="font-semibold">Evidencias de la acción</legend><div className="mt-1 space-y-2">{evidence.map((id) => {
        const item = evidenceById.get(id);
        return <label key={id} className="flex items-start gap-2 rounded-lg border border-[#E6DFD6] bg-white p-2 text-xs leading-5">
          <input type="checkbox" name="evidence_id" value={id} defaultChecked={selected.includes(id) || (!current && Boolean(draft?.evidence_ids.includes(id)))} className="mt-1 shrink-0"/>
          <span className="min-w-0 break-words">{item ? <><span className="font-semibold">{item.factorCode} · {item.statement}</span><span className="block text-[#5A626F]">Fuente: {item.sourceDetail} · Período: {item.period}</span></> : <span className="text-[#933F34]">Evidencia no disponible en la matriz aprobada · referencia {id}</span>}</span>
        </label>;
      })}</div></fieldset>
      <button className={button}>{current ? "Guardar cambios" : "Guardar afinidad"}</button></form>;
  return <div className="rounded-lg bg-[#FAF8F4] p-3 text-xs"><h4 className="font-semibold">{DIRECTION_LABELS[direction]} · {current ? `Guardada: ${current.score}/3` : "[FALTA]"}</h4>
    {current ? <><p className="mt-1 rounded bg-[#EAF3EC] p-2 text-[#31523B]">Valoración registrada · {mdep.status === "approved" ? "incluida en la MDEP aprobada" : "pendiente de revisión final MDEP"}.</p><p className="mt-2">{readableEvidenceRationale(current.rationale, evidenceById)}</p><p className="mt-1 text-[#5A626F]">Evidencias vinculadas: {selected.length}</p></> :
      draft && <p className="mt-2 rounded bg-[#FBF5EB] p-2">Borrador IA: {draft.score} · {readableEvidenceRationale(draft.rationale, evidenceById)}</p>}
    {current && canEdit ? <details className="mt-3 rounded-lg border border-[#C9C5BF] bg-white p-2"><summary className="cursor-pointer font-semibold text-[#192538]">Editar afinidad</summary>{editor}</details> : editor}
  </div>;
}

function CriterionForm({ mdep, direction, criterion, current, canEdit, scope="general", recentlySaved=false }: { mdep: MdepAssessment; direction: Direction;
  criterion: { key: string; label: string; why: string }; current?: Criterion; canEdit: boolean; scope?: "general" | "segment"; recentlySaved?: boolean }) {
  const criterionId = `criterio-${scope}-${direction}-${criterion.key}`;
  const editor = canEdit && <form action={saveMdepCriterion} className="mt-2 space-y-2"><input type="hidden" name="assessment_id" value={mdep.id}/><input type="hidden" name="revision" value={mdep.revision}/><input type="hidden" name="direction" value={direction}/><input type="hidden" name="criterion_key" value={criterion.key}/><input type="hidden" name="scope" value={scope}/>
      <label className="block">Nota del criterio (0 a 4)<select name="score" aria-label={`Nota de ${criterion.label} para ${DIRECTION_LABELS[direction]} ${scope === "segment" ? "en el segmento" : "general"}`} className={input} defaultValue={current?.score ?? ""} required><option value="">[FALTA]</option>{[0,1,2,3,4].map((v) => <option key={v} value={v}>{v}</option>)}</select></label>
      <label className="block">Fundamento<textarea name="rationale" aria-label={`Fundamento de ${criterion.label} para ${DIRECTION_LABELS[direction]}`} className={input} defaultValue={current?.rationale ?? ""} minLength={10} maxLength={1000} required placeholder="Por qué merece esta nota"/></label>
      <label className="block">Fuente y verificación<input name="source_detail" aria-label={`Fuente de ${criterion.label} para ${DIRECTION_LABELS[direction]}`} className={input} defaultValue={current?.source_detail ?? ""} minLength={8} maxLength={1000} required placeholder="Fuente, fecha y grado de verificación"/></label>
      <button className={button}>{current ? "Guardar cambios" : "Guardar criterio"}</button></form>;
  return <details id={criterionId} open={recentlySaved || undefined} className="rounded-lg border p-2 text-xs"><summary className="cursor-pointer font-semibold">{criterion.label} · {current ? `Registrado: ${current.score}/4` : "[FALTA]"}</summary><p className="mt-1 text-[#5A626F]">{criterion.why}</p>
    {current && <><p className="mt-2 rounded bg-[#EAF3EC] p-2 text-[#31523B]">Valoración registrada · {mdep.status === "approved" ? "incluida en la MDEP aprobada" : "pendiente de revisión final MDEP"}.</p>
      <p className="mt-2">{current.rationale}</p><p className="mt-1 text-[#5A626F]">Fuente: {current.source_detail}</p></>}
    {current && canEdit ? <details className="mt-3 rounded-lg border border-[#C9C5BF] bg-white p-2"><summary className="cursor-pointer font-semibold text-[#192538]">Editar criterio</summary>{editor}</details> : editor}
  </details>;
}

function ConditionForm({ mdep, direction, current, canEdit, recentlySaved=false }: { mdep: MdepAssessment; direction: Direction; current?: Condition; canEdit: boolean; recentlySaved?: boolean }) {
  const statusLabel: Record<Condition["status"], string> = { pending: "Pendiente de evidencia", met: "Cumplida", unmet: "Incumplida" };
  const editor = canEdit && <form action={saveMdepCondition} className="mt-2 space-y-2"><input type="hidden" name="assessment_id" value={mdep.id}/><input type="hidden" name="revision" value={mdep.revision}/><input type="hidden" name="direction" value={direction}/>
      <label className="block">Estado de la condición<select name="status" aria-label={`Estado de la condición obligatoria de ${DIRECTION_LABELS[direction]}`} className={input} defaultValue={current?.status ?? "pending"}><option value="pending">Pendiente de evidencia</option><option value="met">Cumplida</option><option value="unmet">Incumplida</option></select></label>
      <label className="block">Fundamento<textarea name="rationale" aria-label={`Fundamento de la condición de ${DIRECTION_LABELS[direction]}`} className={input} defaultValue={current?.rationale ?? ""} minLength={10} maxLength={1000} required placeholder="Fundamento"/></label>
      <label className="block">Fuente y verificación<input name="source_detail" aria-label={`Fuente de la condición de ${DIRECTION_LABELS[direction]}`} className={input} defaultValue={current?.source_detail ?? ""} minLength={8} maxLength={1000} required placeholder="Fuente, fecha y verificación"/></label>
      <button className={button}>{current ? "Guardar cambios" : "Guardar condición"}</button></form>;
  return <details id={`condicion-${direction}`} open={recentlySaved || undefined} className="mt-3 rounded-lg border border-[#D6A871] p-3 text-xs"><summary className="cursor-pointer font-semibold">Condición obligatoria · {current ? `Registrada: ${statusLabel[current.status]}` : "[FALTA]"}</summary>
    <p className="mt-1">{direction === "costes" ? "Menor coste estructural relativo y valor aceptable." : direction === "diferenciacion" ? "El cliente reconoce y valora la diferencia." : "Segmento definido, necesidades distintas y actividades adaptadas."}</p>
    {current && <><p className="mt-2 rounded bg-[#EAF3EC] p-2 text-[#31523B]">Condición registrada · {statusLabel[current.status]} · {mdep.status === "approved" ? "incluida en la MDEP aprobada" : "pendiente de revisión final MDEP"}.</p>
      <p className="mt-2">{current.rationale}</p><p className="mt-1 text-[#5A626F]">Fuente: {current.source_detail}</p></>}
    {current && canEdit ? <details className="mt-3 rounded-lg border border-[#C9C5BF] bg-white p-2"><summary className="cursor-pointer font-semibold text-[#192538]">Editar condición</summary>{editor}</details> : editor}
  </details>;
}

function DirectionBriefForm({ mdep, direction, current, actions, affinities, factorMap, canEdit, recentlySaved=false }: {
  mdep: MdepAssessment; direction: Direction; current?: DirectionBrief; actions: StrategicAction[]; affinities: Affinity[];
  factorMap: Map<string, { code: string; axis: string; description: string }>; canEdit: boolean; recentlySaved?: boolean;
}) {
  const related = actions.map((action) => ({ action, affinity: affinities.find((a) => a.action_id === action.id && a.direction === direction) }))
    .filter((x) => x.affinity && x.affinity.score > 0);
  const factorIds = [...new Set(related.flatMap(({ action }) => parse(action.factor_ids_json)))];
  const editor = canEdit && <form action={saveMdepDirectionBrief} className="mt-3 space-y-2"><input type="hidden" name="assessment_id" value={mdep.id}/><input type="hidden" name="revision" value={mdep.revision}/><input type="hidden" name="direction" value={direction}/>
    {([['advantages','Ventajas'],['risks','Riesgos'],['required_capabilities','Capacidades necesarias'],['operational_implications','Implicaciones operativas'],['market_coherence','Coherencia entre ventaja, mercado y actividades']] as const).map(([name,label]) =>
      <label key={name} className="block text-xs">{label}<textarea name={name} defaultValue={current?.[name] ?? ""} className={input} minLength={10} maxLength={1500} required/></label>)}
    <button className={button}>{current ? "Guardar cambios" : "Guardar ficha"}</button></form>;
  return <details id={`ficha-${direction}`} open={recentlySaved || undefined} className="rounded-xl border p-4"><summary className="cursor-pointer font-semibold">{DIRECTION_LABELS[direction]} · {current ? "Ficha registrada" : "Ficha pendiente"}</summary>
    <p className="mt-2 text-xs text-[#5A626F]">Acciones que aportan: {related.length ? related.map(({ action }) => action.statement).join("; ") : "[FALTA]"}</p>
    <div className="mt-2 space-y-1 text-xs">{["F","D","O","A"].map((axis) => <p key={axis}><strong>{axis}:</strong> {factorIds.map((id) => factorMap.get(id)).filter((f) => f?.axis === axis).map((f) => `${f?.code} ${f?.description}`).join("; ") || "[FALTA]"}</p>)}</div>
    <p className="mt-2 text-xs">Evidencias vinculadas: {related.flatMap(({ affinity }) => parse(affinity?.evidence_ids_json ?? "[]")).length}</p>
    {current && <><p className="mt-3 rounded bg-[#EAF3EC] p-2 text-xs text-[#31523B]">Ficha registrada · {mdep.status === "approved" ? "incluida en la MDEP aprobada" : "pendiente de revisión final MDEP"}.</p>
      <div className="mt-2 space-y-1 text-xs"><p><strong>Ventajas:</strong> {current.advantages}</p><p><strong>Riesgos:</strong> {current.risks}</p><p><strong>Capacidades:</strong> {current.required_capabilities}</p><p><strong>Operación:</strong> {current.operational_implications}</p><p><strong>Coherencia:</strong> {current.market_coherence}</p></div></>}
    {current && canEdit ? <details className="mt-3 rounded-lg border border-[#C9C5BF] bg-white p-2"><summary className="cursor-pointer text-xs font-semibold text-[#192538]">Editar ficha</summary>{editor}</details> : editor}
  </details>;
}
