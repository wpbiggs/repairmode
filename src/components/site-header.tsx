import Link from "next/link";

import { signOutAction } from "@/app/auth/actions";
import { Button } from "@/components/ui/button";
import { getAppContext } from "@/lib/app-data";

const nav = [
  { href: "/setup", label: "Setup" },
  { href: "/dashboard", label: "Dashboard" },
  { href: "/repair", label: "Repair Mode" },
  { href: "/check-in", label: "Daily Check-In" },
  { href: "/agreements", label: "Saved Agreements" },
  { href: "/insights", label: "Pattern Insights" },
];

export async function SiteHeader() {
  const context = await getAppContext();

  return (
    <header className="border-b border-border/80 bg-card/80 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-6 py-5 sm:px-8 lg:flex-row lg:items-center lg:justify-between">
        <Link href="/" className="text-sm font-semibold tracking-[0.18em] text-muted-foreground uppercase">
          RepairMode.ai
        </Link>
        <nav className="flex flex-wrap gap-3 text-sm text-muted-foreground">
          {nav.map((item) => (
            <Link key={item.href} href={item.href} className="rounded-full px-3 py-1.5 hover:bg-muted hover:text-foreground">
              {item.label}
            </Link>
          ))}
          {context.user ? (
            <form action={signOutAction} className="flex items-center gap-3">
              <span className="px-3 py-1.5 text-xs text-muted-foreground">{context.user.email}</span>
              <Button size="sm" variant="outline">
                Log out
              </Button>
            </form>
          ) : (
            <Link href="/auth" className="rounded-full px-3 py-1.5 hover:bg-muted hover:text-foreground">
              Auth
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
