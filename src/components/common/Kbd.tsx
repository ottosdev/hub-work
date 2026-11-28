import { cn } from "@/lib/utils";

export function Kbd({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <kbd className={cn("inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-[5px] border border-line-strong border-b-2 bg-surface px-1 font-mono text-[10.5px] leading-none text-ink-muted", className)}>
      {children}
    </kbd>
  );
}
