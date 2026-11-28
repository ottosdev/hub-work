"use client";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { cn } from "@/lib/utils";

export interface Segment<T extends string> { value: T; label: string; count?: number }

export function SegmentedControl<T extends string>({ value, onChange, options, label, className, size = "md" }: {
  value: T; onChange: (v: T) => void; options: Segment<T>[]; label: string; className?: string; size?: "sm" | "md";
}) {
  return (
    <ToggleGroup
      type="single" value={value} aria-label={label} spacing={2}
      onValueChange={(v) => v && onChange(v as T)}
      className={cn("w-fit gap-0.5 rounded-lg border border-line bg-soft p-0.5", className)}
    >
      {options.map((o) => (
        <ToggleGroupItem
          key={o.value} value={o.value}
          className={cn(
            "cursor-pointer gap-1.5 rounded-[6px] border-0 bg-transparent px-2.5 text-meta text-ink-muted shadow-none transition-colors hover:bg-hover hover:text-ink data-[state=on]:bg-surface data-[state=on]:text-ink data-[state=on]:shadow-none data-[state=on]:ring-1 data-[state=on]:ring-line-strong",
            size === "sm" ? "h-6" : "h-7"
          )}
        >
          {o.label}
          {o.count !== undefined && <span className="tabular-nums text-ink-muted">{o.count}</span>}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}
