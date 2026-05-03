import { notFound, redirect } from "next/navigation";
import { Topbar } from "@/components/layout/Topbar";
import { InvestmentForm } from "@/components/investments/InvestmentForm";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";

type Props = { params: Promise<{ id: string }> };

export default async function EditInvestmentPage({ params }: Props) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const { id } = await params;
  const inv = await prisma.investment.findFirst({
    where: { id, userId: user.id },
  });
  if (!inv) notFound();

  return (
    <>
      <Topbar title={`Edit ${inv.symbol}`} />
      <div className="flex flex-1 flex-col gap-6 overflow-auto p-4 md:p-6">
        <div className="mx-auto w-full max-w-3xl">
          <InvestmentForm
            submitLabel="Save changes"
            method="PUT"
            actionUrl={`/api/investments/${inv.id}`}
            defaultValues={{
              symbol: inv.symbol,
              name: inv.name,
              assetType: inv.assetType,
              quantity: inv.quantity,
              purchasePrice: inv.purchasePrice,
              currentPrice: inv.currentPrice,
              purchaseDate: inv.purchaseDate,
            }}
          />
        </div>
      </div>
    </>
  );
}
