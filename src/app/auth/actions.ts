"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { ensureUserProfile, getAppContext } from "@/lib/app-data";
import { env, hasDemoLoginEnv } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export type AuthFormState = {
  success: boolean;
  message: string;
  inviteLink?: string;
};

const defaultState: AuthFormState = {
  success: false,
  message: "",
};

export async function signInAction(
  _prevState: AuthFormState = defaultState,
  formData: FormData,
): Promise<AuthFormState> {
  void _prevState;
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");
  const supabase = await createSupabaseServerClient();

  if (!supabase) {
    return {
      success: false,
      message: "Add Supabase environment variables to enable sign in.",
    };
  }

  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    return { success: false, message: error.message };
  }

  await ensureUserProfile();
  revalidatePath("/", "layout");
  redirect("/dashboard");
}

export async function signUpAction(
  _prevState: AuthFormState = defaultState,
  formData: FormData,
): Promise<AuthFormState> {
  void _prevState;
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");
  const supabase = await createSupabaseServerClient();

  if (!supabase) {
    return {
      success: false,
      message: "Add Supabase environment variables to enable sign up.",
    };
  }

  const { data, error } = await supabase.auth.signUp({ email, password });

  if (error) {
    return { success: false, message: error.message };
  }

  await ensureUserProfile();

  if (data.session) {
    revalidatePath("/", "layout");
    redirect("/dashboard");
  }

  return {
    success: true,
    message: "Account created. Check your email if your Supabase project requires confirmation.",
  };
}

export async function signOutAction() {
  const supabase = await createSupabaseServerClient();

  if (supabase) {
    await supabase.auth.signOut();
  }

  revalidatePath("/", "layout");
  redirect("/");
}

export async function signInDemoAction(
  _prevState: AuthFormState = defaultState,
  _formData: FormData,
): Promise<AuthFormState> {
  void _prevState;
  void _formData;

  const supabase = await createSupabaseServerClient();

  if (!supabase) {
    return {
      success: false,
      message: "Add Supabase environment variables to use the demo login.",
    };
  }

  if (!hasDemoLoginEnv()) {
    return {
      success: false,
      message: "Set DEMO_USER_EMAIL and DEMO_USER_PASSWORD in .env.local to enable the demo login path.",
    };
  }

  const { error } = await supabase.auth.signInWithPassword({
    email: env.demoUserEmail!,
    password: env.demoUserPassword!,
  });

  if (error) {
    return {
      success: false,
      message: error.message,
    };
  }

  await ensureUserProfile();
  revalidatePath("/", "layout");
  redirect("/dashboard");
}

export async function createCoupleAction(
  _prevState: AuthFormState = defaultState,
  formData: FormData,
): Promise<AuthFormState> {
  void _prevState;

  const supabase = await createSupabaseServerClient();

  if (!supabase) {
    return {
      success: false,
      message: "Add Supabase environment variables to create a couple profile.",
    };
  }

  const user = await ensureUserProfile();

  if (!user) {
    return {
      success: false,
      message: "Log in first to create your couple profile.",
    };
  }

  const existingContext = await getAppContext();

  if (existingContext.couple) {
    return {
      success: true,
      message: "Your couple profile is already set up.",
      inviteLink: `/auth?invite=${existingContext.couple.invitation_code}`,
    };
  }

  const coupleName = String(formData.get("coupleName") ?? "").trim();

  if (!coupleName) {
    return {
      success: false,
      message: "Add a couple name before saving.",
    };
  }

  const { data: couple, error } = await supabase
    .from("couples")
    .insert({ name: coupleName, created_by: user.id })
    .select("id, invitation_code")
    .single<{ id: string; invitation_code: string }>();

  if (error || !couple) {
    return {
      success: false,
      message: error?.message ?? "Unable to create couple profile.",
    };
  }

  const { error: memberError } = await supabase.from("couple_members").insert({
    couple_id: couple.id,
    user_id: user.id,
    role: "partner_a",
  });

  if (memberError) {
    return {
      success: false,
      message: memberError.message,
    };
  }

  revalidatePath("/", "layout");

  return {
    success: true,
    message: "Couple profile created. Share the invite link with your partner.",
    inviteLink: `/auth?invite=${couple.invitation_code}`,
  };
}

export async function joinCoupleAction(
  _prevState: AuthFormState = defaultState,
  formData: FormData,
): Promise<AuthFormState> {
  void _prevState;

  const inviteCode = String(formData.get("inviteCode") ?? "").trim();
  const supabase = await createSupabaseServerClient();

  if (!supabase) {
    return {
      success: false,
      message: "Add Supabase environment variables to join a couple profile.",
    };
  }

  const user = await ensureUserProfile();

  if (!user) {
    return {
      success: false,
      message: "Log in first to accept an invite.",
    };
  }

  if (!inviteCode) {
    return {
      success: false,
      message: "Missing invite code.",
    };
  }

  const { data: couple } = await supabase
    .from("couples")
    .select("id, name, invitation_code")
    .eq("invitation_code", inviteCode)
    .maybeSingle<{ id: string; name: string; invitation_code: string }>();

  if (!couple) {
    return {
      success: false,
      message: "That invite link is not valid.",
    };
  }

  const { data: existingMembers } = await supabase
    .from("couple_members")
    .select("id, user_id, role")
    .eq("couple_id", couple.id);

  if (existingMembers?.some((member) => member.user_id === user.id)) {
    return {
      success: true,
      message: `You are already part of ${couple.name}.`,
      inviteLink: `/auth?invite=${couple.invitation_code}`,
    };
  }

  if ((existingMembers?.length ?? 0) >= 2) {
    return {
      success: false,
      message: "This couple profile already has two members.",
    };
  }

  const nextRole = existingMembers?.some((member) => member.role === "partner_a") ? "partner_b" : "partner_a";

  const { error } = await supabase.from("couple_members").insert({
    couple_id: couple.id,
    user_id: user.id,
    role: nextRole,
  });

  if (error) {
    return {
      success: false,
      message: error.message,
    };
  }

  revalidatePath("/", "layout");
  redirect("/dashboard");
}
