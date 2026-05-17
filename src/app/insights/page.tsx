import { AppShell } from "@/components/app-shell";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getInsightList } from "@/lib/app-data";

export const dynamic = "force-dynamic";

export default async function InsightsPage() {
  const { insights, context } = await getInsightList();

  return (
    <AppShell>
      <section className="space-y-6">
        <div className="space-y-3">
          <Badge>Pattern Insights</Badge>
          <h1 className="text-4xl font-semibold tracking-tight">Gently name the cycle without naming a villain.</h1>
          <p className="max-w-3xl text-lg leading-8 text-muted-foreground">
            The language here stays relational and non-judging: the pattern may be becoming the enemy, not either of you.
          </p>
          {!context.user ? (
            <p className="text-sm leading-6 text-muted-foreground">
              Log in to see real pattern insights. Demo content is shown until then.
            </p>
          ) : null}
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Recurring patterns</CardTitle>
            <CardDescription>Use these as signals to slow down, not labels to weaponize.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {insights.map((insight) => (
              <div key={insight.name} className="rounded-2xl border border-border/70 bg-background/70 p-4">
                <h2 className="text-lg font-semibold capitalize">{insight.name}</h2>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  {insight.summary}
                </p>
              </div>
            ))}
          </CardContent>
        </Card>
      </section>
    </AppShell>
  );
}
