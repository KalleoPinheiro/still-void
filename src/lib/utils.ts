import { type ClassValue, clsx } from "clsx"

/**
 * Class joiner for the shadcn-derived family: `clsx` semantics (strings,
 * arrays, `{ class: condition }` objects, falsy values dropped).
 *
 * Up to 3.5.1 this also ran `tailwind-merge`. It never had a conflict to
 * resolve between a component and its consumer: every class these components
 * emit is an `sv-*` class (AD-001/AD-011), which `tailwind-merge` does not
 * recognise as a utility, so a consumer's Tailwind `className` override was
 * always passed through untouched — what makes it win is the cascade
 * (utilities layer vs. `style.css`), not the merge. Dropping it removed ~26 KB
 * minified from every component that called `cn()`, server-safe ones
 * included. A consumer who needs conflict resolution *inside their own*
 * className can still run `twMerge` on it before passing it in.
 */
export function cn(...inputs: ClassValue[]) {
  return clsx(inputs)
}
