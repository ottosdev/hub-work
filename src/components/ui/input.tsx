import * as React from "react"
import { cn } from "@/lib/utils"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "h-8 w-full min-w-0 rounded-md border border-line-strong bg-surface px-3 text-body-sm text-ink transition-colors outline-none placeholder:text-ink-subtle hover:border-ink-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink-2 disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-signal",
        className
      )}
      {...props}
    />
  )
}

export { Input }
