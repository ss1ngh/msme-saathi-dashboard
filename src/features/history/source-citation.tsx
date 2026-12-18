import { ExternalLink, FileText, Link2 } from "lucide-react";
import { formatDate } from "@/lib/format";
import type { SourceCitation as SourceCitationType } from "@/types/common";

function safeHttpUrl(value: string): string | null {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:" ? url.toString() : null;
  } catch {
    return null;
  }
}

export function SourceCitation({ source }: { source: SourceCitationType }) {
  const href = safeHttpUrl(source.url);
  const metaParts = [
    source.publisher,
    source.publishedAt && !Number.isNaN(Date.parse(source.publishedAt))
      ? formatDate(source.publishedAt)
      : null,
  ].filter(Boolean);

  const body = (
    <>
      <span
        aria-hidden
        className="grid size-7 shrink-0 place-items-center rounded-md border border-[#DCE6F2] bg-white text-navy-700"
      >
        <FileText className="size-3.5" strokeWidth={1.9} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[12px] leading-snug font-medium text-ink underline-offset-2 group-hover:underline">
          {source.title}
        </span>
        {metaParts.length > 0 ? (
          <span className="mt-0.5 block text-[11px] leading-snug text-subtle">
            {metaParts.join(" · ")}
          </span>
        ) : null}
      </span>
      {href ? (
        <ExternalLink
          aria-hidden
          className="mt-0.5 size-3.5 shrink-0 text-[#8795A8] transition-colors group-hover:text-[#2563EB]"
        />
      ) : null}
    </>
  );

  if (!href) {
    return <div className="group flex items-start gap-2.5 rounded-lg px-1.5 py-1.5">{body}</div>;
  }

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex items-start gap-2.5 rounded-lg px-1.5 py-1.5 transition-colors outline-none hover:bg-white focus-visible:ring-2 focus-visible:ring-ring/50"
    >
      {body}
      <span className="sr-only">(opens in a new tab)</span>
    </a>
  );
}

export function SourceList({ sources }: { sources: SourceCitationType[] }) {
  return (
    <div className="mt-3.5 rounded-lg border border-[#DCE6F2] bg-[#F8FAFD] p-2">
      <p className="flex items-center gap-1.5 px-1.5 pt-1 text-[10.5px] font-medium text-subtle">
        <Link2 aria-hidden className="size-3" />
        {sources.length === 1 ? "Source" : "Sources"}
      </p>
      <ul className="mt-1 divide-y divide-[#E5ECF4]">
        {sources.map((source, index) => (
          <li key={`${source.url}-${index}`}>
            <SourceCitation source={source} />
          </li>
        ))}
      </ul>
    </div>
  );
}
