import * as React from "react"
import { cn } from "../../lib/utils"
import { Slot } from "./slot"

export type ButtonVariant =
  | "default"
  | "primary"
  | "destructive"
  | "outline"
  | "secondary"
  | "ghost"
  | "link"
  | "accent"

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /**
   * `default` is the neutral surface button (secondary actions, toolbars) —
   * it is *not* the page's primary call to action. The filled accent button
   * is the primary CTA: `variant="primary"` (alias, since 3.6) or `"accent"`
   * render the same `sv-btn--accent`. Use at most one per view (One-Accent
   * Rule, DESIGN.md).
   */
  variant?: ButtonVariant
  size?: "default" | "sm" | "lg" | "icon"
  /**
   * Merge the button's classes, ref and props onto a single child instead of
   * rendering a `<button>` — e.g. `<Button asChild><Link href="/x">…</Link></Button>`
   * for a navigation that must look like a button (next/link, react-router).
   * Server-safe: uses the vendored `Slot` (AD-015), not Radix's.
   */
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "default", size = "default", asChild = false, ...props }, ref) => {
    const classes = cn(
      "sv-btn",
      variant === "destructive" && "sv-btn--destructive",
      variant === "outline" && "sv-btn--outline",
      variant === "secondary" && "sv-btn--secondary",
      variant === "ghost" && "sv-btn--ghost",
      variant === "link" && "sv-btn--link",
      (variant === "accent" || variant === "primary") && "sv-btn--accent",
      size === "sm" && "sv-btn--sm",
      size === "lg" && "sv-btn--lg",
      size === "icon" && "sv-btn--icon",
      className
    )
    if (asChild) {
      return <Slot ref={ref as React.Ref<HTMLElement>} className={classes} {...props} />
    }
    return <button className={classes} ref={ref} {...props} />
  }
)
Button.displayName = "Button"

export { Button }
