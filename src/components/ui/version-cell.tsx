export function VersionCell({
  contentVersion,
  ruleVersion,
}: {
  contentVersion?: string | null;
  ruleVersion?: string | null;
}) {
  if (!contentVersion && !ruleVersion) {
    return <span className="text-subtle">—</span>;
  }
  return (
    <span className="tabular flex flex-col gap-0.5 text-[11px] leading-snug text-subtle">
      {contentVersion ? <span>Content {contentVersion}</span> : null}
      {ruleVersion ? <span>Rule {ruleVersion}</span> : null}
    </span>
  );
}
