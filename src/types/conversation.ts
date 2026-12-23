import type {
  AgentModule,
  ConversationStatus,
  DataSourceKind,
  SourceCitation,
} from "@/types/common";
import type { BusinessOwner } from "@/types/business-owner";

export type Conversation = {
  id: string;
  businessOwnerId: string;
  title: string;
  agent: AgentModule;
  status: ConversationStatus;
  startedAt: string;
  lastMessageAt: string;
  messageCount: number;
};

export type MessageSender = "user" | "assistant";

export type Message = {
  id: string;
  conversationId: string;
  sender: MessageSender;
  content: string;
  timestamp: string;
  sources?: SourceCitation[];
  metadata?: Record<string, unknown>;
};

export type OwnerConversations = {
  owner: BusinessOwner;
  conversations: Conversation[];
};

export type ConversationDocument = {
  id: string;
  type: string;
  status: string;
  method: string;
  confidence: number;
  maskedFields: Record<string, string>;
  fileStored: boolean;
  createdAt: string;
  expiresAt: string;
};

export type ConversationCaseMessage = {
  id: string;
  sender: string;
  text: string;
  createdAt: string;
};

export type ConversationSupportCase = {
  id: string;
  status: string;
  question: string;
  counsellor: string | null;
  closedBy?: string | null;
  sla: string;
  slaDue: string;
  messages: ConversationCaseMessage[];
};

export type ConversationDetail = {
  dataSource: DataSourceKind;
  generatedAt: string;
  conversation: Conversation;
  owner: BusinessOwner;
  messages: Message[];
  /** Present for API-backed transcripts; demo data does not carry documents. */
  documents?: ConversationDocument[];
  /** Present when this session has an escalation/counsellor case. */
  supportCase?: ConversationSupportCase;
};
