import type { ConversationCaseMessage } from "@/types/conversation";

export const CONVERSATION_REFRESH_INTERVAL_MS = 3_000;

export function conversationQueryKey(conversationId: string) {
  return ["conversation", conversationId] as const;
}

/** Merges polled messages with locally-sent ones, deduplicating by id. */
export function mergeCaseMessages(
  serverMessages: ConversationCaseMessage[],
  localMessages: ConversationCaseMessage[],
): ConversationCaseMessage[] {
  const byId = new Map(serverMessages.map((message) => [message.id, message]));
  for (const message of localMessages) {
    if (!byId.has(message.id)) byId.set(message.id, message);
  }
  return [...byId.values()];
}
