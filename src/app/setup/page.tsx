import Link from "next/link";

import { AppShell } from "@/components/app-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getSetupStatus } from "@/lib/app-data";

export const dynamic = "force-dynamic";

const checks = [
  {
    key: "supabaseUrlReady",
    label: "Supabase URL",
    help: "NEXT_PUBLIC_SUPABASE_URL is available to the app.",
  },
  {
    key: "supabaseAnonKeyReady",
    label: "Supabase anon key",
    help: "NEXT_PUBLIC_SUPABASE_ANON_KEY is available to the app.",
  },
  {
    key: "openAiReady",
    label: "OpenAI key",
    help: "Optional, used for guided coaching summaries.",
  },
  {
    key: "demoLoginReady",
    label: "Demo login",
    help: "DEMO_USER_EMAIL and DEMO_USER_PASSWORD are set.",
  },
  {
    key: "userReady",
    label: "Authenticated user",
    help: "A validated Supabase user session is present.",
  },
  {
    key: "coupleReady",
    label: "Couple profile",
    help: "The signed-in user belongs to a couple record.",
  },
] as const;

export default async function SetupPage() {
  const { context, status } = await getSetupStatus();

  return (
    <AppShell>
      <section className="mx-auto max-w-4xl space-y-6">
        <div className="space-y-3">
          <Badge>Setup</Badge>
          <h1 className="text-4xl font-semibold tracking-tight">Readiness checks for live testing.</h1>
          <p className="text-lg leading-8 text-muted-foreground">
            Use this page to confirm that RepairMode is running with real environment variables, a real user session, and a couple profile ready for saved data.
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Current project status</CardTitle>
            <CardDescription>
              If a check is not ready yet, the app falls back gracefully where it can and tells you what to do next.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-2">
            {checks.map((check) => {
              const ready = status[check.key];

              return (
                <div key={check.key} className="rounded-2xl border border-border/70 bg-background/70 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <h2 className="font-semibold">{check.label}</h2>
                    <span
                      className={ready ? "rounded-full bg-primary px-3 py-1 text-xs text-primary-foreground" : "rounded-full bg-muted px-3 py-1 text-xs text-muted-foreground"}
                    >
                      {ready ? "Ready" : "Not ready"}
                    </span>
                  </div>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">{check.help}</p>
                </div>
              );
            })}
          </CardContent>
        </Card>

        <div className="grid gap-5 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Next actions</CardTitle>
              <CardDescription>Use the shortest path to get from blank project to testable flow.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-sm leading-6 text-muted-foreground">
              <p>1. Add `NEXT_PUBLIC_SUPABASE_ANON_KEY` to `.env.local` if it is still missing.</p>
              <p>2. Run `supabase/schema.sql` in the Supabase SQL editor.</p>
              <p>3. Create or log into an account on the Auth page.</p>
              <p>4. Create a couple profile or accept an invite.</p>
              <p>5. Test `/check-in`, `/repair`, `/agreements`, and `/insights`.</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Live context</CardTitle>
              <CardDescription>Useful values detected from the current runtime session.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-sm leading-6 text-muted-foreground">
              <p>
                Signed in user: <span className="font-medium text-foreground">{context.user?.email ?? "none"}</span>
              </p>
              <p>
                Couple: <span className="font-medium text-foreground">{context.couple?.name ?? "none"}</span>
              </p>
              <p>
                Invite code: <span className="font-medium text-foreground">{status.inviteCode ?? "none"}</span>
              </p>
              <p>
                Demo login email: <span className="font-medium text-foreground">{status.demoEmail ?? "not configured"}</span>
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Button asChild variant="secondary">
                  <Link href="/auth">Open Auth</Link>
                </Button>
                <Button asChild variant="secondary">
                  <Link href="/dashboard">Open Dashboard</Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>
    </AppShell>
  );
}
