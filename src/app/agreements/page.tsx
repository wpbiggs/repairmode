import { AppShell } from "@/components/app-shell";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getAgreementList } from "@/lib/app-data";

export const dynamic = "force-dynamic";

export default async function AgreementsPage() {
  const { agreements, context } = await getAgreementList();

  return (
    <AppShell>
      <section className="space-y-6">
        <div className="space-y-3">
          <Badge>Saved Agreements</Badge>
          <h1 className="text-4xl font-semibold tracking-tight">Past repair agreements, kept simple.</h1>
          <p className="max-w-3xl text-lg leading-8 text-muted-foreground">
            Each record captures the date, theme, agreement, and what each partner owned during the repair.
          </p>
          {!context.user ? (
            <p className="text-sm leading-6 text-muted-foreground">
              Log in to see real agreements. Demo content is shown until then.
            </p>
          ) : null}
        </div>

        <div className="grid gap-5 lg:grid-cols-2">
          {agreements.map((agreement) => (
            <Card key={agreement.id}>
              <CardHeader>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <CardTitle className="text-2xl">{agreement.theme}</CardTitle>
                  <span className="text-xs uppercase tracking-wide text-muted-foreground">{agreement.date}</span>
                </div>
                <CardDescription>{agreement.agreement}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3 text-sm leading-6 text-muted-foreground">
                <p>
                  <span className="font-semibold text-foreground">Partner A ownership:</span> {agreement.ownershipA}
                </p>
                <p>
                  <span className="font-semibold text-foreground">Partner B ownership:</span> {agreement.ownershipB}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </AppShell>
  );
}
