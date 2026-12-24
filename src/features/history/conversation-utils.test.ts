import { describe, expect, it } from "vitest";
import { mergeCaseMessages } from "@/features/history/conversation-utils";
import type { ConversationCaseMessage } from "@/types/conversation";

const message = (id: string, sender = "user"): ConversationCaseMessage => ({
  id,
  sender,
  text: `Message ${id}`,
  createdAt: "2026-12-24T10:00:00.000Z",
});

describe("mergeCaseMessages", () => {
  it("appends locally sent messages and deduplicates once the server returns them", () => {
    const server = [message("m1"), message("m2", "counsellor")];
    expect(mergeCaseMessages(server, [message("m3", "counsellor")]).map((m) => m.id)).toEqual([
      "m1",
      "m2",
      "m3",
    ]);
    expect(
      mergeCaseMessages([...server, message("m3", "counsellor")], [message("m3", "counsellor")]).map(
        (m) => m.id,
      ),
    ).toEqual(["m1", "m2", "m3"]);
  });
});
