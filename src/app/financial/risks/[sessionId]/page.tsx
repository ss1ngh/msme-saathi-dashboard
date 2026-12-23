import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/page-header";
import { ErrorState } from "@/components/ui/error-state";
import { LinkButton } from "@/components/ui/action";
import { FinancialTabs } from "@/features/financial/financial-tabs";
import { RiskDetailView } from "@/features/financial/risk-detail-view";
import { ApiError } from "@/lib/api/client";
import { getFinancialRiskDetail } from "@/lib/financial-api";
import { publicDataErrorMessage } from "@/lib/db/errors";
import type { RiskDetailResponse } from "@/types/financial";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Financial Advisory · Risk detail",
};

export default async function FinancialRiskDetailPage({
  params,
}: PageProps<"/financial/risks/[sessionId]">) {
  const { sessionId } = await params;

  let data: RiskDetailResponse | null = null;
  let loadError: string | null = null;
  try {
    if (!/^[A-Za-z0-9_-]{1,64}$/.test(sessionId)) {
      loadError = "This MSME reference is not valid.";
    } else {
      // open=1 records the staff view in the audit trail.
      data = await getFinancialRiskDetail(sessionId, true);
    }
  } catch (error) {
    loadError =
      error instanceof ApiError && error.status === 404
        ? "This MSME could not be found."
        : publicDataErrorMessage(error);
  }

  if (loadError || !data) {
    return (
      <div className="space-y-5">
        <PageHeader
          title="Financial Advisory"
          description="Credit-readiness signals from verified financial data."
          actions={<FinancialTabs active="risks" />}
        />
        <ErrorState
          title="MSME risk detail unavailable"
          description={loadError ?? "The data source did not return a response."}
          action={<LinkButton href="/financial/risks">Back to risk queue</LinkButton>}
        />
      </div>
    );
  }

  return <RiskDetailView data={data} />;
}
