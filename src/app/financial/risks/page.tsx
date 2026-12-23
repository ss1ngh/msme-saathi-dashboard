import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/page-header";
import { ErrorState } from "@/components/ui/error-state";
import { LinkButton } from "@/components/ui/action";
import { FinancialTabs } from "@/features/financial/financial-tabs";
import { RisksQueue, type RisksQuery } from "@/features/financial/risks-queue";
import { getFinancialRisks } from "@/lib/financial-api";
import { publicDataErrorMessage } from "@/lib/db/errors";
import { RISK_BANDS, type RisksResponse } from "@/types/financial";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Financial Advisory · Risks",
};

const PAGE_SIZE = 20;

export default async function FinancialRisksPage({
  searchParams,
}: PageProps<"/financial/risks">) {
  const params = await searchParams;
  const raw = (key: string) =>
    typeof params[key] === "string" ? (params[key] as string) : "";
  const q = raw("q").trim().slice(0, 120);
  const band = RISK_BANDS.includes(raw("band") as (typeof RISK_BANDS)[number])
    ? raw("band")
    : "";
  const sector = raw("sector").trim().slice(0, 40);
  const pageNumber = Number(raw("page"));
  const page = Number.isInteger(pageNumber) && pageNumber > 0 ? pageNumber : 1;

  const query: RisksQuery = { q, band, sector, page };

  let data: RisksResponse | null = null;
  let loadError: string | null = null;
  try {
    data = await getFinancialRisks({ q, band, sector, page, pageSize: PAGE_SIZE });
  } catch (error) {
    loadError = publicDataErrorMessage(error);
  }

  const header = (
    <PageHeader
      title="Financial Advisory"
      description="Credit-readiness signals from verified financial data. Bands are a counsellor triage aid — never an approval, rejection or ‘safe to fund’ claim."
      actions={<FinancialTabs active="risks" />}
    />
  );

  if (loadError || !data) {
    return (
      <div className="space-y-5">
        {header}
        <ErrorState
          title="Financial risk queue unavailable"
          description={loadError ?? "The data source did not return a response."}
          action={<LinkButton href="/financial/risks">Reload page</LinkButton>}
        />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {header}
      <RisksQueue data={data} query={{ ...query, page: data.page }} />
    </div>
  );
}
