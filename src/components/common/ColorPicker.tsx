"use client";
import { Check } from "lucide-react";
import { useState } from "react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { PRESETS, PRESET_LABEL, cssColor, isHex } from "@/lib/colors";
import { cn } from "@/lib/utils";

/** Seletor de cor sem <input type=color>: 6 presets + hex validado. */
export function ColorPicker({ value, onChange, label, children }: { value: string; onChange: (c: string) => void; label: string; children: React.ReactNode }) {
  const [hex, setHex] = useState(isHex(value) ? value : "");
  const valid = hex === "" || isHex(hex);
  return (
    <Popover>
      <PopoverTrigger asChild>{children}</PopoverTrigger>
      <PopoverContent className="w-56 p-3" align="start" aria-label={label}>
        <p className="eyebrow mb-2">Cor</p>
        <div className="grid grid-cols-6 gap-1.5">
          {PRESETS.map((p) => (
            <button
              key={p} type="button" aria-label={PRESET_LABEL[p]} title={PRESET_LABEL[p]} onClick={() => onChange(p)}
              className={cn("grid size-6 cursor-pointer place-items-center rounded-full ring-offset-2 ring-offset-popover transition-shadow hover:ring-2 hover:ring-line-strong", value === p && "ring-2 ring-ink-2")}
              style={{ background: cssColor(p) }}
            >
              {value === p && <Check className="size-3 text-on-ink" strokeWidth={2.5} />}
            </button>
          ))}
        </div>
        <form
          className="mt-3 flex items-center gap-1.5"
          onSubmit={(e) => { e.preventDefault(); if (isHex(hex)) onChange(hex.toLowerCase()); }}
        >
          <Input value={hex} onChange={(e) => setHex(e.target.value)} placeholder="#a1b2c3" aria-label="Cor em hexadecimal" aria-invalid={!valid} className="h-7 font-mono text-meta" maxLength={7} />
          <Button type="submit" size="sm" variant="outline" disabled={!isHex(hex)}>Usar</Button>
        </form>
        {!valid && <p className="mt-1 text-meta-sm text-signal">Use o formato #rrggbb</p>}
      </PopoverContent>
    </Popover>
  );
}
