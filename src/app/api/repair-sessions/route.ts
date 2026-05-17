import { ensureUserProfile, getAppContext } from "@/lib/app-data";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { summarizeSession, type RepairSessionDraft } from "@/lib/repair-mode";

type SavePayload = {
  draft: RepairSessionDraft;
  coach?: {
    summary?: string;
    patterns?: string[];
    agreement?: string;
    ownershipStatements?: string[];
  };
};

export async function POST(request: Request) {
  const supabase = await createSupabaseServerClient();
  const context = await getAppContext();

  if (!supabase || !context.user || !context.couple) {
    return Response.json({ error: "AUTH_REQUIRED" }, { status: 401 });
  }

  const couple = context.couple;

  await ensureUserProfile();

  const body = (await request.json()) as SavePayload;
  const summary = summarizeSession(body.draft);
  const finalAgreement = body.coach?.agreement || body.draft.agreement || summary.agreement;

  const { data: session, error: sessionError } = await supabase
    .from("repair_sessions")
    .insert({
      couple_id: couple.id,
      conflict_theme: summary.theme,
      started_by: context.user.id,
      status: body.draft.calmEnoughA === false || body.draft.calmEnoughB === false ? "paused" : "completed",
      pause_return_time: body.draft.pauseReturnTime || null,
      ai_summary: body.coach?.summary || summary.summary,
    })
    .select("id")
    .single<{ id: string }>();

  if (sessionError || !session) {
    return Response.json({ error: sessionError?.message ?? "Unable to save session." }, { status: 500 });
  }

  const entryRows = [
    {
      repair_session_id: session.id,
      user_id: context.user.id,
      partner_role: "partner_a",
      what_happened: body.draft.partnerA.whatHappened,
      felt: body.draft.partnerA.felt,
      needed: body.draft.partnerA.needed,
      repair_ask: body.draft.partnerA.repairAsk,
    },
    {
      repair_session_id: session.id,
      user_id: context.user.id,
      partner_role: "partner_b",
      what_happened: body.draft.partnerB.whatHappened,
      felt: body.draft.partnerB.felt,
      needed: body.draft.partnerB.needed,
      repair_ask: body.draft.partnerB.repairAsk,
    },
  ];

  const reflectionRows = [
    {
      repair_session_id: session.id,
      user_id: context.user.id,
      partner_role: "partner_a",
      heard_statement: body.draft.reflectionByA.heard,
      understanding_statement: body.draft.reflectionByA.understand,
      ownership_statement: body.draft.reflectionByA.own,
    },
    {
      repair_session_id: session.id,
      user_id: context.user.id,
      partner_role: "partner_b",
      heard_statement: body.draft.reflectionByB.heard,
      understanding_statement: body.draft.reflectionByB.understand,
      ownership_statement: body.draft.reflectionByB.own,
    },
  ];

  await Promise.all([
    supabase.from("repair_entries").insert(entryRows),
    supabase.from("repair_reflections").insert(reflectionRows),
    supabase.from("repair_agreements").insert({
      repair_session_id: session.id,
      couple_id: couple.id,
      agreement_text: finalAgreement,
      conflict_theme: summary.theme,
      ownership_partner_a: body.draft.reflectionByA.own,
      ownership_partner_b: body.draft.reflectionByB.own,
    }),
    ...(summary.patterns.length
      ? [
          supabase.from("pattern_insights").insert(
            summary.patterns.map((pattern) => ({
              couple_id: couple.id,
              repair_session_id: session.id,
              pattern_name: pattern,
              summary:
                "The pattern may be becoming the enemy, not either of you. Slow down long enough to separate intent from impact.",
            })),
          ),
        ]
      : []),
  ]);

  return Response.json({ id: session.id, agreement: finalAgreement, summary: body.coach?.summary || summary.summary });
}
