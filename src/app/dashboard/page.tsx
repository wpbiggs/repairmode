import Link from "next/link";
import { ArrowRight, BookHeart, Heart, NotebookPen, Sparkles } from "lucide-react";

import { AppShell } from "@/components/app-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getDashboardData } from "@/lib/app-data";

const actions = [
  {
    href: "/repair",
    title: "Start Repair Mode",
    description: "Move through the guided flow one prompt at a time.",
    icon: Sparkles,
  },
  {
    href: "/check-in",
    title: "Daily Check-In",
    description: "Reset connection with a short daily ritual.",
    icon: Heart,
  },
  {
    href: "/agreements",
    title: "Saved Repair Agreements",
    description: "Review the promises you made to protect the relationship.",
    icon: BookHeart,
  },
  {
    href: "/insights",
    title: "Pattern Insights",
    description: "Name the cycle gently without blaming either partner.",
    icon: NotebookPen,
  },
];

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const { context, agreements, checkIns, insights, sessions } = await getDashboardData();

  return (
    <AppShell>
      <section className="space-y-8">
        <div className="space-y-4">
          <Badge>Dashboard</Badge>
          <div className="space-y-3">
            <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">Repair before the pattern takes over.</h1>
            <p className="max-w-3xl text-lg leading-8 text-muted-foreground">
              This MVP centers the Repair Mode flow first, with daily connection rituals and gentle pattern tracking around it.
            </p>
            {context.user ? (
              <p className="text-sm leading-6 text-muted-foreground">
                Signed in as {context.user.email}. {context.couple ? `Current couple: ${context.couple.name}.` : "Create your couple profile in Auth to save data."}
              </p>
            ) : (
              <p className="text-sm leading-6 text-muted-foreground">
                Log in first to test real Supabase persistence. Until then, this page falls back to demo content.
              </p>
            )}
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          {actions.map(({ href, title, description, icon: Icon }) => (
            <Card key={href} className="h-full">
              <CardHeader>
                <div className="mb-4 flex size-12 items-center justify-center rounded-full bg-accent text-accent-foreground">
                  <Icon className="size-5" />
                </div>
                <CardTitle>{title}</CardTitle>
                <CardDescription>{description}</CardDescription>
              </CardHeader>
              <CardContent>
                <Button asChild variant="secondary" className="w-full">
                  <Link href={href}>
                    Open
                    <ArrowRight className="size-4" />
                  </Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid gap-5 xl:grid-cols-[1.05fr_0.95fr]">
          <Card>
            <CardHeader>
              <CardTitle>Recent repair sessions</CardTitle>
              <CardDescription>The latest guided conversations saved for this couple.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {sessions.map((session) => (
                <div key={session.id} className="rounded-2xl border border-border/70 bg-background/70 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="font-semibold">{session.theme}</h2>
                    <span className="text-xs uppercase tracking-wide text-muted-foreground">
                      {session.date} · {session.status}
                    </span>
                  </div>
                  <p className="mt-3 text-sm leading-6 text-muted-foreground">{session.summary}</p>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Recent repair agreements</CardTitle>
              <CardDescription>Concise agreements you can come back to under stress.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {agreements.map((agreement) => (
                <div key={agreement.id} className="rounded-2xl border border-border/70 bg-background/70 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="font-semibold">{agreement.theme}</h2>
                    <span className="text-xs uppercase tracking-wide text-muted-foreground">{agreement.date}</span>
                  </div>
                  <p className="mt-3 text-sm leading-6 text-muted-foreground">{agreement.agreement}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-5 xl:grid-cols-[0.95fr_1.05fr]">
          <Card>
            <CardHeader>
              <CardTitle>Latest daily check-ins</CardTitle>
              <CardDescription>Small relational signals worth protecting before stress spikes.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {checkIns.map((checkIn) => (
                <div key={checkIn.id} className="rounded-2xl border border-border/70 bg-background/70 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <h2 className="font-semibold">{checkIn.date}</h2>
                    <span className="text-xs uppercase tracking-wide text-muted-foreground">Check-in</span>
                  </div>
                  <p className="mt-3 text-sm leading-6 text-muted-foreground">
                    <span className="font-medium text-foreground">Appreciated:</span> {checkIn.appreciated}
                  </p>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    <span className="font-medium text-foreground">Need today:</span> {checkIn.needToday}
                  </p>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    <span className="font-medium text-foreground">Protect:</span> {checkIn.protectToday}
                  </p>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Pattern insights</CardTitle>
              <CardDescription>The pattern may be becoming the enemy, not either of you.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {insights.map((insight) => (
                <div key={insight.name} className="rounded-2xl border border-border/70 bg-background/70 p-4">
                  <h2 className="font-semibold">{insight.name}</h2>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">{insight.summary}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </section>
    </AppShell>
  );
}
