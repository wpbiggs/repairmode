"use server";

import { revalidatePath } from "next/cache";

import { getAppContext } from "@/lib/app-data";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export type CheckInState = {
  success: boolean;
  message: string;
};

const defaultState: CheckInState = {
  success: false,
  message: "",
};

export async function saveDailyCheckInAction(
  _prevState: CheckInState = defaultState,
  formData: FormData,
): Promise<CheckInState> {
  void _prevState;

  const supabase = await createSupabaseServerClient();
  const context = await getAppContext();

  if (!supabase || !context.user || !context.couple) {
    return {
      success: false,
      message: "Log in and create your couple profile before saving a daily check-in.",
    };
  }

  const { error } = await supabase.from("daily_checkins").insert({
    couple_id: context.couple.id,
    user_id: context.user.id,
    appreciated: String(formData.get("appreciated") ?? ""),
    need_today: String(formData.get("needToday") ?? ""),
    love_well_today: String(formData.get("loveWellToday") ?? ""),
    protect_today: String(formData.get("protectToday") ?? ""),
  });

  if (error) {
    return {
      success: false,
      message: error.message,
    };
  }

  revalidatePath("/dashboard");

  return {
    success: true,
    message: "Daily check-in saved.",
  };
}
