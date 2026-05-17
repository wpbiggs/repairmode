import { AppShell } from "@/components/app-shell";
import { CheckInForm } from "@/components/check-in/check-in-form";
import { Badge } from "@/components/ui/badge";
import { getAppContext } from "@/lib/app-data";

export const dynamic = "force-dynamic";

export default async function CheckInPage() {
  const context = await getAppContext();

  return (
    <AppShell>
      <section className="mx-auto max-w-3xl space-y-6">
        <div className="space-y-3">
          <Badge>Daily Check-In</Badge>
          <h1 className="text-4xl font-semibold tracking-tight">A short ritual for protecting connection.</h1>
          <p className="text-lg leading-8 text-muted-foreground">
            This page is intentionally simple: four prompts, large inputs, and enough space to be thoughtful without becoming heavy.
          </p>
        </div>
        <CheckInForm canSave={Boolean(context.user && context.couple)} />
      </section>
    </AppShell>
  );
}
