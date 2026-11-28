import { cn } from "@/lib/utils";

const LABEL = { 1: "baixa", 2: "média", 3: "alta" } as const;
export const priorityLabel = (p: number) => LABEL[(p === 1 || p === 3 ? p : 2) as 1 | 2 | 3];

export function PriorityBars({ priority, className }: { priority: number; className?: string }) {
  return (
    <span className={cn("inline-flex h-3.5 items-end gap-[2px]", className)} role="img" aria-label={`Prioridade ${priorityLabel(priority)}`}>
      {[1, 2, 3].map((i) => (
        <span key={i} className={cn("w-[3px] rounded-[1px]", i <= priority ? "bg-ink-2" : "bg-line-strong")} style={{ height: 4 + i * 3 }} />
      ))}
    </span>
  );
}
