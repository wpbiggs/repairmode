import { AppShell } from "@/components/app-shell";
import { AuthForms } from "@/components/auth/auth-forms";
import { Badge } from "@/components/ui/badge";
import { getAppContext } from "@/lib/app-data";
import { env } from "@/lib/env";

export const dynamic = "force-dynamic";

export default async function AuthPage({
  searchParams,
}: {
  searchParams: Promise<{ invite?: string }>;
}) {
  const params = await searchParams;
  const context = await getAppContext();

  return (
    <AppShell>
      <section className="space-y-6">
        <div className="space-y-3">
          <Badge>Auth</Badge>
          <h1 className="text-4xl font-semibold tracking-tight">Simple Supabase auth, couple setup, and partner invite.</h1>
          <p className="max-w-3xl text-lg leading-8 text-muted-foreground">
            This MVP uses the simplest path: email/password auth, a shared couple profile concept, and a lightweight invite workflow.
          </p>
        </div>
        <AuthForms
          inviteCode={params.invite}
          existingInviteCode={context.couple?.invitation_code ?? null}
          currentUserEmail={context.user?.email ?? null}
          coupleName={context.couple?.name ?? null}
          demoEmail={env.demoUserEmail ?? null}
        />
      </section>
    </AppShell>
  );
}
