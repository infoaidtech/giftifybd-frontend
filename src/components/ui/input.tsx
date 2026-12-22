// Adapted from shadcn/ui's MIT-licensed new-york Input for GiftifyBD v10.
import * as React from "react"
import { cn } from "@/lib/utils"

const Input = React.forwardRef<HTMLInputElement, React.ComponentProps<"input">>(
  ({ className, type, ...props }, ref) => (
    <input
      type={type}
      data-slot="input"
      className={cn("gf:inline-block gf:h-[46px] gf:w-full gf:min-w-0 gf:rounded-[10px] gf:border gf:border-solid gf:border-[var(--border)] gf:bg-[var(--field)] gf:px-[13px] gf:py-[10px] gf:text-[16px] gf:leading-[1.5] gf:font-normal gf:text-[var(--text)] gf:transition-colors gf:duration-[180ms] gf:motion-reduce:transition-none", className)}
      ref={ref}
      {...props}
    />
  )
)
Input.displayName = "Input"
export { Input }
