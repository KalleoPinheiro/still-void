import * as React from "react"
import { cx } from "../../recipes/cx"
import { fieldMessage } from "../../recipes/field"

/**
 * Field — label + control + optional description + optional error, with the
 * ARIA wiring done for you: the control gets `id`, `aria-describedby`
 * (description and error ids, merged with any the control already had) and
 * `aria-invalid` when there is an error; the label gets `htmlFor`.
 *
 * Server-safe (no hooks, no context — AD-002 forbids `useId` here), so ids are
 * derived from the `id` you pass (or the control's own `id`): `<id>-description`
 * and `<id>-error`.
 *
 * @example
 * <Field id="email" label="E-mail" description="Usado só para login" error={errors.email}>
 *   <Input type="email" name="email" />
 * </Field>
 */
export interface FieldProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  /** Id of the control. Falls back to the child's own `id`; one of the two is required. */
  id?: string
  label: React.ReactNode
  description?: React.ReactNode
  /** Error message. Truthy marks the control `aria-invalid` and renders the message. */
  error?: React.ReactNode
  /** Shows a required marker after the label and sets `required` on the control. */
  required?: boolean
  /** Text of the required marker (screen readers announce `required` from the control itself). Defaults to `"*"`. */
  requiredIndicator?: React.ReactNode
  /** Exactly one form control (Input, Textarea, NativeSelect, FileInput, SelectTrigger's root…). */
  children: React.ReactElement
}

type ControlProps = {
  id?: string
  "aria-describedby"?: string
  "aria-invalid"?: React.AriaAttributes["aria-invalid"]
  required?: boolean
}

function Field({
  id: idProp,
  label,
  description,
  error,
  required,
  requiredIndicator = "*",
  className,
  children,
  ...rest
}: FieldProps) {
  if (!React.isValidElement(children) || children.type === React.Fragment) {
    throw new Error("Field expects exactly one form control element as its child.")
  }
  const control = children as React.ReactElement<ControlProps>
  const id = idProp ?? control.props.id
  if (!id) {
    throw new Error("Field needs an `id` (on Field or on its control) to link the label and messages.")
  }
  const hasError = error !== undefined && error !== null && error !== false && error !== ""
  const descriptionId = description ? `${id}-description` : undefined
  const errorId = hasError ? `${id}-error` : undefined
  const describedBy = [control.props["aria-describedby"], descriptionId, errorId].filter(Boolean).join(" ")

  return (
    <div className={cx("sv-form-field", className)} {...rest}>
      <label className="sv-label" htmlFor={id}>
        {label}
        {required ? (
          <span className="sv-label__required" aria-hidden="true">
            {requiredIndicator}
          </span>
        ) : null}
      </label>
      {React.cloneElement(control, {
        id,
        "aria-describedby": describedBy || undefined,
        "aria-invalid": hasError ? true : control.props["aria-invalid"],
        required: required || control.props.required,
      })}
      {description ? (
        <p id={descriptionId} className={fieldMessage()}>
          {description}
        </p>
      ) : null}
      {hasError ? (
        <p id={errorId} className={fieldMessage({ variant: "error" })}>
          {error}
        </p>
      ) : null}
    </div>
  )
}
Field.displayName = "Field"

export { Field }
