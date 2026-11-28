import { cn } from "@/lib/utils";

export function Tag({ children, className }: { children: React.ReactNode; className?: string }) {
  return <span className={cn("inline-flex h-[18px] items-center rounded-[6px] bg-soft px-1.5 text-meta-sm font-medium text-ink-2 ring-1 ring-line", className)}>{children}</span>;
}
