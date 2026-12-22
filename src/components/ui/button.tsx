// Adapted from shadcn/ui's MIT-licensed new-york Button for GiftifyBD v10.
import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "gf:inline-flex gf:items-center gf:justify-center gf:gap-[8px] gf:font-bold gf:cursor-pointer gf:transition-colors gf:duration-[180ms] gf:disabled:cursor-default gf:disabled:opacity-100 gf:motion-reduce:transition-none",
  {
    variants: {
      variant: {
        default: "gf:min-h-[48px] gf:px-[27px] gf:py-0 gf:rounded-[30px] gf:border gf:border-solid gf:border-transparent gf:bg-[var(--primary)] gf:text-[var(--on-primary)] gf:enabled:hover:bg-[var(--primary-hover)] gf:enabled:hover:text-[var(--on-primary)] gf:enabled:active:bg-[var(--primary-active)] gf:disabled:bg-[var(--disabled)] gf:disabled:text-[var(--muted)] gf:disabled:border-[var(--border)]",
        link: "gf:p-0 gf:border-0 gf:bg-transparent gf:text-[var(--primary)] gf:underline gf:underline-offset-[4px]",
      },
    },
    defaultVariants: { variant: "default" },
  }
)

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button"
    return <Comp data-slot="button" className={cn(buttonVariants({ variant, className }))} ref={ref} {...props} />
  }
)
Button.displayName = "Button"
export { Button, buttonVariants }
