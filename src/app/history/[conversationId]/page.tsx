import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { ErrorState } from "@/components/ui/error-state";
import { LinkButton } from "@/components/ui/action";
import { ConversationLive } from "@/features/history/conversation-live";
import { idParamSchema } from "@/lib/api/schemas";
import { getRepository } from "@/lib/db/config";
import { publicDataErrorMessage } from "@/lib/db/errors";
import type { ConversationDetail } from "@/types/conversation";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Conversation Transcript",
};

export default async function ConversationPage({
  params,
}: PageProps<"/history/[conversationId]">) {
  const { conversationId } = await params;
  const parsedId = idParamSchema.safeParse(conversationId);
  if (!parsedId.success) notFound();

  let detail: ConversationDetail | null = null;
  let loadError: string | null = null;
  try {
    const repository = await getRepository();
    detail = await repository.getConversationDetail(parsedId.data);
  } catch (error) {
    loadError = publicDataErrorMessage(error);
  }

  if (loadError) {
    return (
      <div className="space-y-6 pt-3 sm:pt-4 lg:pt-6">
        <Link
          href="/history"
          className="inline-flex items-center gap-1.5 rounded-sm text-[13px] font-medium text-subtle transition-colors outline-none hover:text-ink focus-visible:ring-2 focus-visible:ring-ring/50"
        >
          <ArrowLeft aria-hidden className="size-3.5" />
          Back to conversations
        </Link>
        <ErrorState
          title="Conversation unavailable"
          description={loadError}
          action={
            <LinkButton href={`/history/${encodeURIComponent(parsedId.data)}`}>
              Reload page
            </LinkButton>
          }
        />
      </div>
    );
  }

  if (!detail) notFound();

  return <ConversationLive initialDetail={detail} />;
}
