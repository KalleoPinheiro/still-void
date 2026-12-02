/**
 * Schemes that run code or smuggle a document instead of navigating. Matched
 * after the browser's own URL normalisation: leading/trailing C0 controls and
 * spaces are stripped and tab/newline anywhere are removed before the scheme
 * is read (WHATWG URL), so `" java\tscript:"` is still `javascript:`.
 */
const UNSAFE_SCHEME = /^(?:javascript|vbscript|data):/i

/** What an unsafe href is replaced with: inert, still a valid `href` for `next/link`. */
export const BLOCKED_HREF = "#"

/**
 * Returns `href` unchanged unless it uses a script-capable scheme
 * (`javascript:`, `vbscript:`, `data:`), in which case it returns `"#"`.
 * Relative paths, fragments, `http(s):`, `mailto:`, `tel:` and any other
 * scheme pass through. `undefined` stays `undefined`. Server-safe.
 *
 * React 19 already neutralises `javascript:` on a plain `<a>`, but not
 * `data:`/`vbscript:`, and not hrefs handed to a custom `linkAs` component.
 */
export function safeHref<T extends string | undefined>(href: T): T | typeof BLOCKED_HREF {
  if (href === undefined) return href
  // eslint-disable-next-line no-control-regex
  const normalised = href.replace(/^[\u0000-\u0020]+|[\u0000-\u0020]+$/g, "").replace(/[\t\n\r]/g, "")
  return UNSAFE_SCHEME.test(normalised) ? BLOCKED_HREF : href
}
