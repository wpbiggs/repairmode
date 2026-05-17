import { AppShell } from "@/components/app-shell";
import { RepairFlow } from "@/components/repair/repair-flow";

export const dynamic = "force-dynamic";

export default function RepairPage() {
  return (
    <AppShell>
      <RepairFlow />
    </AppShell>
  );
}
