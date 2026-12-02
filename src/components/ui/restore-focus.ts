import * as React from "react"

/**
 * Focus restoration for the modal family (Dialog, AlertDialog, BottomSheet).
 *
 * Radix's Dialog restores focus on close to *its own* `Dialog.Trigger`. A
 * dialog opened without one — controlled `open` from a menu item, a table
 * row, an effect — or one the parent simply unmounts, has no trigger ref, so
 * focus fell back to `<body>` and keyboard/screen-reader users lost their
 * place (estomasystech kept a manual `previouslyFocused?.focus()` effect for
 * exactly this).
 *
 * This records the element that had focus when the content first rendered
 * (before Radix moves focus inside) and, on close or unmount, returns focus
 * there — as long as that element is still in the document and focusable.
 * Otherwise Radix's default (its trigger) runs untouched. A consumer's own
 * `onCloseAutoFocus` runs first and can still `preventDefault()` to take over.
 */
export function useRestoreFocus(
  onCloseAutoFocus: ((event: Event) => void) | undefined,
): (event: Event) => void {
  const [opener] = React.useState<HTMLElement | null>(() => {
    // Server render: no document, and `instanceof HTMLElement` would throw a
    // ReferenceError there (the right-hand side is evaluated even for null).
    if (typeof document === "undefined") return null
    const active = document.activeElement
    return active instanceof HTMLElement && active !== document.body ? active : null
  })

  return (event: Event) => {
    onCloseAutoFocus?.(event)
    if (event.defaultPrevented) return
    if (opener === null || !opener.isConnected) return
    event.preventDefault()
    opener.focus({ preventScroll: true })
  }
}
