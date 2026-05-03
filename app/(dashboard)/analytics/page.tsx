import { redirect } from "next/navigation";
import { PortfolioAnalyticsClient } from "@/components/analytics/PortfolioAnalyticsClient";
import { Topbar } from "@/components/layout/Topbar";
import { getCurrentUser } from "@/lib/auth";

export default async function AnalyticsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return (
    <>
      <Topbar title="Portfolio Analytics" />
      <div className="border-b border-border px-4 py-2.5 md:px-6">
        <p className="text-sm text-muted-foreground">
          Risk and return analysis based on daily portfolio snapshots.
        </p>
      </div>
      <div className="flex flex-1 flex-col overflow-auto bg-gradient-to-b from-background to-muted/30 p-4 md:p-6">
        <PortfolioAnalyticsClient />
      </div>
    </>
  );
}
