import { SiteHeader } from "@/components/site-header";

export async function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-6 py-8 sm:px-8 sm:py-10">{children}</main>
    </div>
  );
}
