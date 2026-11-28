import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Slot } from "radix-ui"
import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap text-body-sm font-medium transition-colors disabled:pointer-events-none disabled:opacity-45 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        // primário: pílula ink com texto on-ink (invertido no escuro por tokens)
        default: "rounded-full bg-primary text-primary-foreground hover:bg-ink-2",
        outline: "rounded-md border border-line-strong bg-surface text-ink hover:bg-soft",
        secondary: "rounded-md bg-soft text-ink hover:bg-selected",
        ghost: "rounded-md text-ink-2 hover:bg-hover hover:text-ink",
        destructive: "rounded-md border border-line-strong bg-surface text-signal hover:bg-signal-soft",
        link: "text-ink underline underline-offset-4 hover:text-ink-2",
      },
      size: {
        default: "h-8 px-3.5",
        xs: "h-6 gap-1 px-2 text-meta [&_svg:not([class*='size-'])]:size-3.5",
        sm: "h-7 px-3 text-meta",
        lg: "h-10 px-5 text-body",
        icon: "size-8",
        "icon-xs": "size-6 [&_svg:not([class*='size-'])]:size-3.5",
        "icon-sm": "size-7",
        "icon-lg": "size-10",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> & VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "button"
  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
