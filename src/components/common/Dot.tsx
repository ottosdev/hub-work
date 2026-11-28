import { cssColor } from "@/lib/colors";
import { cn } from "@/lib/utils";

export function Dot({ color, className }: { color: string; className?: string }) {
  return <span aria-hidden className={cn("inline-block size-2 shrink-0 rounded-full", className)} style={{ background: cssColor(color) }} />;
}
