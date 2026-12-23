import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/page-header";
import { ErrorState } from "@/components/ui/error-state";
import { LinkButton } from "@/components/ui/action";
import { AdvisoryView } from "@/features/financial/advisory-view";
import { FinancialTabs } from "@/features/financial/financial-tabs";
import { getFinancialAdvisory } from "@/lib/financial-api";
import { publicDataErrorMessage } from "@/lib/db/errors";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Financial Advisory",
};

export default async function FinancialAdvisoryPage({
  searchParams,
}: PageProps<"/financial/advisory">) {
  const params = await searchParams;
  const rawSector = typeof params.sector === "string" ? params.sector.trim().slice(0, 40) : "";
  const selectedSector = rawSector || null;

  let data: Awaited<ReturnType<typeof getFinancialAdvisory>> | null = null;
  let loadError: string | null = null;
  try {
    data = await getFinancialAdvisory();
  } catch (error) {
    loadError = publicDataErrorMessage(error);
  }

  const header = (
    <PageHeader
      title="Financial Advisory"
      description="Reviewed counsellor guidance, scheme notes and document checklists. Bands and flags help counsellors prepare an MSME for lender review — they never approve or reject a loan."
      actions={<FinancialTabs active="advisory" />}
    />
  );

  if (loadError || !data) {
    return (
      <div className="space-y-5">
        {header}
        <ErrorState
          title="Advisory content unavailable"
          description={loadError ?? "The data source did not return a response."}
          action={<LinkButton href="/financial/advisory">Reload page</LinkButton>}
        />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {header}
      <AdvisoryView data={data} selectedSector={selectedSector} />
    </div>
  );
}
