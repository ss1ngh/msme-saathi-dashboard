"use client";

import { RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FilterSelect } from "@/components/ui/filter-select";
import { Input } from "@/components/ui/input";
import {
  AGENT_MODULES,
  CONVERSATION_STATUSES,
  type AgentModule,
  type ConversationStatus,
} from "@/types/common";
import { CONVERSATION_STATUS_LABELS } from "@/lib/programme";
import type { HistoryQueryState } from "@/features/history/history-utils";

const AGENT_OPTIONS = [
  { value: "all", label: "All modules" },
  ...AGENT_MODULES.map((agent) => ({ value: agent, label: agent })),
];

const STATUS_OPTIONS = [
  { value: "all", label: "All statuses" },
  ...CONVERSATION_STATUSES.map((status) => ({
    value: status,
    label: CONVERSATION_STATUS_LABELS[status],
  })),
];

const DATE_INPUT_CLASS =
  "h-9 w-full rounded-lg border-line bg-white px-2.5 text-[12px] font-medium text-ink shadow-none transition-colors focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/25 md:text-[12px]";

export function HistoryFilters({
  state,
  onChange,
  onReset,
  canReset,
}: {
  state: HistoryQueryState;
  onChange: (patch: Partial<HistoryQueryState>) => void;
  onReset: () => void;
  canReset: boolean;
}) {
  return (
    <div className="mt-3.5 flex flex-col gap-3 border-t border-line pt-3.5 xl:flex-row xl:items-end xl:justify-between">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:flex xl:flex-wrap xl:items-end">
        <FilterSelect
          id="history-agent"
          label="AI agent / module"
          value={state.agent}
          onChange={(value) =>
            onChange({ agent: value as "all" | AgentModule, page: 1 })
          }
          options={AGENT_OPTIONS}
          className="sm:w-[208px]"
        />
        <FilterSelect
          id="history-status"
          label="Conversation status"
          value={state.status}
          onChange={(value) =>
            onChange({ status: value as "all" | ConversationStatus, page: 1 })
          }
          options={STATUS_OPTIONS}
          className="sm:w-[172px]"
        />
        <div className="grid grid-cols-2 gap-2 sm:col-span-2 xl:col-span-1 xl:w-[288px]">
          <div>
            <label
              htmlFor="history-from"
              className="mb-1.5 block text-[11.5px] font-medium text-subtle"
            >
              From date
            </label>
            <Input
              id="history-from"
              type="date"
              value={state.from}
              max={state.to || undefined}
              onChange={(event) => {
                const from = event.target.value;
                if (from && state.to && from > state.to) {
                  onChange({ from, to: "", page: 1 });
                } else {
                  onChange({ from, page: 1 });
                }
              }}
              className={DATE_INPUT_CLASS}
            />
          </div>
          <div>
            <label
              htmlFor="history-to"
              className="mb-1.5 block text-[11.5px] font-medium text-subtle"
            >
              To date
            </label>
            <Input
              id="history-to"
              type="date"
              value={state.to}
              min={state.from || undefined}
              onChange={(event) => {
                const to = event.target.value;
                if (to && state.from && to < state.from) {
                  onChange({ to, from: "", page: 1 });
                } else {
                  onChange({ to, page: 1 });
                }
              }}
              className={DATE_INPUT_CLASS}
            />
          </div>
        </div>
      </div>

      <Button
        type="button"
        variant="ghost"
        onClick={onReset}
        disabled={!canReset}
        className="h-9 w-fit px-3 text-[12px] font-medium text-subtle hover:bg-muted hover:text-ink disabled:opacity-40"
      >
        <RotateCcw aria-hidden className="size-3.5" />
        Reset filters
      </Button>
    </div>
  );
}
