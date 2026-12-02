import * as React from "react"
import { safeHref } from "../../lib/safe-href"
import { cx } from "../../recipes/cx"
import { Slot } from "./slot"

export interface TextLinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  /**
   * Merge the link's class and props onto a single child — your router's link:
   * `<TextLink asChild><NextLink href="/sobre">Sobre</NextLink></TextLink>`.
   */
  asChild?: boolean
}

/**
 * Inline text link outside Prose (`.sv-link`): accent ink, underline, focus
 * ring, 24px minimum target (44px on touch). Server-safe.
 */
const TextLink = React.forwardRef<HTMLAnchorElement, TextLinkProps>(
  ({ className, asChild = false, href, ...props }, ref) => {
    const classes = cx("sv-link", className)
    const linkProps = href === undefined ? props : { ...props, href: safeHref(href) }
    if (asChild) {
      return <Slot ref={ref as React.Ref<HTMLElement>} className={classes} {...linkProps} />
    }
    // eslint-disable-next-line jsx-a11y/anchor-has-content -- content arrives as children via props
    return <a ref={ref} className={classes} {...linkProps} />
  },
)
TextLink.displayName = "TextLink"

export { TextLink }
