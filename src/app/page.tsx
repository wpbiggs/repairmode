import Link from "next/link";
import { ArrowRight, HeartHandshake, ShieldAlert, TimerReset } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getAppContext } from "@/lib/app-data";

const features = [
  {
    title: "Slow the pattern down",
    description:
      "Repair Mode guides both partners one prompt at a time so escalation does not outrun reflection.",
    icon: TimerReset,
  },
  {
    title: "Protect emotional safety",
    description:
      "The flow helps partners regulate, validate impact, and pause when contempt or flooding takes over.",
    icon: ShieldAlert,
  },
  {
    title: "Leave with an agreement",
    description:
      "Each session ends with a concise repair agreement you can revisit the next time the pattern starts.",
    icon: HeartHandshake,
  },
];

export const dynamic = "force-dynamic";

export default async function Home() {
  const context = await getAppContext();

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(220,201,178,0.45),_transparent_40%),linear-gradient(180deg,_#fbf7f1_0%,_#f3ece2_100%)]">
      <div className="mx-auto flex min-h-screen max-w-6xl flex-col px-6 py-8 sm:px-8">
        <header className="flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold tracking-[0.18em] text-muted-foreground uppercase">
              RepairMode.ai
            </p>
          </div>
          <nav className="hidden items-center gap-3 text-sm text-muted-foreground sm:flex">
            <Link href="/dashboard">Dashboard</Link>
            <Link href="/auth">Auth</Link>
          </nav>
        </header>

        <section className="flex flex-1 flex-col justify-center py-16 sm:py-24">
          <div className="grid items-center gap-12 lg:grid-cols-[1.15fr_0.85fr]">
            <div className="space-y-7">
              <Badge>Calm, guided, mobile-first</Badge>
              <div className="space-y-5">
                <h1 className="max-w-2xl text-5xl leading-tight font-semibold tracking-tight text-foreground sm:text-6xl">
                  Guided conflict repair for couples.
                </h1>
                <p className="max-w-2xl text-lg leading-8 text-muted-foreground sm:text-xl">
                  Slow down. Stay safe. Stay connected. Repair before the pattern takes over.
                </p>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row">
                <Button asChild size="lg" className="min-w-52">
                  <Link href={context.user ? "/repair" : "/auth"}>
                    Start Repair Mode
                    <ArrowRight className="size-4" />
                  </Link>
                </Button>
                <Button asChild size="lg" variant="secondary">
                  <Link href="/dashboard">View MVP dashboard</Link>
                </Button>
              </div>
              {context.supabaseReady ? (
                <p className="text-sm leading-6 text-muted-foreground">
                  {context.user
                    ? `Signed in as ${context.user.email}${context.couple ? ` with ${context.couple.name}.` : ". Create your couple profile to start saving sessions."}`
                    : "Supabase is configured. Create an account and test the real app flow."}
                </p>
              ) : (
                <p className="text-sm leading-6 text-muted-foreground">
                  Add your Supabase environment variables to move from demo mode into live testing.
                </p>
              )}
              <p className="max-w-xl rounded-2xl border border-border/80 bg-card/80 px-4 py-3 text-sm leading-6 text-muted-foreground shadow-sm">
                Safety note: Not for abuse, coercion, threats, or unsafe situations.
              </p>
            </div>

            <Card className="overflow-hidden border-none bg-card/90 shadow-[0_24px_80px_rgba(86,72,52,0.12)]">
              <CardHeader className="border-b border-border/60 bg-muted/60">
                <CardTitle className="text-lg">What Repair Mode helps you do</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 p-6">
                {features.map(({ title, description, icon: Icon }) => (
                  <div key={title} className="rounded-2xl border border-border/70 bg-background/80 p-4">
                    <div className="mb-3 flex size-11 items-center justify-center rounded-full bg-accent text-accent-foreground">
                      <Icon className="size-5" />
                    </div>
                    <h2 className="text-base font-semibold">{title}</h2>
                    <p className="mt-2 text-sm leading-6 text-muted-foreground">{description}</p>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </section>
      </div>
    </main>
  );
}
