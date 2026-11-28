import { cn } from "@/lib/utils";

export function ProgressRing({ done, total, size = 96, className }: { done: number; total: number; size?: number; className?: string }) {
  const pct = total ? Math.round((done / total) * 100) : 0;
  const stroke = 6;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <div className={cn("relative grid shrink-0 place-items-center", className)} style={{ width: size, height: size }} role="img" aria-label={`${pct}% concluído, ${done} de ${total} tarefas`}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--line)" strokeWidth={stroke} />
        <circle
          cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--ink)" strokeWidth={stroke} strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c * (1 - pct / 100)} className="transition-[stroke-dashoffset] duration-300"
        />
      </svg>
      <div className="absolute inset-0 grid place-content-center text-center">
        <div className="text-title tabular-nums leading-none">{pct}%</div>
        <div className="mt-1 text-meta-sm tabular-nums text-ink-muted">{done}/{total}</div>
      </div>
    </div>
  );
}
