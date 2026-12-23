import type { ReactNode } from "react";

export function PageHeader({
  title,
  description,
  actions,
  className,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <div className="flex flex-col gap-3 lg:min-h-[76px] lg:flex-row lg:items-center lg:justify-between lg:gap-6">
        <h1 className="min-w-0 text-balance text-[27px] leading-[1.2] font-bold tracking-[-0.03em] text-ink sm:text-[30px]">
          {title}
        </h1>
        {actions ? (
          <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>
        ) : null}
      </div>
      {description ? (
        <p className="mt-1.5 max-w-2xl text-[13px] leading-relaxed text-subtle lg:mt-3">
          {description}
        </p>
      ) : null}
    </div>
  );
}
