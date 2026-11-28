import * as React from "react"
import { cn } from "@/lib/utils"

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "flex min-h-16 w-full resize-y rounded-md border border-line-strong bg-surface px-3 py-2 text-body-sm text-ink transition-colors outline-none placeholder:text-ink-subtle hover:border-ink-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink-2 disabled:opacity-50 aria-invalid:border-signal",
        className
      )}
      {...props}
    />
  )
}

export { Textarea }
