import { Topbar } from "@/components/layout/Topbar";
import { InvestmentForm } from "@/components/investments/InvestmentForm";

export default function NewInvestmentPage() {
  return (
    <>
      <Topbar title="New investment" />
      <div className="flex flex-1 flex-col gap-6 overflow-auto p-4 md:p-6">
        <div className="mx-auto w-full max-w-3xl space-y-6">
          <p className="text-sm text-muted-foreground md:text-base">
            Creates a position and an initial BUY transaction at the purchase price.
          </p>
          <InvestmentForm submitLabel="Create investment" method="POST" actionUrl="/api/investments" />
        </div>
      </div>
    </>
  );
}
