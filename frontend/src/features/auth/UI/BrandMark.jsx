import MantyraLogo from "../../../components/MantyraLogo.jsx";

export function BrandMark({ compact = false }) {
  return (
    <div className="flex items-center gap-2.5">
      <MantyraLogo className="size-9 shrink-0" title={compact ? "Mantyra AI" : undefined} />
      {!compact && <span className="font-heading text-[17px] font-semibold tracking-[-0.04em]">Mantyra AI</span>}
    </div>
  );
}
