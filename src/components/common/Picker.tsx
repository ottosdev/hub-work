"use client";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { Dot } from "./Dot";

export interface PickerOption { value: string; label: string; color?: string }

export function Picker({ value, onChange, options, label, className, placeholder }: {
  value: string; onChange: (v: string) => void; options: PickerOption[]; label: string; className?: string; placeholder?: string;
}) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger aria-label={label} className={cn("min-w-[120px]", className)}>
        <SelectValue placeholder={placeholder ?? label} />
      </SelectTrigger>
      <SelectContent>
        {options.map((o) => (
          <SelectItem key={o.value} value={o.value}>
            {o.color && <Dot color={o.color} />}
            {o.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
