export const env = {
  supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL,
  supabaseAnonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  openAiApiKey: process.env.OPENAI_API_KEY,
  openAiModel: process.env.OPENAI_MODEL ?? "gpt-4.1-mini",
  demoUserEmail: process.env.DEMO_USER_EMAIL,
  demoUserPassword: process.env.DEMO_USER_PASSWORD,
};

export function hasSupabaseEnv() {
  return Boolean(env.supabaseUrl && env.supabaseAnonKey);
}

export function hasOpenAiEnv() {
  return Boolean(env.openAiApiKey);
}

export function hasDemoLoginEnv() {
  return Boolean(env.demoUserEmail && env.demoUserPassword);
}
