import { cache } from "react";

import { env, hasDemoLoginEnv, hasOpenAiEnv, hasSupabaseEnv } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  sampleAgreements,
  sampleCheckIns,
  sampleInsights,
  sampleRepairSessions,
} from "@/lib/mock-data";

type MaybeUser = {
  id: string;
  email: string | null;
};

type CoupleRecord = {
  id: string;
  name: string;
  invitation_code: string;
  created_at: string;
};

type MemberRecord = {
  id: string;
  role: string;
  couple_id: string;
  couples: CoupleRecord | CoupleRecord[] | null;
};

export type AppContext = {
  supabaseReady: boolean;
  user: MaybeUser | null;
  couple: CoupleRecord | null;
  memberRole: string | null;
};

export type SetupStatus = {
  supabaseUrlReady: boolean;
  supabaseAnonKeyReady: boolean;
  openAiReady: boolean;
  demoLoginReady: boolean;
  userReady: boolean;
  coupleReady: boolean;
  inviteCode: string | null;
  demoEmail: string | null;
};

export const getAppContext = cache(async (): Promise<AppContext> => {
  const supabase = await createSupabaseServerClient();

  if (!supabase) {
    return {
      supabaseReady: false,
      user: null,
      couple: null,
      memberRole: null,
    };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      supabaseReady: true,
      user: null,
      couple: null,
      memberRole: null,
    };
  }

  const { data: member } = await supabase
    .from("couple_members")
    .select("id, role, couple_id, couples(id, name, invitation_code, created_at)")
    .eq("user_id", user.id)
    .maybeSingle<MemberRecord>();

  const couple = Array.isArray(member?.couples) ? member.couples[0] ?? null : member?.couples ?? null;

  return {
    supabaseReady: true,
    user: {
      id: user.id,
      email: user.email ?? null,
    },
    couple,
    memberRole: member?.role ?? null,
  };
});

export async function ensureUserProfile() {
  const supabase = await createSupabaseServerClient();

  if (!supabase) {
    return null;
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return null;
  }

  await supabase.from("users").upsert({
    id: user.id,
    email: user.email ?? "",
    full_name: typeof user.user_metadata.full_name === "string" ? user.user_metadata.full_name : null,
  });

  return user;
}

export async function getDashboardData() {
  const context = await getAppContext();

  if (!context.supabaseReady || !context.user || !context.couple) {
    return {
      context,
      agreements: sampleAgreements,
      checkIns: sampleCheckIns,
      insights: sampleInsights,
      sessions: sampleRepairSessions,
    };
  }

  const supabase = await createSupabaseServerClient();

  if (!supabase) {
    return {
      context,
      agreements: sampleAgreements,
      checkIns: sampleCheckIns,
      insights: sampleInsights,
      sessions: sampleRepairSessions,
    };
  }

  const [{ data: agreements }, { data: insights }, { data: checkIns }, { data: sessions }] = await Promise.all([
    supabase
      .from("repair_agreements")
      .select("id, created_at, conflict_theme, agreement_text, ownership_partner_a, ownership_partner_b")
      .eq("couple_id", context.couple.id)
      .order("created_at", { ascending: false })
      .limit(4),
    supabase
      .from("pattern_insights")
      .select("id, pattern_name, summary, created_at")
      .eq("couple_id", context.couple.id)
      .order("created_at", { ascending: false })
      .limit(4),
    supabase
      .from("daily_checkins")
      .select("id, created_at, appreciated, need_today, protect_today")
      .eq("couple_id", context.couple.id)
      .order("created_at", { ascending: false })
      .limit(4),
    supabase
      .from("repair_sessions")
      .select("id, created_at, conflict_theme, status, ai_summary")
      .eq("couple_id", context.couple.id)
      .order("created_at", { ascending: false })
      .limit(4),
  ]);

  return {
    context,
    agreements:
      agreements?.map((agreement) => ({
        id: agreement.id,
        date: new Date(agreement.created_at).toISOString().slice(0, 10),
        theme: agreement.conflict_theme ?? "Recent repair session",
        agreement: agreement.agreement_text,
        ownershipA: agreement.ownership_partner_a ?? "",
        ownershipB: agreement.ownership_partner_b ?? "",
      })) ?? sampleAgreements,
    checkIns:
      checkIns?.map((checkIn) => ({
        id: checkIn.id,
        date: new Date(checkIn.created_at).toISOString().slice(0, 10),
        appreciated: checkIn.appreciated ?? "",
        needToday: checkIn.need_today ?? "",
        protectToday: checkIn.protect_today ?? "",
      })) ?? sampleCheckIns,
    insights:
      insights?.map((insight) => ({
        name: insight.pattern_name,
        summary: insight.summary,
      })) ?? sampleInsights,
    sessions:
      sessions?.map((session) => ({
        id: session.id,
        date: new Date(session.created_at).toISOString().slice(0, 10),
        theme: session.conflict_theme ?? "Repair session",
        status: session.status,
        summary: session.ai_summary ?? "A repair session was saved for this couple.",
      })) ?? sampleRepairSessions,
  };
}

export async function getAgreementList() {
  const { agreements, context } = await getDashboardData();
  return { agreements, context };
}

export async function getInsightList() {
  const { insights, context } = await getDashboardData();
  return { insights, context };
}

export async function getSetupStatus() {
  const context = await getAppContext();

  return {
    context,
    status: {
      supabaseUrlReady: Boolean(hasSupabaseEnv() && env.supabaseUrl),
      supabaseAnonKeyReady: Boolean(hasSupabaseEnv() && env.supabaseAnonKey),
      openAiReady: hasOpenAiEnv(),
      demoLoginReady: hasDemoLoginEnv(),
      userReady: Boolean(context.user),
      coupleReady: Boolean(context.couple),
      inviteCode: context.couple?.invitation_code ?? null,
      demoEmail: env.demoUserEmail ?? null,
    } satisfies SetupStatus,
  };
}
