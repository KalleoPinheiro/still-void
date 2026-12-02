import * as React from "react"
import { cn } from "../../lib/utils"
import { field } from "../../recipes/field"

export interface ComboboxOption {
  value: string
  label: string
  /** Secondary line under the label (e-mail, phone…). */
  description?: string
  disabled?: boolean
}

export interface ComboboxLabels {
  /** Shown while `onSearch` is pending. */
  loading: string
  /** Shown when a search returns no options. */
  empty: string
  /** Shown while the term is shorter than `minLength`. */
  minLength: (min: number) => string
  /** Shown when `onSearch` rejects. */
  error: string
  /** Announced to screen readers when options arrive. */
  results: (count: number) => string
}

export const defaultComboboxLabels: ComboboxLabels = {
  loading: "Searching…",
  empty: "No results",
  minLength: (min) => `Type at least ${min} character${min === 1 ? "" : "s"}`,
  error: "Search failed",
  results: (count) => `${count} result${count === 1 ? "" : "s"}`,
}

export interface ComboboxProps
  extends Omit<
    React.InputHTMLAttributes<HTMLInputElement>,
    "value" | "defaultValue" | "onChange" | "onSelect" | "type" | "role"
  > {
  /**
   * Returns the options for a term. Called after `debounceMs` of quiet typing,
   * once the term has `minLength` characters. The `signal` aborts when a newer
   * search starts or the component unmounts — pass it to `fetch`.
   */
  onSearch: (
    term: string,
    context: { signal: AbortSignal },
  ) => Promise<ComboboxOption[]> | ComboboxOption[]
  /** Called with the picked option, or `null` when the user edits the text after picking. */
  onSelect?: (option: ComboboxOption | null) => void
  /** Controlled selection. */
  value?: ComboboxOption | null
  /** Initial selection when uncontrolled. */
  defaultValue?: ComboboxOption | null
  /** Characters needed before searching. Default 1. */
  minLength?: number
  /** Quiet time before a search, in ms. Default 250. */
  debounceMs?: number
  /** Translatable status texts (defaults in English). */
  labels?: Partial<ComboboxLabels>
  /** Class for the wrapper; `className` goes on the input. */
  wrapperClassName?: string
}

type Status = "idle" | "hint" | "loading" | "ready" | "empty" | "error"

/**
 * Text field with an asynchronous list of options (ARIA 1.2 combobox with a
 * listbox popup). For lists too long to load up front — e.g. picking one
 * patient out of thousands — where `Select`/`NativeSelect` need every option
 * in memory. Keyboard: ↓/↑ move, Enter picks, Escape closes (and clears on a
 * second press). With `name`, a hidden input submits the picked `value`.
 */
const Combobox = React.forwardRef<HTMLInputElement, ComboboxProps>(
  (
    {
      onSearch,
      onSelect,
      value,
      defaultValue = null,
      minLength = 1,
      debounceMs = 250,
      labels: labelsProp,
      wrapperClassName,
      className,
      id: idProp,
      name,
      onKeyDown,
      onBlur,
      onFocus,
      disabled,
      ...props
    },
    ref,
  ) => {
    const labels = { ...defaultComboboxLabels, ...labelsProp }
    const autoId = React.useId()
    const id = idProp ?? `sv-combobox-${autoId}`
    const listId = `${id}-listbox`
    const isControlled = value !== undefined
    const [innerSelected, setInnerSelected] = React.useState<ComboboxOption | null>(defaultValue)
    const selected = isControlled ? value : innerSelected
    const [term, setTerm] = React.useState(selected?.label ?? "")
    const [open, setOpen] = React.useState(false)
    const [status, setStatus] = React.useState<Status>("idle")
    const [options, setOptions] = React.useState<ComboboxOption[]>([])
    const [active, setActive] = React.useState(-1)
    const timer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
    const controller = React.useRef<AbortController | null>(null)

    // A controlled selection changed from outside: show its label.
    const [lastSelected, setLastSelected] = React.useState(selected)
    if (selected !== lastSelected) {
      setLastSelected(selected)
      setTerm(selected?.label ?? "")
    }

    const cancel = React.useCallback(() => {
      clearTimeout(timer.current)
      controller.current?.abort()
      controller.current = null
    }, [])
    React.useEffect(() => cancel, [cancel])

    const search = (next: string) => {
      cancel()
      setActive(-1)
      if (next.trim().length < minLength) {
        setOptions([])
        setStatus("hint")
        return
      }
      setStatus("loading")
      timer.current = setTimeout(async () => {
        const current = new AbortController()
        controller.current = current
        try {
          const result = await onSearch(next.trim(), { signal: current.signal })
          if (current.signal.aborted) return
          setOptions(result)
          setStatus(result.length > 0 ? "ready" : "empty")
        } catch {
          if (current.signal.aborted) return
          setOptions([])
          setStatus("error")
        }
      }, debounceMs)
    }

    const select = (option: ComboboxOption | null) => {
      if (!isControlled) setInnerSelected(option)
      setLastSelected(option)
      onSelect?.(option)
    }

    const pick = (option: ComboboxOption) => {
      if (option.disabled) return
      cancel()
      select(option)
      setTerm(option.label)
      setOpen(false)
      setActive(-1)
    }

    const move = (step: 1 | -1) => {
      const enabled = options.map((o, i) => (o.disabled ? -1 : i)).filter((i) => i >= 0)
      if (enabled.length === 0) return
      const at = enabled.indexOf(active)
      const next = at === -1 ? (step === 1 ? 0 : enabled.length - 1) : (at + step + enabled.length) % enabled.length
      setActive(enabled[next]!)
    }

    const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
      onKeyDown?.(event)
      if (event.defaultPrevented) return
      switch (event.key) {
        case "ArrowDown":
        case "ArrowUp":
          event.preventDefault()
          if (!open) {
            setOpen(true)
            if (status === "idle") search(term)
            return
          }
          move(event.key === "ArrowDown" ? 1 : -1)
          return
        case "Enter": {
          const option = open ? options[active] : undefined
          if (option) {
            event.preventDefault()
            pick(option)
          }
          return
        }
        case "Escape":
          if (open) {
            event.preventDefault()
            cancel()
            setOpen(false)
            setActive(-1)
          } else if (term !== "") {
            event.preventDefault()
            setTerm("")
            if (selected) select(null)
            setStatus("idle")
            setOptions([])
          }
          return
      }
    }

    const showList = open && !disabled
    const activeId = showList && active >= 0 ? `${id}-option-${active}` : undefined
    const statusText =
      status === "hint"
        ? labels.minLength(minLength)
        : status === "loading"
          ? labels.loading
          : status === "empty"
            ? labels.empty
            : status === "error"
              ? labels.error
              : status === "ready"
                ? labels.results(options.length)
                : ""

    return (
      <div className={cn("sv-combobox", wrapperClassName)}>
        <input
          ref={ref}
          id={id}
          type="text"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={showList}
          aria-controls={listId}
          aria-activedescendant={activeId}
          autoComplete="off"
          disabled={disabled}
          className={cn(field(), className)}
          value={term}
          onChange={(event) => {
            const next = event.target.value
            setTerm(next)
            setOpen(true)
            if (selected) select(null)
            search(next)
          }}
          onKeyDown={handleKeyDown}
          onFocus={onFocus}
          onBlur={(event) => {
            onBlur?.(event)
            cancel()
            setOpen(false)
            setActive(-1)
          }}
          {...props}
        />
        {name !== undefined ? <input type="hidden" name={name} value={selected?.value ?? ""} /> : null}
        <ul
          id={listId}
          role="listbox"
          aria-labelledby={props["aria-labelledby"]}
          aria-label={props["aria-labelledby"] ? undefined : props["aria-label"]}
          className="sv-combobox__list sv-pop"
          hidden={!showList || options.length === 0}
        >
          {options.map((option, index) => (
            // Keyboard interaction lives on the input (aria-activedescendant),
            // per the APG combobox pattern; options never take focus.
            // eslint-disable-next-line jsx-a11y/click-events-have-key-events
            <li
              key={option.value}
              id={`${id}-option-${index}`}
              role="option"
              aria-selected={index === active}
              aria-disabled={option.disabled || undefined}
              data-highlighted={index === active ? "" : undefined}
              data-disabled={option.disabled ? "" : undefined}
              className="sv-menu-item sv-combobox__option"
              // Keep focus in the input: a mousedown on the list would blur it
              // and close the list before the click lands.
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => pick(option)}
            >
              <span className="sv-combobox__label">{option.label}</span>
              {option.description ? (
                <span className="sv-combobox__description">{option.description}</span>
              ) : null}
            </li>
          ))}
        </ul>
        {/* Always mounted: a live region only announces changes it was
            already in the document for. The result count is for screen
            readers only; the list itself shows the options. */}
        <div
          role="status"
          aria-live="polite"
          className={cn(
            "sv-combobox__status",
            (!showList || status === "ready" || statusText === "") && "sv-sr-only",
          )}
        >
          {showList ? statusText : ""}
        </div>
      </div>
    )
  },
)
Combobox.displayName = "Combobox"

export { Combobox }
