"use client";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { addDays, relativeDay, shortDate, todayISO, weekdayName } from "@/lib/dates";
import { Button } from "@/components/ui/button";

/** Prazo sem date picker nativo: stepper de dias + atalhos. */
export function DueField({ value, onChange, compact }: { value: string | null; onChange: (v: string | null) => void; compact?: boolean }) {
  const today = todayISO();
  const base = value ?? today;
  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="inline-flex items-center rounded-md border border-line-strong bg-surface">
        <Button type="button" variant="ghost" size="icon-sm" aria-label="Dia anterior" onClick={() => onChange(addDays(base, -1))}><ChevronLeft strokeWidth={1.5} /></Button>
        <div className="min-w-[132px] px-1 text-center text-body-sm tabular-nums" aria-live="polite">
          {value ? <>{shortDate(value)} <span className="text-ink-muted">· {relativeDay(value, today)}</span></> : <span className="text-ink-muted">Sem prazo</span>}
        </div>
        <Button type="button" variant="ghost" size="icon-sm" aria-label="Próximo dia" onClick={() => onChange(addDays(base, 1))}><ChevronRight strokeWidth={1.5} /></Button>
      </div>
      {!compact && <div className="flex flex-wrap items-center gap-1">
        <Button type="button" variant="secondary" size="xs" onClick={() => onChange(today)}>Hoje</Button>
        <Button type="button" variant="secondary" size="xs" onClick={() => onChange(addDays(today, 1))}>Amanhã</Button>
        <Button type="button" variant="secondary" size="xs" onClick={() => onChange(addDays(today, 7))}>Semana</Button>
        {value && <Button type="button" variant="ghost" size="xs" onClick={() => onChange(null)}><X strokeWidth={1.5} />Limpar</Button>}
      </div>}
      {value && <span className="sr-only">{weekdayName(value)}</span>}
    </div>
  );
}
