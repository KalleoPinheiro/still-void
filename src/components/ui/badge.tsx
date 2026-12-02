import * as React from "react"
import { cn } from "../../lib/utils"
import { Slot } from "./slot"

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "secondary" | "destructive" | "outline"
  /** Merge the badge's classes and props onto a single child (e.g. a link or a `<span>`) instead of rendering a `<div>`. */
  asChild?: boolean
}

function Badge({ className, variant = "default", asChild = false, ...props }: BadgeProps) {
  const classes = cn(
    "sv-badge",
    variant === "secondary" && "sv-badge--secondary",
    variant === "destructive" && "sv-badge--destructive",
    variant === "outline" && "sv-badge--outline",
    className
  )
  if (asChild) {
    return <Slot className={classes} {...props} />
  }
  return <div className={classes} {...props} />
}

export { Badge }
