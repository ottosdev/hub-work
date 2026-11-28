import { cn } from "@/lib/utils";

export function StatCounter({ label, value, signal, onClick, className }: { label: string; value: number; signal?: boolean; onClick?: () => void; className?: string }) {
  const Comp = onClick ? "button" : "div";
  return (
    <Comp
      onClick={onClick}
      className={cn(
        "min-w-[112px] rounded-lg border border-line bg-surface px-3.5 py-2.5 text-left transition-colors",
        onClick && "cursor-pointer hover:border-line-strong hover:bg-soft",
        className
      )}
    >
      <div className={cn("text-title tabular-nums", signal && value > 0 ? "text-signal" : "text-ink")}>{value}</div>
      <div className={cn("text-meta", signal && value > 0 ? "text-signal" : "text-ink-muted")}>{label}</div>
    </Comp>
  );
}
